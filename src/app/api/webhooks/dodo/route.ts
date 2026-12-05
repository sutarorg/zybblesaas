import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import { serverEnv } from "@/lib/env";
import { logServerError, logServerWarning } from "@/lib/api/log";
import { reconcilePayment, verifyWebhook } from "@/lib/payments/dodo";
import {
  isUniqueViolation,
  readEnvelope,
  readPaymentFacts,
  type PaymentFacts,
} from "@/lib/payments/dodo-webhook";
import { grantCredits } from "@/lib/credits/ledger";
import { resolveAppUrl, purchaseEmail } from "@/lib/mail/templates";
import { enqueue } from "@/lib/queue/tasks";

/**
 * Dodo Payments webhook receiver.
 *
 * Fulfilment happens **here and nowhere else**. A browser redirecting back
 * from checkout proves only that a browser arrived at a URL; it proves
 * nothing about money. This endpoint is signed and retried until it is
 * acknowledged, so it is the only trustworthy signal that a payment
 * completed.
 *
 * Dodo follows the **Standard Webhooks** specification: the signature covers
 * `{webhook-id}.{webhook-timestamp}.{raw body}`, and verification needs all
 * three headers. The SDK's `unwrap` does this, so it is used rather than a
 * hand-rolled copy that could drift from the spec. A delivery that fails
 * verification is answered with **401**, which is what Dodo's own
 * documentation asks for, and is retried by nobody: a bad signature does not
 * become good.
 *
 * ### Idempotency
 *
 * Three independent guards, because this is money:
 *
 *  - `webhook_events.provider_event_id` is unique per provider, so a
 *    redelivered event is recognised before any work happens;
 *  - the order is only marked paid while `fulfilled_at` is still null;
 *  - `credit_ledger.idempotency_key` is derived from the **payment id**, so
 *    even if two deliveries somehow both reach the grant, the ledger
 *    accepts one and reports the second as already granted.
 *
 * ### Retries
 *
 * Dodo gives a webhook 30 seconds and retries anything that is not answered
 * with 2xx — immediately, then after 5 s, 5 min, 30 min, 2 h, 5 h, 10 h and
 * 10 h. So a delivery whose work fails for a reason that could pass — the
 * database was briefly unreachable, the grant could not be posted — is
 * answered with **500**, and the event row is left as `failed`. When Dodo
 * sends it again, the row is found un-processed and the work is done again.
 * A delivery that was recorded as `processed` is acknowledged without being
 * repeated.
 *
 * An event can arrive out of order, and a late failure never undoes a
 * payment that already granted credits.
 */

export async function POST(request: Request) {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  const rawBody = await request.text();
  const headers = {
    "webhook-id": request.headers.get("webhook-id") ?? "",
    "webhook-signature": request.headers.get("webhook-signature") ?? "",
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
  };

  const verified = verifyWebhook(rawBody, headers);
  if (!verified.ok) {
    // Nothing about why is returned: that would tell an attacker how close
    // they got. The reason is logged for an operator.
    logServerWarning(
      "api/webhooks/dodo",
      new Error(`Rejected a delivery: ${verified.reason}`),
      { stage: "verify" },
    );
    return new Response("Invalid signature", { status: 401 });
  }

  const envelope = readEnvelope(verified.event);
  if (!envelope) {
    // Signed, so it came from Dodo, but it is not the envelope every event
    // is delivered in. Retrying it would deliver the same bytes again.
    logServerWarning(
      "api/webhooks/dodo",
      new Error("A verified delivery had no type or no data object."),
      { stage: "envelope" },
    );
    return new Response("Malformed payload", { status: 400 });
  }

  const facts = readPaymentFacts(envelope.data);
  const db = createAdminClient();

  // ── record the delivery ───────────────────────────────────────────────
  const { data: existing, error: lookupError } = await db
    .from("webhook_events")
    .select("id, processing_status, retry_count")
    .eq("provider", "dodo")
    .eq("provider_event_id", verified.webhookId)
    .maybeSingle();

  if (lookupError) {
    logServerError("api/webhooks/dodo", lookupError, { stage: "events.select" });
    return new Response("Could not read the event log", { status: 500 });
  }

  if (existing?.processing_status === "processed") {
    // Already handled. Acknowledge without doing it again.
    return new Response(null, { status: 200 });
  }

  let eventRowId = existing?.id ?? null;
  if (!eventRowId) {
    const { data: inserted, error: insertError } = await db
      .from("webhook_events")
      .insert({
        provider: "dodo",
        provider_event_id: verified.webhookId,
        event_type: envelope.type,
        signature_status: "verified",
        processing_status: "received",
        attempt: 1,
        payload: envelope as unknown as Json,
        related_record_type: "payment",
        related_record_id: facts.paymentId ?? facts.sessionId,
        received_at: new Date().toISOString(),
      })
      .select("id")
      .maybeSingle();

    if (insertError) {
      if (isUniqueViolation(insertError)) {
        // Another delivery of the same event got here first and is being
        // processed now. It will answer with its own status.
        return new Response(null, { status: 200 });
      }
      logServerError("api/webhooks/dodo", insertError, {
        stage: "events.insert",
      });
      return new Response("Could not record the event", { status: 500 });
    }
    eventRowId = inserted?.id ?? null;
  }

  // ── dispatch ─────────────────────────────────────────────────────────
  const outcome = await dispatch({
    type: envelope.type,
    facts,
    data: envelope.data,
    webhookId: verified.webhookId,
  });

  if (outcome.status === "retry") {
    if (eventRowId) {
      await db
        .from("webhook_events")
        .update({
          processing_status: "failed",
          last_error: outcome.reason,
          retry_count: (existing?.retry_count ?? 0) + 1,
        })
        .eq("id", eventRowId);
    }
    // Not a 2xx, so Dodo sends this event again.
    return new Response("Temporary failure", { status: 500 });
  }

  if (eventRowId) {
    await db
      .from("webhook_events")
      .update({
        processing_status: "processed",
        processed_at: new Date().toISOString(),
        last_error: outcome.status === "flagged" ? outcome.reason : null,
      })
      .eq("id", eventRowId);
  }

  return new Response(null, { status: 200 });
}

