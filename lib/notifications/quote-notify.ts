import type { QuoteRecord } from "@/lib/db/quote-store";
import type { QuoteRequest } from "@/lib/validation/quote";
import { SITE } from "@/lib/design/site";

const RESEND_API_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "Northbridge Research <onboarding@resend.dev>";

function envValue(name: string): string {
  return process.env[name]?.trim() ?? "";
}

function quoteDeskEmail(): string {
  return envValue("QUOTE_NOTIFICATION_EMAIL") || SITE.quoteEmail;
}

/**
 * Send one quote-related email through Resend.
 *
 * The integration is intentionally config-gated. Without `RESEND_API_KEY`
 * nothing is sent and nothing is faked. Delivery failures are logged only so
 * an email problem never rolls back a quote that was already stored or updated.
 */
async function deliverEmail(input: {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  reference: string;
  logTag: string;
}): Promise<void> {
  const apiKey = envValue("RESEND_API_KEY");
  if (!apiKey) {
    console.log(`[${input.logTag}] skipped - no email provider configured (reference=${input.reference})`);
    return;
  }

  const from = envValue("EMAIL_FROM") || DEFAULT_FROM;

  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: input.to,
        subject: input.subject,
        text: input.text,
        reply_to: input.replyTo,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error(
        `[${input.logTag}] delivery_failed reference=${input.reference} status=${response.status} detail=${detail.slice(0, 300)}`,
      );
      return;
    }

    console.log(`[${input.logTag}] sent reference=${input.reference} to=${input.to}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown";
    console.error(`[${input.logTag}] delivery_failed reference=${input.reference} error=${message}`);
  }
}

/** Notify the quote desk after a quote request has been persisted. */
export async function notifyNewQuote(input: { reference: string; request: QuoteRequest }): Promise<void> {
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

  await deliverEmail({
    to: quoteDeskEmail(),
    replyTo: request.contactEmail,
    subject,
    text,
    reference,
    logTag: "quote.notify",
  });
}

const STATUS_EMAILS: Record<string, { subject: (reference: string) => string; message: string; nextStep: string }> = {
  IN_REVIEW: {
    subject: (reference) => `Your Northbridge Research quote ${reference} was accepted`,
    message: "Good news — we have accepted your quote request and moved it forward for further review.",
    nextStep: "We will follow up using the contact details you provided.",
  },
  CANCELLED: {
    subject: (reference) => `Update on your Northbridge Research quote ${reference}`,
    message: "Thank you for your patience. We are not able to take this quote request forward at this time.",
    nextStep: "You are welcome to contact us again with a revised brief in the future.",
  },
};

/**
 * Notify the original submitter when an admin accepts or closes their quote.
 * Only transitions into `IN_REVIEW` and `CANCELLED` produce an email.
 */
export async function notifyQuoteStatusChange(input: {
  quote: QuoteRecord;
  previousStatus: string;
  nextStatus: string;
}): Promise<void> {
  const { quote, previousStatus, nextStatus } = input;
  if (previousStatus === nextStatus) return;

  const template = STATUS_EMAILS[nextStatus];
  if (!template) return;

  const firstName = quote.contactName.trim().split(/\s+/)[0] || "there";
  const text = [
    `Hi ${firstName},`,
    "",
    template.message,
    "",
    `Reference: ${quote.reference}`,
    `Project: ${quote.title}`,
    `Service: ${quote.service}`,
    `Status: ${nextStatus.replaceAll("_", " ")}`,
    "",
    template.nextStep,
    "",
    `Questions? Reply to this email or write to ${SITE.quoteEmail}.`,
    "",
    SITE.name,
  ].join("\n");

  await deliverEmail({
    to: quote.contactEmail,
    replyTo: quoteDeskEmail(),
    subject: template.subject(quote.reference),
    text,
    reference: quote.reference,
    logTag: "quote.status.notify",
  });
}
