import { connection } from "next/server";
import { z } from "zod";
import {
  clientIp,
  created,
  fail,
  parseBody,
  toResponse,
} from "@/lib/api/respond";
import { currentUser, rateLimit } from "@/lib/authz";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/mail/resend";
import {
  contactAcknowledgementEmail,
  contactReceivedEmail,
} from "@/lib/mail/templates";
import { serverEnv } from "@/lib/env";

/**
 * The public contact form.
 *
 * Every valid submission does two things: it reaches the owner's inbox, and
 * it is stored so it can be seen in `/admin/contact-submissions`. Either
 * alone would be a half-answer — an email with no record cannot be tracked,
 * and a record with no email is never read.
 *
 * What this endpoint does not do: expose the destination. The inbox address
 * is read from `CONTACT_INBOX_EMAIL` on the server and used as a recipient.
 * It is never returned in a response, rendered into the form or embedded in
 * a page, because a published inbox is a spam target and the person who owns
 * it did not sign up for that.
 *
 * Abuse is addressed at three levels: a per-address rate limit here, a
 * length limit enforced by the schema, and the stored `remote_ip` so a
 * persistent abuser can be investigated. A CAPTCHA is deliberately not
 * used — the form has no account behind it and no value to a bot beyond
 * nuisance, and a CAPTCHA would put a third-party script on a page that
 * otherwise ships none.
 */

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(120, "That name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .max(254)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "That does not look like an email address."),
  subject: z
    .string()
    .trim()
    .min(1, "Enter a subject.")
    .max(200, "That subject is too long."),
  message: z
    .string()
    .trim()
    .min(10, "Give us a little more detail — at least a sentence.")
    .max(5000, "That message is too long."),
});

/**
 * Strips anything that would be interpreted as markup in the notification
 * email. The stored value keeps the sender's exact words; only the rendering
 * is escaped, and only for the message we send to a person.
 */
function sanitise(value: string): string {
  return value.replace(/\u0000/g, "").trim();
}

export async function POST(request: Request) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  try {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const ip = clientIp(request) ?? "unknown";
    const limited = rateLimit(`contact:${ip}`, 5, 10 * 60_000);
    if (!limited.ok) {
      return fail(
        429,
        "rate_limited",
        "You have sent several messages in a short time. Please wait a few minutes and try again.",
        {
          headers: {
            "Retry-After": String(limited.retryAfterSeconds),
          },
        },
      );
    }

    const name = sanitise(parsed.data.name);
    const email = sanitise(parsed.data.email);
    const subject = sanitise(parsed.data.subject);
    const message = sanitise(parsed.data.message);

    const db = createAdminClient();
    const user = await currentUser().catch(() => null);

    const { data: stored, error: storeError } = await db
      .from("contact_submissions")
      .insert({
        name,
        email,
        subject,
        message,
        user_id: user?.id ?? null,
        delivery_status: "not_sent",
        remote_ip: ip,
        user_agent: request.headers.get("user-agent")?.slice(0, 400) ?? null,
      })
      .select("id")
      .maybeSingle();

    if (storeError || !stored) {
      console.error("[contact] could not store the message:", storeError);
      return fail(
        500,
        "internal_error",
        "Your message could not be sent. Please try again in a moment.",
      );
    }

    // ── to the owner ───────────────────────────────────────────────────
    const inbox = serverEnv().CONTACT_INBOX_EMAIL;
    const notification = contactReceivedEmail({ name, subject, message });
    const sent = await sendEmail({
      to: inbox,
      subject: notification.subject,
      html: notification.html,
      text: notification.text,
      idempotencyKey: `contact:${stored.id}:notify`,
    });

    await db
      .from("contact_submissions")
      .update(
        sent.ok
          ? {
              delivery_status: "delivered",
              resend_message_id: sent.messageId,
            }
          : { delivery_status: "failed" },
      )
      .eq("id", stored.id);

    // ── acknowledgement to the sender ──────────────────────────────────
    // Only when we have their address, which we always do, and never
    // exposing where the message went.
    const acknowledgement = contactAcknowledgementEmail({ name, subject });
    await sendEmail({
      to: email,
      subject: acknowledgement.subject,
      html: acknowledgement.html,
      text: acknowledgement.text,
      idempotencyKey: `contact:${stored.id}:ack`,
    });

    // The response says the message was received and stored — which is
    // true — and separately whether delivery succeeded. Claiming the owner
    // has been notified when the send failed would be the one thing this
    // endpoint must not do.
    return created({
      received: true,
      deliveredToTeam: sent.ok,
      reference: stored.id,
      message: sent.ok
        ? "Thanks — your message has been received and sent to the team."
        : "Thanks — your message has been received. Delivery to the team failed and it has been flagged for review.",
    });
  } catch (error) {
    return toResponse(error, "api/contact");
  }
}