type Outcome =
  | { status: "done" }
  /** Handled as far as it can be without a person; recorded for review. */
  | { status: "flagged"; reason: string }
  /** Answer 500 so the provider delivers the event again. */
  | { status: "retry"; reason: string };

async function dispatch(args: {
  type: string;
  facts: PaymentFacts;
  data: Record<string, unknown>;
  webhookId: string;
}): Promise<Outcome> {
  const { type, facts, data, webhookId } = args;

  if (type === "payment.succeeded") {
    return fulfilPayment(facts, webhookId);
  }

  if (type === "payment.failed" || type === "payment.cancelled") {
    return markNotCompleted(facts);
  }

  if (type.startsWith("refund") || type.startsWith("dispute")) {
    // Refunds and disputes change what the customer is owed. They are
    // recorded for reconciliation and the ledger is corrected by an
    // administrator — automatic reversal here would risk double-refunding
    // through both the provider's action and ours.
    try {
      await enqueue({
        type: "orders.reconcile",
        payload: { reason: type, event: data } as Json,
        idempotencyKey: `dispute:${webhookId}`,
      });
    } catch (error) {
      logServerError("api/webhooks/dodo", error, { stage: "reconcile.enqueue" });
      return { status: "retry", reason: "The reconciliation task could not be queued." };
    }
    return { status: "done" };
  }

  // An event type we do not act on is still acknowledged: failing it would
  // make Dodo retry for ever for something we have deliberately chosen to
  // ignore.
  return { status: "done" };
}

/**
 * Finds the order a payment belongs to.
 *
 * Our own reference from the checkout metadata first, then the checkout
 * session id, which Dodo sets on every payment made through a session. There
 * is deliberately no third fallback: "the most recent pending order" would
 * be a way to credit the wrong customer whenever metadata is missing.
 */
async function findOrder(
  facts: PaymentFacts,
): Promise<{ id: string; user_id: string; pack_slug: string; metadata: Json; fulfilled_at: string | null } | null> {
  const db = createAdminClient();

  if (facts.orderId) {
    const { data } = await db
      .from("checkout_orders")
      .select("id, user_id, pack_slug, metadata, fulfilled_at")
      .eq("id", facts.orderId)
      .maybeSingle();
    if (data) return data;
  }

  if (facts.sessionId) {
    const { data } = await db
      .from("checkout_orders")
      .select("id, user_id, pack_slug, metadata, fulfilled_at")
      .eq("dodo_checkout_session_id", facts.sessionId)
      .maybeSingle();
    if (data) return data;
  }

  return null;
}

