"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { SITE_CONFIG } from "@/lib/business-config";
import {
  ADMIN_ANALYTICS_IGNORE_KEY,
  AnalyticsEventType,
  LOCAL_ANALYTICS_KEY,
  isSupabaseConfigured,
} from "@/lib/supabase";

const SESSION_ID_KEY = "vortex_visit_sid";
const SESSION_ATTR_KEY = "vortex_visit_attr";

interface SessionAttribution {
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
}

function getOrCreateTabSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (existing && existing.length >= 8) return existing;

    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().replace(/-/g, "").slice(0, 24)
        : `vs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;

    window.sessionStorage.setItem(SESSION_ID_KEY, generated);
    return generated;
  } catch {
    return `vs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

function getSessionAttribution(): SessionAttribution {
  const params = new URLSearchParams(window.location.search);
  const urlUtmSource = params.get("utm_source")?.trim() || null;
  const urlUtmMedium = params.get("utm_medium")?.trim() || null;
  const urlUtmCampaign = params.get("utm_campaign")?.trim() || null;
  const rawReferrer = document.referrer || null;

  let stored: SessionAttribution | null = null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_ATTR_KEY);
    if (raw) stored = JSON.parse(raw) as SessionAttribution;
  } catch {
    stored = null;
  }

  // Fresh UTM tags in URL take priority; otherwise preserve tab's initial landing attribution
  const next: SessionAttribution = {
    referrer: stored?.referrer || rawReferrer,
    utm_source: urlUtmSource || stored?.utm_source || null,
    utm_medium: urlUtmMedium || stored?.utm_medium || null,
    utm_campaign: urlUtmCampaign || stored?.utm_campaign || null,
  };

  try {
    window.sessionStorage.setItem(SESSION_ATTR_KEY, JSON.stringify(next));
  } catch {
    // sessionStorage unavailable
  }

  return next;
}

function detectDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/ipad|tablet|playbook|silk/i.test(ua)) return "tablet";
  if (
    /mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua) ||
    window.innerWidth < 768
  ) {
    return "mobile";
  }
  if (window.innerWidth < 1024) return "tablet";
  return "desktop";
}

function isIgnoredBrowser(): boolean {
  try {
    if (window.localStorage.getItem(ADMIN_ANALYTICS_IGNORE_KEY) === "1") {
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

function sendAnalyticsEvent(eventType: AnalyticsEventType, path: string) {
  if (typeof window === "undefined") return;
  if (!path || path.startsWith("/129528") || path.startsWith("/api")) return;
  if (isIgnoredBrowser()) return;

  const sessionId = getOrCreateTabSessionId();
  const attr = getSessionAttribution();
  const deviceType = detectDeviceType();

  const payload = {
    event_type: eventType,
    path,
    session_id: sessionId,
    referrer: attr.referrer,
    utm_source: attr.utm_source,
    utm_medium: attr.utm_medium,
    utm_campaign: attr.utm_campaign,
    device_type: deviceType,
  };

  // Local dev fallback when Supabase env vars are absent
  if (!isSupabaseConfigured) {
    try {
      const existing = JSON.parse(
        window.localStorage.getItem(LOCAL_ANALYTICS_KEY) || "[]"
      );
      let refHost: string | null = null;
      if (attr.referrer) {
        try {
          const parsed = new URL(attr.referrer);
          const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
          if (host && host !== "localhost" && !host.endsWith("vortexfitnessclub.xyz")) {
            refHost = host;
          }
        } catch {}
      }
      existing.unshift({
        id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        created_at: new Date().toISOString(),
        ...payload,
        referrer: refHost,
        city: null,
        country: null,
      });
      window.localStorage.setItem(
        LOCAL_ANALYTICS_KEY,
        JSON.stringify(existing.slice(0, 1000))
      );
    } catch {
      // ignore local fallback errors
    }
    return;
  }

  const serialized = JSON.stringify(payload);

  // Use sendBeacon for outbound clicks so navigation never cancels the request
  if (
    eventType !== "page_view" &&
    typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function"
  ) {
    const blob = new Blob([serialized], { type: "application/json" });
    if (navigator.sendBeacon("/api/analytics", blob)) {
      return;
    }
  }

  fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: serialized,
    keepalive: true,
  }).catch(() => {
    // Analytics must never disrupt visitor UX
  });
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<{ path: string; ts: number } | null>(null);

  // Track page views on route change
  useEffect(() => {
    if (!pathname || pathname.startsWith("/129528")) return;

    const now = Date.now();
    // Guard against React StrictMode duplicate double-invocation on mount
    if (
      lastTrackedRef.current &&
      lastTrackedRef.current.path === pathname &&
      now - lastTrackedRef.current.ts < 1500
    ) {
      return;
    }

    lastTrackedRef.current = { path: pathname, ts: now };
    sendAnalyticsEvent("page_view", pathname);
  }, [pathname]);

  // Track high-intent CTA clicks (WhatsApp, Google Maps, Join Now)
  useEffect(() => {
    if (!pathname || pathname.startsWith("/129528")) return;

    const mapsUrl = SITE_CONFIG.googleBusinessProfile.shareUrl.toLowerCase();

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const anchor = target.closest("a");
      if (!anchor) return;

      const rawHref = (anchor.getAttribute("href") || "").trim();
      if (!rawHref) return;
      const lowerHref = rawHref.toLowerCase();

      if (lowerHref.includes("wa.me/") || lowerHref.includes("whatsapp.com")) {
        sendAnalyticsEvent("whatsapp_click", pathname);
        return;
      }

      if (
        lowerHref === mapsUrl ||
        lowerHref.includes("share.google/") ||
        lowerHref.includes("maps.app.goo.gl") ||
        lowerHref.includes("google.com/maps")
      ) {
        sendAnalyticsEvent("maps_click", pathname);
        return;
      }

      if (
        (lowerHref === "/join" || lowerHref.startsWith("/join?")) &&
        pathname !== "/join"
      ) {
        sendAnalyticsEvent("join_cta_click", pathname);
      }
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
    };
  }, [pathname]);

  return null;
}
