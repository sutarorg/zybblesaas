import { Resend } from "resend";
import { serverEnv } from "@/lib/env";
import { logServerError } from "@/lib/api/log";

/**
 * Transactional email through Resend.
 *
 * Two rules shape this module:
 *
 *  1. **The Resend SDK does not throw.** It returns `{ data, error }`, so
 *     every call checks `error` explicitly rather than reaching for
 *     try/catch. A missing check here would silently swallow a delivery
 *     failure.
 *  2. **The contact inbox address never leaves the server.** It is read
 *     from the environment and used as a recipient; it is never returned by
 *     an API, rendered into a page or embedded in a form field, because that
 *     would turn a support inbox into a spam target.
 *
 * Nothing here sends marketing mail. Every template is a transactional
 * message about something the recipient did.
 */

let cached: Resend | null = null;

function resend(): Resend {
  if (cached) return cached;
  cached = new Resend(serverEnv().RESEND_API_KEY);
  return cached;
}

export type SendResult =
  | { ok: true; messageId: string | null }
  | { ok: false; reason: string };

export async function sendEmail(args: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  /** Where a reply to this message should go. */
  replyTo?: string;
  /** Prevents a retried task from sending the same message twice. */
  idempotencyKey?: string;
}): Promise<SendResult> {
  const env = serverEnv();

  try {
    const { data, error } = await resend().emails.send(
      {
        from: env.RESEND_FROM_EMAIL,
        to: Array.isArray(args.to) ? args.to : [args.to],
        subject: args.subject,
        html: args.html,
        text: args.text,
        ...(args.replyTo ? { replyTo: args.replyTo } : {}),
      },
      args.idempotencyKey ? { idempotencyKey: args.idempotencyKey } : undefined,
    );

    if (error) {
      // Resend error strings can name the sending domain or the recipient
      // domain. Logged, not returned.
      logServerError("lib/mail/resend", error, { stage: "send" });
      return { ok: false, reason: "The message could not be delivered." };
    }

    return { ok: true, messageId: data?.id ?? null };
  } catch (error) {
    logServerError("lib/mail/resend", error, { stage: "send" });
    return { ok: false, reason: "The message could not be delivered." };
  }
}