async function fulfilPayment(
  facts: PaymentFacts,
  webhookId: string,
): Promise<Outcome> {
  const db = createAdminClient();
  const paymentId = facts.paymentId;

  if (!paymentId) {
    logServerError(
      "api/webhooks/dodo",
      new Error("payment.succeeded arrived without a payment id."),
      { stage: "fulfil" },
    );
    return { status: "flagged", reason: "payment.succeeded without a payment id" };
  }

  const order = await findOrder(facts);

  if (!order) {
    logServerError(
      "api/webhooks/dodo",
      new Error("No order matches this payment."),
      { stage: "fulfil" },
    );
    try {
      await enqueue({
        type: "orders.reconcile",
        payload: {
          reason: "no_order",
          paymentId,
          event: facts as unknown as Json,
        } as Json,
        idempotencyKey: `reconcile:${paymentId}`,
      });
    } catch (error) {
      logServerError("api/webhooks/dodo", error, { stage: "reconcile.enqueue" });
      return { status: "retry", reason: "The reconciliation task could not be queued." };
    }
    return { status: "flagged", reason: "no order for payment" };
  }

  // ── already fulfilled? ───────────────────────────────────────────────
  if (order.fulfilled_at) {
    // The guard that makes a duplicate webhook harmless. The ledger's unique
    // idempotency key would also refuse, but this returns before any of
    // that runs.
    return { status: "done" };
  }

  // The account that started the checkout must be the account on the order.
  // Both are signed, so a disagreement means something was assembled wrongly
  // rather than tampered with — either way it is not credited automatically.
  if (facts.userId && facts.userId !== order.user_id) {
    logServerError(
      "api/webhooks/dodo",
      new Error("The payment's account does not match the order's account."),
      { orderId: order.id, stage: "fulfil" },
    );
    return { status: "flagged", reason: "payment account does not match the order" };
  }

  // ── verify the payment matches the order ─────────────────────────────
  const reconciliation = reconcilePayment({
    productId: facts.productId,
    amountUsd: facts.amountUsd,
    currency: facts.currency,
    expectedPackSlug: order.pack_slug,
  });

  if (!reconciliation.ok) {
    // A signed payment that does not match what we expected is a real
    // problem and not one to solve automatically. Flag it and stop.
    logServerError(
      "api/webhooks/dodo",
      new Error(`Payment rejected: ${reconciliation.reason}`),
      { orderId: order.id, stage: "reconcile" },
    );
    await db
      .from("checkout_orders")
      .update({
        status: "disputed",
        metadata: {
          ...((order.metadata ?? {}) as Record<string, Json>),
          reconciliation_failure: reconciliation.reason,
          reconciliation_payment_id: paymentId,
        },
      })
      .eq("id", order.id);
    return { status: "flagged", reason: reconciliation.reason };
  }

  // ── grant ────────────────────────────────────────────────────────────
  // The idempotency key is the payment id, so two deliveries of the same
  // payment cannot both grant. A repeat reports "already granted" as a
  // success with zero credits, which is what lets a retry continue past
  // this point and finish marking the order.
  const granted = await grantCredits({
    userId: order.user_id,
    amount: reconciliation.pack.credits,
    kind: "purchase",
    idempotencyKey: `purchase:${paymentId}`,
    description: `${reconciliation.pack.name} pack — ${reconciliation.pack.credits} credits`,
    checkoutOrderId: order.id,
    metadata: { payment_id: paymentId, dodo_webhook_id: webhookId },
  });

  if (!granted.ok) {
    logServerError(
      "api/webhooks/dodo",
      new Error(`The grant was refused: ${granted.reason}`),
      { orderId: order.id, stage: "grant" },
    );
    return { status: "retry", reason: granted.reason };
  }

  // ── mark the order paid ──────────────────────────────────────────────
  const { error: updateError } = await db
    .from("checkout_orders")
    .update({
      status: "paid",
      dodo_payment_id: paymentId,
      fulfilled_at: new Date().toISOString(),
      fulfillment_key: `purchase:${paymentId}`,
    })
    .eq("id", order.id)
    .is("fulfilled_at", null);

  if (updateError) {
    // The credits are granted; the bookkeeping is not. Answering 500 brings
    // the event back, the grant reports itself as already done, and the
    // order is marked then.
    logServerError("api/webhooks/dodo", updateError, {
      orderId: order.id,
      stage: "order.update",
    });
    return { status: "retry", reason: "The order could not be marked paid." };
  }

  // ── tell the customer ────────────────────────────────────────────────
  const { data: profile } = await db
    .from("profiles")
    .select("email, full_name")
    .eq("id", order.user_id)
    .maybeSingle();

  if (profile?.email) {
    const content = resolveAppUrl(
      purchaseEmail({
        name: profile.full_name,
        packName: reconciliation.pack.name,
        credits: reconciliation.pack.credits,
        amountUsd: reconciliation.pack.priceUsd,
        orderReference: order.id.slice(0, 12).toUpperCase(),
      }),
      serverEnv().APP_BASE_URL,
    );

    try {
      await enqueue({
        type: "email.send",
        payload: {
          to: profile.email,
          subject: content.subject,
          html: content.html,
          text: content.text,
        },
        idempotencyKey: `email:purchase:${paymentId}`,
      });
    } catch (error) {
      // The customer has their credits and the order is paid. A receipt that
      // could not be queued is a support matter, not a reason to make Dodo
      // deliver the payment again.
      logServerError("api/webhooks/dodo", error, {
        orderId: order.id,
        stage: "email.enqueue",
      });
    }
  }

  return { status: "done" };
}

async function markNotCompleted(facts: PaymentFacts): Promise<Outcome> {
  const order = await findOrder(facts);
  // A payment that already granted credits is not un-done by a later
  // failure event; that would be a refund, which has its own path.
  if (!order || order.fulfilled_at) return { status: "done" };

  const { error } = await createAdminClient()
    .from("checkout_orders")
    .update({ status: "failed" })
    .eq("id", order.id)
    .is("fulfilled_at", null);

  if (error) {
    logServerError("api/webhooks/dodo", error, {
      orderId: order.id,
      stage: "order.update",
    });
    return { status: "retry", reason: "The order could not be marked failed." };
  }
  return { status: "done" };
}

export async function GET() {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  return new Response("Method not allowed", {
    status: 405,
    headers: { Allow: "POST" },
  });
}
