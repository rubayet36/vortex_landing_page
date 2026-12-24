import { NextRequest, NextResponse } from "next/server";
import dns from "node:dns/promises";
import { createClient } from "@supabase/supabase-js";
import { SITE_CONFIG } from "@/lib/business-config";
import { sendRegistrationEmails } from "@/lib/email";

export const runtime = "nodejs";

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const VALID_PACKAGES = new Set([
  "starter",
  "growth",
  "advance",
  "professional",
]);

async function hasDeliverableMailDomain(email: string): Promise<boolean> {
  const domain = email.split("@")[1];
  if (!domain) return false;
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
    ]);
    // If DNS timed out (null), fail open so valid members aren't blocked
    if (records === null) return true;
    return records.length > 0;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "ENOTFOUND" || code === "ENODATA" || code === "NXDOMAIN") {
      return false;
    }
    return true;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid request body." },
        { status: 400 }
      );
    }

    const cleanName =
      typeof body.user_name === "string" ? body.user_name.trim() : "";
    const cleanEmail =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const cleanPhone =
      typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
    const cleanPackage =
      typeof body.package === "string" ? body.package.trim().toLowerCase() : "";

    if (!cleanName || cleanName.length < 2) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid full name." },
        { status: 400 }
      );
    }

    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid email address is required to complete registration.",
        },
        { status: 400 }
      );
    }

    const domainValid = await hasDeliverableMailDomain(cleanEmail);
    if (!domainValid) {
      return NextResponse.json(
        {
          success: false,
          error:
            "This email domain cannot receive mail. Please double-check for typos (e.g. gmail.com).",
        },
        { status: 400 }
      );
    }

    if (!/^[0-9]{11}$/.test(cleanPhone)) {
      return NextResponse.json(
        {
          success: false,
          error: "Phone number must be exactly 11 digits (e.g., 017XXXXXXXX).",
        },
        { status: 400 }
      );
    }

    if (!VALID_PACKAGES.has(cleanPackage)) {
      return NextResponse.json(
        { success: false, error: "Please select a valid membership plan." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

    if (
      !supabaseUrl ||
      !supabaseAnonKey ||
      supabaseUrl.includes("your-supabase-url") ||
      supabaseAnonKey.includes("your-anon-key")
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Registration database is temporarily unavailable. Please try again later or contact us directly.",
        },
        { status: 503 }
      );
    }

    const client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { error: insertError } = await client.from("registrations").insert([
      {
        user_name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        package: cleanPackage,
        status: "pending",
      },
    ]);

    if (insertError) {
      return NextResponse.json(
        { success: false, error: insertError.message },
        { status: 400 }
      );
    }

    // Resolve live package details from DB (or fallback to SITE_CONFIG)
    const fallbackPlan =
      SITE_CONFIG.plans.find((p) => p.id === cleanPackage) || SITE_CONFIG.plans[0];
    let packageName: string = fallbackPlan.name;
    let packageDuration: string = fallbackPlan.duration;
    let packagePrice: number = fallbackPlan.priceBDT;

    try {
      const { data: pkgRow } = await client
        .from("packages")
        .select("name, duration, price")
        .eq("id", cleanPackage)
        .maybeSingle();

      if (pkgRow) {
        packageName = pkgRow.name || packageName;
        packageDuration = pkgRow.duration || packageDuration;
        packagePrice = Number(pkgRow.price) || packagePrice;
      }
    } catch {
      // Fallback already populated
    }

    // Dispatch welcome auto-email & admin notification without blocking success on SMTP failure
    let emailSent = false;
    let adminNotified = false;
    try {
      const emailResult = await sendRegistrationEmails({
        userName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        packageId: cleanPackage,
        packageName,
        packageDuration,
        packagePrice,
      });
      emailSent = emailResult.memberEmailSent;
      adminNotified = emailResult.adminEmailSent;
    } catch (err) {
      console.warn("Registration email dispatch error:", err);
    }

    return NextResponse.json(
      {
        success: true,
        emailSent,
        adminNotified,
      },
      { status: 201 }
    );
  } catch (e: unknown) {
    const msg =
      e instanceof Error ? e.message : "Failed to submit registration.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
