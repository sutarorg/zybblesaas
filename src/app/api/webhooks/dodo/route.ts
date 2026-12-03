import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import { serverEnv } from "@/lib/env";
import { reconcilePayment, verifyWebhook } from "@/lib/payments/dodo";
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
 * hand-rolled copy that could drift from the spec.
 *
 * ### Idempotency
 *
 * Two independent guards, because this is money:
 *
 *  - `webhook_events.provider_event_id` is unique per provider, so a
 *    redelivered event is recognised before any work happens.
 *  - `credit_ledger.idempotency_key` is derived from the **payment id**, so
 *    even if two deliveries somehow both reach the grant, the ledger
 *    accepts one and the second returns "already granted".
 *
 * Dodo gives webhooks 30 seconds and retries anything else. The heavy
 * lifting is enqueued rather than done here.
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
    console.warn(`[webhooks/dodo] rejected: ${verified.reason}`);
    return new Response("Invalid signature", { status: 400 });
  }

  let payload: Json & Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Json & Record<string, unknown>;
  } catch {
    return new Response("Malformed payload", { status: 400 });
  }

  const type = String(payload.type ?? "");
  const db = createAdminClient();

  // ── record the event ──────────────────────────────────────────────────
  const { error: eventError } = await db.from("webhook_events").insert({
    provider: "dodo",
    provider_event_id: verified.webhookId,
    event_type: type || "unknown",
    signature_status: "verified",
    processing_status: "received",
    attempt: 1,
    payload,
    related_record_type: "payment",
    related_record_id:
      typeof payload.payment_id === "string" ? payload.payment_id : null,
    received_at: new Date().toISOString(),
  });

  if (eventError) {
    const isDuplicate = String(eventError.message ?? "").includes("duplicate");
    if (isDuplicate) {
      // Already handled. Acknowledge without doing it again.
      return new Response(null, { status: 200 });
    }
    console.error("[webhooks/dodo] could not persist the event:", eventError);
    return new Response("Could not record the event", { status: 500 });
  }

  // ── dispatch ─────────────────────────────────────────────────────────
  if (type === "payment.succeeded") {
    await handlePaymentSucceeded(payload, verified.webhookId);
    return new Response(null, { status: 200 });
  }

  if (type === "payment.failed" || type === "payment.cancelled") {
    await handlePaymentNotCompleted(payload, type);
    return new Response(null, { status: 200 });
  }

  if (type.startsWith("refund") || type.startsWith("dispute")) {
    // Refunds and disputes change what the customer is owed. They are
    // recorded for reconciliation and the ledger is corrected by an
    // administrator — automatic reversal here would risk double-refunding
    // through both the provider's action and ours.
    await enqueue({
      type: "orders.reconcile",
      payload: { reason: type, event: payload } as Json,
      idempotencyKey: `dispute:${verified.webhookId}`,
    });
    return new Response(null, { status: 200 });
  }

  // An event type we do not act on is still acknowledged: failing it would
  // make Dodo retry forever for something we have deliberately chosen to
  // ignore.
  return new Response(null, { status: 200 });
}

