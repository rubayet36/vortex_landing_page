import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "whatsapp_click",
  "join_cta_click",
  "maps_click",
]);

const ALLOWED_DEVICES = new Set(["mobile", "tablet", "desktop"]);

const BOT_USER_AGENT_REGEX =
  /bot|crawl|spider|slurp|mediapartners|headless|lighthouse|pagespeed|pingdom|uptime|gtmetrix|curl|wget|python-requests|go-http-client|axios|facebookexternalhit|facebot|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|applebot|bingpreview|yandex|baidu|semrush|ahrefs|mj12bot|dotbot|petalbot/i;

function sanitizeText(value: unknown, maxLen: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function normalizePath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return null;
  const clean = trimmed.split("?")[0].split("#")[0].slice(0, 200);
  if (!clean || clean.startsWith("/129528") || clean.startsWith("/api")) {
    return null;
  }
  return clean;
}

function normalizeReferrer(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (
      !host ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith("vortexfitnessclub.xyz")
    ) {
      return null;
    }
    return host.slice(0, 120);
  } catch {
    return null;
  }
}

function resolveCountryName(codeOrName: string | null): string | null {
  if (!codeOrName) return null;
  const trimmed = codeOrName.trim();
  if (!trimmed) return null;
  if (/^[A-Za-z]{2}$/.test(trimmed)) {
    try {
      const displayNames = new Intl.DisplayNames(["en"], { type: "region" });
      const resolved = displayNames.of(trimmed.toUpperCase());
      if (resolved) return resolved.slice(0, 80);
    } catch {
      // fallback to code
    }
    return trimmed.toUpperCase();
  }
  return trimmed.slice(0, 80);
}

function decodeHeaderValue(raw: string | null): string | null {
  if (!raw) return null;
  try {
    return decodeURIComponent(raw).trim().slice(0, 80) || null;
  } catch {
    return raw.trim().slice(0, 80) || null;
  }
}

/**
 * Extracts coarse city & country strictly from hosting edge headers.
 * Never reads, hashes, or stores visitor IP addresses or GPS coordinates.
 */
function extractCoarseGeo(request: NextRequest): {
  city: string | null;
  country: string | null;
} {
  // 1. Netlify built-in geo header (base64-encoded JSON)
  const nfGeoHeader = request.headers.get("x-nf-geo");
  if (nfGeoHeader) {
    try {
      const decoded = Buffer.from(nfGeoHeader, "base64").toString("utf8");
      const parsed = JSON.parse(decoded) as {
        city?: string;
        country?: { code?: string; name?: string };
      };
      const city = sanitizeText(parsed?.city, 80);
      const country = resolveCountryName(
        parsed?.country?.name || parsed?.country?.code || null
      );
      if (city || country) {
        return { city, country };
      }
    } catch {
      // Ignore malformed header and fall back
    }
  }

  // 2. Cloudflare headers
  const cfCity = decodeHeaderValue(request.headers.get("cf-ipcity"));
  const cfCountry = resolveCountryName(request.headers.get("cf-ipcountry"));
  if (cfCity || cfCountry) {
    return { city: cfCity, country: cfCountry };
  }

  // 3. Vercel headers
  const vercelCity = decodeHeaderValue(request.headers.get("x-vercel-ip-city"));
  const vercelCountry = resolveCountryName(
    request.headers.get("x-vercel-ip-country")
  );
  if (vercelCity || vercelCountry) {
    return { city: vercelCity, country: vercelCountry };
  }

  return { city: null, country: null };
}

function inferDeviceType(
  provided: unknown,
  userAgent: string
): "mobile" | "tablet" | "desktop" {
  if (typeof provided === "string" && ALLOWED_DEVICES.has(provided)) {
    return provided as "mobile" | "tablet" | "desktop";
  }
  if (/ipad|tablet|playbook|silk/i.test(userAgent)) return "tablet";
  if (/mobile|iphone|ipod|android.*mobile|windows phone|blackberry/i.test(userAgent)) {
    return "mobile";
  }
  return "desktop";
}

export async function POST(request: NextRequest) {
  try {
    const userAgent = request.headers.get("user-agent") || "";
    if (!userAgent || BOT_USER_AGENT_REGEX.test(userAgent)) {
      return NextResponse.json({ ok: true, ignored: "bot" }, { status: 202 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });
    }

    const eventType =
      typeof body.event_type === "string" ? body.event_type.trim() : "";
    if (!ALLOWED_EVENTS.has(eventType)) {
      return NextResponse.json({ ok: false, error: "Invalid event_type" }, { status: 400 });
    }

    const path = normalizePath(body.path);
    if (!path) {
      return NextResponse.json({ ok: true, ignored: "path" }, { status: 202 });
    }

    const sessionId = sanitizeText(body.session_id, 64);
    if (!sessionId || sessionId.length < 8) {
      return NextResponse.json({ ok: false, error: "Invalid session_id" }, { status: 400 });
    }

    const deviceType = inferDeviceType(body.device_type, userAgent);
    const referrer = normalizeReferrer(body.referrer);
    const utmSource = sanitizeText(body.utm_source, 80)?.toLowerCase() ?? null;
    const utmMedium = sanitizeText(body.utm_medium, 80)?.toLowerCase() ?? null;
    const utmCampaign = sanitizeText(body.utm_campaign, 100)?.toLowerCase() ?? null;
    const { city, country } = extractCoarseGeo(request);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

    if (
      !supabaseUrl ||
      !supabaseAnonKey ||
      supabaseUrl.includes("your-supabase-url") ||
      supabaseAnonKey.includes("your-anon-key")
    ) {
      return NextResponse.json({ ok: true, stored: false }, { status: 202 });
    }

    const client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { error } = await client.from("analytics_events").insert([
      {
        event_type: eventType,
        path,
        session_id: sessionId,
        referrer,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        device_type: deviceType,
        city,
        country,
      },
    ]);

    if (error) {
      // Never break visitor experience if migration hasn't been run yet
      return NextResponse.json(
        { ok: false, error: "Storage unavailable" },
        { status: 202 }
      );
    }

    return NextResponse.json({ ok: true, stored: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 202 });
  }
}
