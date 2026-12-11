import "server-only";
import { SITE_URL } from "./env";

/**
 * Sends a short email to the church office when something new arrives.
 * Uses Resend (https://resend.com) if RESEND_API_KEY and NOTIFY_EMAIL are set;
 * otherwise does nothing. Prayer request details are never put in the email:
 * staff read them inside the secure dashboard.
 */
export async function notifyStaff(subject: string, lines: string[], dashboardPath: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return;
  const from = process.env.NOTIFY_FROM ?? "House of Help Website <onboarding@resend.dev>";
  const link = `${SITE_URL}${dashboardPath}`;
  const text = [...lines, "", `Open the dashboard: ${link}`].join("\n");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: to.split(",").map((s) => s.trim()).filter(Boolean),
        subject,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[notify] Email failed:", res.status, await res.text());
  } catch (error) {
    console.error("[notify] Email failed:", error);
  }
}