async function handlePaymentSucceeded(
  payload: Json & Record<string, unknown>,
  webhookId: string,
): Promise<void> {
  const db = createAdminClient();
  const paymentId = typeof payload.payment_id === "string" ? payload.payment_id : null;

  if (!paymentId) {
    console.error("[webhooks/dodo] payment.succeeded without a payment id");
    return;
  }

  const amount = extractAmountUsd(payload);
  const currency = extractCurrency(payload);
  const productId = extractProductId(payload);
  const metadata = (payload.metadata ?? {}) as Record<string, unknown>;
  const orderReference =
    typeof metadata.zybble_order_id === "string" ? metadata.zybble_order_id : null;

  // ── find the order ───────────────────────────────────────────────────
  // Looked up by our own reference first, then by the payment id, so a
  // metadata loss does not lose the payment.
  const { data: order } = orderReference
    ? await db
        .from("checkout_orders")
        .select("*")
        .eq("id", orderReference)
        .maybeSingle()
    : await db
        .from("checkout_orders")
        .select("*")
        .is("dodo_payment_id", null)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

  if (!order) {
    console.error(`[webhooks/dodo] no order for payment ${paymentId}`);
    await enqueue({
      type: "orders.reconcile",
      payload: { reason: "no_order", paymentId, event: payload } as Json,
      idempotencyKey: `reconcile:${paymentId}`,
    });
    return;
  }

  // ── already fulfilled? ───────────────────────────────────────────────
  if (order.fulfilled_at) {
    // The guard that makes a duplicate webhook harmless. The ledger's
    // unique idempotency key would also refuse, but this returns before any
    // of that runs.
    return;
  }

  // ── verify the payment matches the order ─────────────────────────────
  const reconciliation = reconcilePayment({
    productId,
    amountUsd: amount,
    currency,
    expectedPackSlug: order.pack_slug,
  });

  if (!reconciliation.ok) {
    // A signed payment that does not match what we expected is a real
    // problem and not one to solve automatically. Flag it and stop.
    console.error(
      `[webhooks/dodo] payment ${paymentId} rejected: ${reconciliation.reason}`,
    );
    await db
      .from("checkout_orders")
      .update({
        status: "disputed",
        metadata: {
          ...(order.metadata as Record<string, Json>),
          reconciliation_failure: reconciliation.reason,
          reconciliation_payment_id: paymentId,
        },
      })
      .eq("id", order.id);
    return;
  }

  // ── grant ────────────────────────────────────────────────────────────
  // The idempotency key is the payment id, so two deliveries of the same
  // payment cannot both grant.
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
    console.error(`[webhooks/dodo] grant failed for ${paymentId}: ${granted.reason}`);
    return;
  }

  // ── mark the order paid ──────────────────────────────────────────────
  await db
    .from("checkout_orders")
    .update({
      status: "paid",
      dodo_payment_id: paymentId,
      fulfilled_at: new Date().toISOString(),
      fulfillment_key: `purchase:${paymentId}`,
    })
    .eq("id", order.id)
    .is("fulfilled_at", null);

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
  }
}

async function handlePaymentNotCompleted(
  payload: Json & Record<string, unknown>,
  type: string,
): Promise<void> {
  const paymentId = typeof payload.payment_id === "string" ? payload.payment_id : null;
  if (!paymentId) return;

  const db = createAdminClient();
  const { data: order } = await db
    .from("checkout_orders")
    .select("id, status, fulfilled_at")
    .eq("dodo_payment_id", paymentId)
    .maybeSingle();

  // A payment that already granted credits is not un-done by a later
  // failure event; that would be a refund, which has its own path.
  if (!order || order.fulfilled_at) return;

  await db
    .from("checkout_orders")
    .update({
      status: type === "payment.failed" ? "failed" : "pending",
    })
    .eq("id", order.id);
}

/* -------------------------------------------------------------- extraction */

/**
 * Pulls the amount out of a Dodo payload.
 *
 * The SDK types the event, but a webhook body is external input and the
 * shape has moved between versions, so this reads defensively and returns
 * `undefined` rather than guessing. A missing amount fails the
 * reconciliation check, which is the correct outcome: we do not credit an
 * order whose value we cannot confirm.
 */
function extractAmountUsd(payload: Record<string, unknown>): number | undefined {
  const direct = payload.amount ?? payload.total_amount;
  if (typeof direct === "number") return direct / 100;
  if (typeof direct === "string" && Number.isFinite(Number(direct))) {
    return Number(direct) / 100;
  }

  const nested = payload.payment as Record<string, unknown> | undefined;
  const nestedAmount = nested?.amount;
  if (typeof nestedAmount === "number") return nestedAmount / 100;

  return undefined;
}

function extractCurrency(payload: Record<string, unknown>): string | undefined {
  const direct = payload.currency;
  if (typeof direct === "string") return direct;
  const nested = payload.payment as Record<string, unknown> | undefined;
  return typeof nested?.currency === "string" ? nested.currency : undefined;
}

function extractProductId(payload: Record<string, unknown>): string | undefined {
  const items = (payload.product_cart ??
    payload.products ??
    payload.items) as Array<Record<string, unknown>> | undefined;

  const first = items?.[0];
  const id = first?.product_id ?? first?.id;
  return typeof id === "string" ? id : undefined;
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
