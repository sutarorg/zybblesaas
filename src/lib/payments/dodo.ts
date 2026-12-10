import DodoPayments from "dodopayments";
import { appBaseUrl, dodoEnv } from "@/lib/env";
import { logServerError, logServerWarning } from "@/lib/api/log";
import {
  type CreditPack,
  findPack,
  packForProduct,
  productIdFor,
} from "./catalog";

/**
 * Dodo Payments.
 *
 * Uses the official SDK and its Checkout Sessions API, per
 * https://docs.dodopayments.com/developer-resources/integration-guide as at
 * 3 December 2026. The older direct-payment creation endpoints are not used
 * for a new integration.
 *
 * The single most important rule here: **credits are granted by the webhook,
 * never by the browser returning from checkout.** A redirect can be missed
 * if a customer closes the tab, and it can be forged by anyone who can open
 * a URL. The webhook is signed and retried until acknowledged, so it is the
 * only trustworthy signal that money moved.
 */

let cached: DodoPayments | null = null;

export function dodo(): DodoPayments {
  if (cached) return cached;
  const env = dodoEnv();
  cached = new DodoPayments({
    bearerToken: env.DODO_PAYMENTS_API_KEY,
    // A test-mode key only works against test_mode. The two are switched
    // together or neither works.
    environment: env.DODO_PAYMENTS_ENVIRONMENT,
    // `webhooks.unwrap` verifies with the client's own key, and refuses to
    // verify at all when it has none. The SDK would fall back to reading
    // `DODO_PAYMENTS_WEBHOOK_KEY` from the environment itself; passing the
    // value `dodoEnv()` validated means the secret that was checked is
    // the secret that verifies, whatever the SDK's default is.
    webhookKey: env.DODO_PAYMENTS_WEBHOOK_KEY,
  });
  return cached;
}

export class CheckoutError extends Error {
  constructor(
    message: string,
    readonly kind: "unknown_pack" | "provider" | "not_configured",
  ) {
    super(message);
    this.name = "CheckoutError";
  }
}

export type CreatedCheckout = {
  /** Our own order row. */
  orderId: string;
  /** Dodo's session identifier, stored so the webhook can find the order. */
  sessionId: string;
  /** Where to send the customer. Single-use, expires in 24 hours. */
  checkoutUrl: string;
};

/**
 * Starts a checkout for one credit pack.
 *
 * The pack slug is the only thing accepted from the caller. Product id,
 * price and credit quantity all come from the catalogue, so a tampered
 * request can at most name a pack that exists.
 *
 * The order row is created *before* the provider call and marked pending. If
 * the provider call then fails, the order is left pending and abandoned
 * rather than absent — which means a support question about a missing order
 * can be answered, and the reconciliation task can find rows that never
 * received a session.
 */
export async function createCheckout(args: {
  orderId: string;
  packSlug: string;
  userId: string;
  email: string;
  name: string | null;
  successUrl: string;
}): Promise<{ pack: CreditPack; sessionId: string; checkoutUrl: string }> {
  const pack = findPack(args.packSlug);
  if (!pack) {
    throw new CheckoutError("That credit pack does not exist.", "unknown_pack");
  }

  const productId = productIdFor(pack);
  if (!productId) {
    throw new CheckoutError(
      "Payments are not configured yet.",
      "not_configured",
    );
  }

  try {
    const session = await dodo().checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: {
        email: args.email,
        ...(args.name ? { name: args.name } : {}),
      },
      return_url: args.successUrl || appBaseUrl(),
      // Our own reference travels with the payment, so the webhook can find
      // the order without trusting anything in the redirect.
      metadata: {
        zybble_order_id: args.orderId,
        zybble_user_id: args.userId,
        zybble_pack: pack.slug,
      },
    });

    // A session created with a saved payment method returns no checkout URL.
    // We never do that — every purchase is a fresh hosted checkout — but the
    // SDK types it as nullable, and a session we cannot redirect to is a
    // failed checkout rather than a broken link.
    if (!session.checkout_url) {
      throw new CheckoutError(
        "The payment provider did not return a checkout link. Nothing was charged.",
        "provider",
      );
    }

    return {
      pack,
      sessionId: session.session_id,
      checkoutUrl: session.checkout_url,
    };
  } catch (error) {
    // Provider messages can name internal state. Log it, return a message
    // written for a customer.
    logServerError("lib/payments/dodo", error, { stage: "checkout" });
    throw new CheckoutError(
      "The payment provider did not accept that request. Nothing was charged.",
      "provider",
    );
  }
}

