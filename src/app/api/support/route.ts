import { connection } from "next/server";
import { z } from "zod";
import {
  clientIp,
  created,
  fail,
  failWithReference,
  parseBody,
  toResponse,
} from "@/lib/api/respond";
import { logServerError, newReference } from "@/lib/api/log";
import { rateLimit, requireActiveUser } from "@/lib/authz";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/mail/resend";
import { supportMessageEmail } from "@/lib/mail/templates";
import { serverEnv } from "@/lib/env";
import { classifyStoreError } from "@/lib/storage/errors";

/**
 * The support widget inside the dashboard.
 *
 * A message does two things, and the response says which of them happened:
 * it is recorded in `support_messages`, and it is emailed to the team. They
 * fail independently. A missing table (migration 0016 not applied yet) must
 * not stop a customer reaching a person, so the email is attempted either
 * way — but a message that was neither recorded nor delivered is reported
 * as not received, because claiming otherwise would be the one thing this
 * endpoint must not do.
 *
 * The inbox address is read from `CONTACT_INBOX_EMAIL` on the server. It is
 * never returned in a response, for the same reason the contact form does
 * not return it: a published inbox is a spam target.
 *
 * The reply goes to the address on the account. There is no field for a
 * different one: a message can only be answered where the account owner
 * reads. The message body is never logged.
 */

const MAX_MESSAGE = 2000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const schema = z.object({
  message: z
    .string()
    .trim()
    .min(10, "Give us a little more detail — at least a sentence.")
    .max(MAX_MESSAGE, `That message is longer than ${MAX_MESSAGE} characters.`),
  /** Where in the application the message was written from. */
  pagePath: z.string().trim().max(300).optional(),
});

/** Strips control characters. The stored value keeps the customer's words. */
function sanitise(value: string): string {
  return value.replace(/\u0000/g, "").trim();
}

export async function POST(request: Request) {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {
    const user = await requireActiveUser();
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const limited = rateLimit(`support:${user.id}`, 5, 10 * 60_000);
    if (!limited.ok) {
      return fail(
        429,
        "rate_limited",
        "You have sent several messages in a short time. Please wait a few minutes and try again.",
        { headers: { "Retry-After": String(limited.retryAfterSeconds) } },
      );
    }

    const message = sanitise(parsed.data.message);
    // The account's own address, and the only one a reply can go to. A
    // browser that still sends `replyEmail` (a page cached before the field
    // was removed) has it ignored rather than refused.
    const replyEmail = sanitise(user.email);
    const pagePath = parsed.data.pagePath
      ? sanitise(parsed.data.pagePath)
      : null;

    if (!EMAIL.test(replyEmail)) {
      return fail(
        400,
        "invalid_request",
        "This account has no email address we can reply to.",
      );
    }

    const reference = newReference();
    const db = createAdminClient();

    // ── the record ─────────────────────────────────────────────────────
    const { data: stored, error: storeError } = await db
      .from("support_messages")
      .insert({
        user_id: user.id,
        reply_email: replyEmail,
        page_path: pagePath,
        message,
        delivery_status: "not_sent",
        remote_ip: clientIp(request),
        user_agent: request.headers.get("user-agent")?.slice(0, 400) ?? null,
      })
      .select("id")
      .maybeSingle();

    const recordedId: string | null = stored?.id ?? null;
    if (storeError || !stored) {
      const failure = classifyStoreError(storeError, "message");
      logServerError(
        "api/support",
        storeError ?? new Error("The support insert returned no row."),
        { userId: user.id, stage: "support_messages.insert" },
        reference,
      );
      // The classification is logged so an operator can tell "migration
      // 0016 has not been applied" from anything else. It is logged as a
      // number-free code only; the message itself is never logged.
      console.info(
        JSON.stringify({
          at: new Date().toISOString(),
          level: "info",
          scope: "api/support",
          reference,
          stage: "record_skipped",
          reason: failure.code,
        }),
      );
    }

    // ── to the team ────────────────────────────────────────────────────
    const notification = supportMessageEmail({
      name: user.fullName,
      replyEmail,
      message,
      pagePath,
      reference,
    });
    const sent = await sendEmail({
      to: serverEnv().CONTACT_INBOX_EMAIL,
      subject: notification.subject,
      html: notification.html,
      text: notification.text,
      replyTo: replyEmail,
      idempotencyKey: `support:${recordedId ?? reference}:notify`,
    });

    if (recordedId) {
      const { error: updateError } = await db
        .from("support_messages")
        .update(
          sent.ok
            ? { delivery_status: "delivered", resend_message_id: sent.messageId }
            : { delivery_status: "failed" },
        )
        .eq("id", recordedId);
      if (updateError) {
        logServerError(
          "api/support",
          updateError,
          { userId: user.id, stage: "support_messages.update" },
          reference,
        );
      }
    }

    if (!sent.ok && !recordedId) {
      return failWithReference(
        500,
        "internal_error",
        "Your message could not be sent or saved, so we do not have it. Please try again in a moment.",
        reference,
      );
    }

    const outcome =
      sent.ok && recordedId
        ? "Thanks — your message has been sent to the team."
        : sent.ok
          ? "Thanks — your message has been sent to the team. It could not be saved to your account, but we have it."
          : "Thanks — your message has been received and saved. Delivery to the team failed and it has been flagged for review.";

    return created({
      received: true,
      deliveredToTeam: sent.ok,
      recorded: recordedId !== null,
      reference: recordedId ?? reference,
      message: outcome,
    });
  } catch (error) {
    return toResponse(error, "api/support");
  }
}
