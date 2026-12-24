import nodemailer from "nodemailer";
import { SITE_CONFIG } from "./business-config";

export interface RegistrationEmailPayload {
  userName: string;
  email: string;
  phone: string;
  packageId: string;
  packageName: string;
  packageDuration: string;
  packagePrice: number;
}

export interface EmailDispatchResult {
  configured: boolean;
  memberEmailSent: boolean;
  adminEmailSent: boolean;
  error?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getGmailConfig() {
  const user = (process.env.GMAIL_USER || "").trim();
  const appPassword = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  const adminEmail = (process.env.ADMIN_NOTIFY_EMAIL || user).trim();
  return { user, appPassword, adminEmail };
}

function buildMemberWelcomeHtml(data: RegistrationEmailPayload): string {
  const safeName = escapeHtml(data.userName);
  const safePlan = escapeHtml(data.packageName);
  const safeDuration = escapeHtml(data.packageDuration);
  const safePhone = escapeHtml(data.phone);
  const formattedPrice = Number(data.packagePrice).toLocaleString("en-US");
  const fullAddress = `${SITE_CONFIG.contact.address.street}, ${SITE_CONFIG.contact.address.neighborhood}, ${SITE_CONFIG.contact.address.locality}, ${SITE_CONFIG.contact.address.city} ${SITE_CONFIG.contact.address.postalCode}`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to ${escapeHtml(SITE_CONFIG.name)}</title>
</head>
<body style="margin:0;padding:0;background-color:#0B0E14;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#E2E8F0;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0B0E14;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#131823;border:1px solid #1E293B;border-radius:20px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#FF3B30 0%,#B91C1C 100%);padding:28px 32px;text-align:left;">
              <div style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#FEE2E2;margin-bottom:6px;">
                REGISTRATION RECEIVED
              </div>
              <h1 style="margin:0;font-size:24px;font-weight:900;color:#FFFFFF;letter-spacing:-0.4px;">
                Welcome to ${escapeHtml(SITE_CONFIG.name)}
              </h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#F8FAFC;">
                Hi <strong>${safeName}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.65;color:#CBD5E1;">
                Thank you for applying to join <strong style="color:#FFFFFF;">Vortex Fitness Club</strong>! We have received your membership request and our team will contact you shortly on <strong style="color:#FFFFFF;">${safePhone}</strong> to confirm your membership card and welcome session.
              </p>

              <!-- Plan Summary Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0F1420;border:1px solid #263144;border-radius:14px;margin-bottom:24px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#94A3B8;margin-bottom:10px;">
                      YOUR SELECTED PLAN
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size:18px;font-weight:800;color:#FFFFFF;">
                          ${safePlan} <span style="font-size:13px;font-weight:600;color:#94A3B8;">(${safeDuration})</span>
                        </td>
                        <td align="right" style="font-size:18px;font-weight:900;color:#FF3B30;">
                          ৳ ${formattedPrice} BDT
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Club Timings & Location -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0F1420;border:1px solid #263144;border-radius:14px;margin-bottom:26px;">
                <tr>
                  <td style="padding:18px 20px;font-size:13px;line-height:1.6;color:#CBD5E1;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#94A3B8;margin-bottom:8px;">
                      CLUB TIMINGS &amp; LOCATION
                    </div>
                    <div style="margin-bottom:6px;"><strong style="color:#FFFFFF;">Sat – Thu:</strong> 7:00 AM–1:00 PM (Male) · 1:00 PM–5:00 PM (Female Only) · 5:00 PM–11:00 PM (Male)</div>
                    <div style="margin-bottom:10px;"><strong style="color:#FFFFFF;">Friday:</strong> 7:00 AM–12:00 PM (Male) · 12:00 PM–5:00 PM (Female Only) · 5:00 PM–11:00 PM (Male)</div>
                    <div><strong style="color:#FFFFFF;">Address:</strong> ${escapeHtml(fullAddress)}</div>
                  </td>
                </tr>
              </table>

              <!-- CTA Buttons -->
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="padding-right:10px;padding-bottom:8px;">
                    <a href="https://wa.me/8801771581633" style="display:inline-block;background-color:#25D366;color:#052E16;font-size:13px;font-weight:800;text-decoration:none;padding:11px 20px;border-radius:999px;">
                      Chat on WhatsApp
                    </a>
                  </td>
                  <td style="padding-bottom:8px;">
                    <a href="${escapeHtml(SITE_CONFIG.googleBusinessProfile.shareUrl)}" style="display:inline-block;background-color:#1E293B;color:#FFFFFF;font-size:13px;font-weight:700;text-decoration:none;padding:11px 20px;border-radius:999px;border:1px solid #334155;">
                      Google Maps Directions
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 32px;background-color:#0F1420;border-top:1px solid #1E293B;font-size:12px;color:#64748B;">
              ${escapeHtml(SITE_CONFIG.name)} · Banasree, Rampura, Dhaka · Phone: 01771-581633
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildAdminNotificationHtml(data: RegistrationEmailPayload): string {
  const safeName = escapeHtml(data.userName);
  const safeEmail = escapeHtml(data.email);
  const safePhone = escapeHtml(data.phone);
  const safePlan = escapeHtml(data.packageName);
  const safeDuration = escapeHtml(data.packageDuration);
  const formattedPrice = Number(data.packagePrice).toLocaleString("en-US");
  const waNumber = data.phone.startsWith("88") ? data.phone : `88${data.phone}`;
  const submittedAt = new Date().toLocaleString("en-US", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Registration - ${safeName}</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F6F8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F6F8;padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:18px;overflow:hidden;">
          <tr>
            <td style="background-color:#FF3B30;padding:22px 28px;color:#FFFFFF;">
              <div style="font-size:11px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;opacity:0.9;">
                NEW MEMBER APPLICATION
              </div>
              <h1 style="margin:4px 0 0;font-size:21px;font-weight:900;">
                ${safeName} — ${safePlan} Plan
              </h1>
            </td>
          </tr>

          <tr>
            <td style="padding:26px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;border-collapse:collapse;">
                <tr>
                  <td style="padding:9px 0;color:#64748B;font-weight:600;width:130px;border-bottom:1px solid #F1F5F9;">Applicant Name</td>
                  <td style="padding:9px 0;color:#0F172A;font-weight:800;border-bottom:1px solid #F1F5F9;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:9px 0;color:#64748B;font-weight:600;border-bottom:1px solid #F1F5F9;">Phone Number</td>
                  <td style="padding:9px 0;color:#0F172A;font-weight:700;font-family:monospace;border-bottom:1px solid #F1F5F9;">${safePhone}</td>
                </tr>
                <tr>
                  <td style="padding:9px 0;color:#64748B;font-weight:600;border-bottom:1px solid #F1F5F9;">Email</td>
                  <td style="padding:9px 0;color:#0F172A;font-weight:600;border-bottom:1px solid #F1F5F9;">${safeEmail}</td>
                </tr>
                <tr>
                  <td style="padding:9px 0;color:#64748B;font-weight:600;border-bottom:1px solid #F1F5F9;">Selected Plan</td>
                  <td style="padding:9px 0;color:#FF3B30;font-weight:800;border-bottom:1px solid #F1F5F9;">${safePlan} (${safeDuration}) · ৳ ${formattedPrice} BDT</td>
                </tr>
                <tr>
                  <td style="padding:9px 0;color:#64748B;font-weight:600;">Submitted (BDT)</td>
                  <td style="padding:9px 0;color:#475569;font-weight:600;">${escapeHtml(submittedAt)}</td>
                </tr>
              </table>

              <div style="margin-top:24px;">
                <a href="https://wa.me/${waNumber}" style="display:inline-block;background-color:#25D366;color:#FFFFFF;font-size:13px;font-weight:800;text-decoration:none;padding:10px 18px;border-radius:999px;margin-right:8px;margin-bottom:8px;">
                  Message on WhatsApp
                </a>
                <a href="tel:+${waNumber}" style="display:inline-block;background-color:#0F172A;color:#FFFFFF;font-size:13px;font-weight:700;text-decoration:none;padding:10px 18px;border-radius:999px;margin-right:8px;margin-bottom:8px;">
                  Call ${safePhone}
                </a>
                <a href="${SITE_CONFIG.url}/129528" style="display:inline-block;background-color:#F1F5F9;color:#0F172A;font-size:13px;font-weight:700;text-decoration:none;padding:10px 18px;border-radius:999px;border:1px solid #CBD5E1;margin-bottom:8px;">
                  Open Admin Portal
                </a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Dispatches both:
 * 1. Auto-welcome confirmation email to the registering member
 * 2. Instant notification email to the gym admin
 *
 * Uses Gmail SMTP with an App Password (GMAIL_USER + GMAIL_APP_PASSWORD).
 */
export async function sendRegistrationEmails(
  data: RegistrationEmailPayload
): Promise<EmailDispatchResult> {
  const { user, appPassword, adminEmail } = getGmailConfig();

  if (!user || !appPassword) {
    return {
      configured: false,
      memberEmailSent: false,
      adminEmailSent: false,
      error: "GMAIL_USER or GMAIL_APP_PASSWORD is not configured.",
    };
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass: appPassword,
    },
  });

  const fromHeader = `"${SITE_CONFIG.name}" <${user}>`;

  const [memberRes, adminRes] = await Promise.allSettled([
    transporter.sendMail({
      from: fromHeader,
      to: data.email,
      replyTo: adminEmail,
      subject: `Welcome to ${SITE_CONFIG.name} — Registration Received!`,
      text: `Hi ${data.userName},\n\nThank you for applying to ${SITE_CONFIG.name}!\nSelected Plan: ${data.packageName} (${data.packageDuration}) - BDT ${data.packagePrice}\n\nOur team will contact you shortly on ${data.phone} to confirm your membership card and welcome session.\n\nAddress: House No 48, Block E, Road No 2, Banasree, Rampura, Dhaka 1219\nWhatsApp: 01771-581633`,
      html: buildMemberWelcomeHtml(data),
    }),
    transporter.sendMail({
      from: fromHeader,
      to: adminEmail,
      replyTo: data.email,
      subject: `New Registration: ${data.userName} (${data.packageName} Plan)`,
      text: `New membership registration received!\n\nName: ${data.userName}\nPhone: ${data.phone}\nEmail: ${data.email}\nPlan: ${data.packageName} (${data.packageDuration}) - BDT ${data.packagePrice}\n\nWhatsApp: https://wa.me/88${data.phone}\nAdmin Portal: ${SITE_CONFIG.url}/129528`,
      html: buildAdminNotificationHtml(data),
    }),
  ]);

  const memberEmailSent = memberRes.status === "fulfilled";
  const adminEmailSent = adminRes.status === "fulfilled";

  if (!memberEmailSent) {
    console.warn("Member welcome email failed:", memberRes.reason);
  }
  if (!adminEmailSent) {
    console.warn("Admin notification email failed:", adminRes.reason);
  }

  return {
    configured: true,
    memberEmailSent,
    adminEmailSent,
  };
}
