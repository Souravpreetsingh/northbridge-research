import type { QuoteRequest } from "@/lib/validation/quote";
import { SITE } from "@/lib/design/site";

const RESEND_API_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "FreelancersBix <onboarding@resend.dev>";

function envValue(name: string): string {
  return process.env[name]?.trim() ?? "";
}

/**
 * Notify the quote desk after a quote request has been persisted.
 *
 * The integration is intentionally config-gated. Without `RESEND_API_KEY`
 * nothing is sent and nothing is faked. Notification failures never fail the
 * public request because the quote has already been stored safely.
 */
export async function notifyNewQuote(input: { reference: string; request: QuoteRequest }): Promise<void> {
  const apiKey = envValue("RESEND_API_KEY");
  if (!apiKey) {
    console.log(`[quote.notify] notification skipped - no email provider configured (reference=${input.reference})`);
    return;
  }

  const to = envValue("QUOTE_NOTIFICATION_EMAIL") || SITE.quoteEmail;
  const from = envValue("EMAIL_FROM") || DEFAULT_FROM;
  const { reference, request } = input;

  const subject = `New quote request ${reference} — ${request.title}`;
  const text = [
    `Reference: ${reference}`,
    `Service: ${request.service}`,
    `Title: ${request.title}`,
    `Description: ${request.description}`,
    `Outcome: ${request.outcome ?? "—"}`,
    `Deadline: ${request.deadline}`,
    `Budget: ${request.currency} ${request.budget}`,
    `Structure: ${request.structure}`,
    `Preferred channel: ${request.preferredChannel}`,
    `Name: ${request.contactName}`,
    `Organisation: ${request.contactOrg ?? "—"}`,
    `Email: ${request.contactEmail}`,
    `Phone: ${request.contactPhone ?? "—"}`,
    `Country: ${request.contactCountry ?? "—"}`,
    `Notes: ${request.notes ?? "—"}`,
    `Files: ${request.files.length === 0 ? "none" : request.files.map((file) => `${file.name} (${file.size})`).join(", ")}`,
    `Privacy consent: ${request.consent ? "accepted" : "not accepted"}`,
    "",
    `Review it in the admin console: ${SITE.url}/admin/quotes`,
  ].join("\n");

  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        text,
        reply_to: request.contactEmail,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error(
        `[quote.notify] delivery_failed reference=${reference} status=${response.status} detail=${detail.slice(0, 300)}`,
      );
      return;
    }

    console.log(`[quote.notify] sent reference=${reference} to=${to}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown";
    console.error(`[quote.notify] delivery_failed reference=${reference} error=${message}`);
  }
}