/* ------------------------------------------------------ webhook verification */

export type WebhookHeaders = {
  "webhook-id": string;
  "webhook-signature": string;
  "webhook-timestamp": string;
};

export type DodoEvent = {
  type:
    | "payment.succeeded"
    | "payment.failed"
    | "payment.processing"
    | "payment.cancelled"
    | "refund.succeeded"
    | "dispute.opened"
    | "dispute.closed"
    | (string & {});
  payment_id?: string;
  [key: string]: unknown;
};

export type VerifiedEvent =
  | { ok: true; event: DodoEvent; webhookId: string }
  | { ok: false; reason: "invalid_signature" | "malformed" };

/**
 * Verifies and parses a Dodo webhook.
 *
 * Dodo follows the **Standard Webhooks** specification: the signature covers
 * `{webhook-id}.{webhook-timestamp}.{raw body}`, signed with the endpoint
 * secret after removing its `whsec_` prefix and base64-decoding the rest.
 * All three headers are required — passing only the body does not verify.
 *
 * The SDK's `unwrap` does all of this, so the implementation is the SDK
 * rather than a hand-rolled copy that could drift from the spec.
 */
export function verifyWebhook(
  rawBody: string,
  headers: WebhookHeaders,
): VerifiedEvent {
  if (!headers["webhook-id"] || !headers["webhook-signature"] || !headers["webhook-timestamp"]) {
    return { ok: false, reason: "malformed" };
  }

  // Built before verification is attempted. A missing signing key is a
  // configuration failure; caught by the `try` below it would be reported
  // as a bad signature, which tells an operator the wrong thing and can
  // make the provider treat a working endpoint as hostile.
  const client = dodo();

  try {
    const unwrapped = client.webhooks.unwrap(rawBody, {
      headers: {
        "webhook-id": headers["webhook-id"],
        "webhook-signature": headers["webhook-signature"],
        "webhook-timestamp": headers["webhook-timestamp"],
      },
    });
    // The SDK's own union covers the event types it knows about. We treat
    // the body as an open shape so an event type added by the provider is
    // received and recorded rather than breaking verification.
    const event = unwrapped as unknown as DodoEvent;

    return { ok: true, event, webhookId: headers["webhook-id"] };
  } catch (error) {
    logServerWarning("lib/payments/dodo", error, { stage: "verify" });
    return { ok: false, reason: "invalid_signature" };
  }
}

/**
 * Checks a payment against the pack it claims to buy.
 *
 * A verified signature proves the event came from Dodo; it does not prove
 * the payment is for what we think it is. This compares the product id, the
 * amount and the currency against the catalogue entry before any credits
 * move. A mismatch is refused rather than reconciled, because it means
 * either the catalogue or the payment is wrong and a human needs to look.
 */
export function reconcilePayment(args: {
  productId: string | undefined;
  amountUsd: number | undefined;
  currency: string | undefined;
  expectedPackSlug: string | undefined;
}): { ok: true; pack: CreditPack } | { ok: false; reason: string } {
  const { productId, amountUsd, currency, expectedPackSlug } = args;

  if (!productId) {
    return { ok: false, reason: "The payment did not name a product." };
  }

  const pack = packForProduct(productId);
  if (!pack) {
    return {
      ok: false,
      reason: "The payment is for a product that is not in the catalogue.",
    };
  }

  if (expectedPackSlug && pack.slug !== expectedPackSlug) {
    return {
      ok: false,
      reason: "The payment does not match the pack on the order.",
    };
  }

  if (amountUsd === undefined || Math.abs(amountUsd - pack.priceUsd) > 0.005) {
    return {
      ok: false,
      reason: `The payment amount does not match the ${pack.name} pack.`,
    };
  }

  if ((currency ?? "").toUpperCase() !== "USD") {
    return { ok: false, reason: "The payment was not in USD." };
  }

  return { ok: true, pack };
}
