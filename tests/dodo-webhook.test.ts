import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { reconcilePayment, verifyWebhook } from "@/lib/payments/dodo";
import {
  centsToUsd,
  isUniqueViolation,
  readEnvelope,
  readPaymentFacts,
} from "@/lib/payments/dodo-webhook";

/**
 * The Dodo Payments webhook.
 *
 * The receiver grants credits, so the two things tested here are the
 * signature — which decides whether a body is from Dodo at all — and the
 * reading of the envelope, which decides whether a genuine payment is
 * matched to the right order for the right amount.
 *
 * The signatures below are produced by hand from the Standard Webhooks
 * specification rather than with the same library the receiver uses, so a
 * change in how the receiver verifies cannot make these tests pass by
 * agreeing with itself.
 */

/** 32 bytes, base64 — the shape Standard Webhooks expects after `whsec_`. */
const KEY = Buffer.from("0123456789abcdef0123456789abcdef");
const SECRET = `whsec_${KEY.toString("base64")}`;

// The client is built once, on first use, and keeps the signing key it was
// given then, so this has to be in place before the first call.
process.env.DODO_PAYMENTS_WEBHOOK_KEY = SECRET;

const NOW = Math.floor(Date.now() / 1000);

function sign(body: string, id: string, timestamp: number, key = KEY): string {
  const mac = createHmac("sha256", key)
    .update(`${id}.${timestamp}.`)
    .update(body)
    .digest("base64");
  return `v1,${mac}`;
}

function headersFor(
  body: string,
  { id = "msg_1", timestamp = NOW, key = KEY } = {},
) {
  return {
    "webhook-id": id,
    "webhook-timestamp": String(timestamp),
    "webhook-signature": sign(body, id, timestamp, key),
  };
}

const PAYMENT = {
  payload_type: "Payment",
  payment_id: "pay_123",
  checkout_session_id: "cks_abc",
  status: "succeeded",
  total_amount: 900,
  currency: "USD",
  product_cart: [{ product_id: "pdt_starter_test", quantity: 1 }],
  metadata: {
    zybble_order_id: "3f1b2c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
    zybble_user_id: "11111111-1111-4111-8111-111111111111",
    zybble_pack: "starter",
  },
  customer: { email: "someone@example.com", name: "Someone" },
  billing: { city: "Pune", country: "IN" },
};

const ENVELOPE = {
  business_id: "bus_1",
  type: "payment.succeeded",
  timestamp: "2026-12-05T06:00:00Z",
  data: PAYMENT,
};

describe("Dodo webhook verification", () => {
  // Every rejection below is expected, and each one is logged. The log is
  // the receiver working; it is not what these tests are reading.
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("accepts a correctly signed delivery", () => {
    const body = JSON.stringify(ENVELOPE);
    const result = verifyWebhook(body, headersFor(body));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.webhookId).toBe("msg_1");
      expect(result.event.type).toBe("payment.succeeded");
    }
  });

  it("rejects a body that was changed after signing", () => {
    const body = JSON.stringify(ENVELOPE);
    const tampered = body.replace('"total_amount":900', '"total_amount":100');
    const result = verifyWebhook(tampered, headersFor(body));
    expect(result).toEqual({ ok: false, reason: "invalid_signature" });
  });

  it("rejects a signature made with another secret", () => {
    const body = JSON.stringify(ENVELOPE);
    const other = Buffer.from("ffffffffffffffffffffffffffffffff");
    const result = verifyWebhook(body, headersFor(body, { key: other }));
    expect(result.ok).toBe(false);
  });

  it("rejects a replayed delivery outside the five-minute window", () => {
    const body = JSON.stringify(ENVELOPE);
    const result = verifyWebhook(
      body,
      headersFor(body, { timestamp: NOW - 301 }),
    );
    expect(result.ok).toBe(false);
  });

  it("requires all three headers", () => {
    const body = JSON.stringify(ENVELOPE);
    const headers = headersFor(body);
    expect(
      verifyWebhook(body, { ...headers, "webhook-signature": "" }),
    ).toEqual({ ok: false, reason: "malformed" });
    expect(verifyWebhook(body, { ...headers, "webhook-id": "" })).toEqual({
      ok: false,
      reason: "malformed",
    });
    expect(verifyWebhook(body, { ...headers, "webhook-timestamp": "" })).toEqual(
      { ok: false, reason: "malformed" },
    );
  });

  it("does not accept a signature header that is not v1", () => {
    const body = JSON.stringify(ENVELOPE);
    const headers = headersFor(body);
    const result = verifyWebhook(body, {
      ...headers,
      "webhook-signature": headers["webhook-signature"].replace("v1,", "v2,"),
    });
    expect(result.ok).toBe(false);
  });
});

describe("the webhook envelope", () => {
  it("reads the documented shape", () => {
    const envelope = readEnvelope(ENVELOPE);
    expect(envelope?.type).toBe("payment.succeeded");
    expect(envelope?.businessId).toBe("bus_1");
    expect(envelope?.data).toBe(PAYMENT);
  });

  it("refuses a body with no type", () => {
    expect(readEnvelope({ business_id: "bus_1", data: PAYMENT })).toBeNull();
  });

  it("refuses a body with no data object", () => {
    expect(readEnvelope({ type: "payment.succeeded" })).toBeNull();
    expect(
      readEnvelope({ type: "payment.succeeded", data: "pay_123" }),
    ).toBeNull();
    expect(readEnvelope({ type: "payment.succeeded", data: [] })).toBeNull();
  });

  it("refuses anything that is not an object", () => {
    expect(readEnvelope("payment.succeeded")).toBeNull();
    expect(readEnvelope(null)).toBeNull();
  });
});

describe("the payment facts", () => {
  it("reads the payment from inside data", () => {
    const facts = readPaymentFacts(ENVELOPE.data);
    expect(facts.paymentId).toBe("pay_123");
    expect(facts.sessionId).toBe("cks_abc");
    expect(facts.orderId).toBe("3f1b2c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d");
    expect(facts.userId).toBe("11111111-1111-4111-8111-111111111111");
    expect(facts.productId).toBe("pdt_starter_test");
    expect(facts.amountUsd).toBe(9);
    expect(facts.currency).toBe("USD");
    expect(facts.status).toBe("succeeded");
  });

  it("finds nothing when the fields are at the top level instead", () => {
    // The shape the receiver used to assume. Reading it must yield nothing
    // rather than half a payment.
    const facts = readPaymentFacts(ENVELOPE);
    expect(facts.paymentId).toBeNull();
    expect(facts.productId).toBeUndefined();
    expect(facts.amountUsd).toBeUndefined();
    expect(facts.orderId).toBeNull();
  });

  it("ignores an order reference that is not a UUID", () => {
    const facts = readPaymentFacts({
      ...PAYMENT,
      metadata: { zybble_order_id: "'; drop table checkout_orders; --" },
    });
    expect(facts.orderId).toBeNull();
  });

  it("still matches by session when the metadata did not arrive", () => {
    const facts = readPaymentFacts({ ...PAYMENT, metadata: {} });
    expect(facts.orderId).toBeNull();
    expect(facts.sessionId).toBe("cks_abc");
  });

  it("treats a missing amount as unknown, never as zero", () => {
    expect(readPaymentFacts({ ...PAYMENT, total_amount: undefined }).amountUsd)
      .toBeUndefined();
    expect(readPaymentFacts({ ...PAYMENT, total_amount: null }).amountUsd)
      .toBeUndefined();
    expect(readPaymentFacts({ ...PAYMENT, total_amount: "nine" }).amountUsd)
      .toBeUndefined();
    expect(readPaymentFacts({ ...PAYMENT, total_amount: -900 }).amountUsd)
      .toBeUndefined();
  });

  it("converts the smallest currency unit to dollars", () => {
    expect(centsToUsd(900)).toBe(9);
    expect(centsToUsd(0)).toBe(0);
    expect(centsToUsd("1900")).toBe(19);
    expect(centsToUsd(Number.NaN)).toBeUndefined();
    expect(centsToUsd("")).toBeUndefined();
    expect(centsToUsd(Infinity)).toBeUndefined();
  });
});

describe("duplicate detection", () => {
  it("recognises a unique-index violation by its SQLSTATE", () => {
    expect(
      isUniqueViolation({
        code: "23505",
        message:
          'duplicate key value violates unique constraint "webhook_events_provider_event_unique"',
      }),
    ).toBe(true);
  });

  it("does not treat any other failure as a duplicate", () => {
    // The old check matched on the word "duplicate" in the message, so a
    // connection error that happened to contain it was acknowledged as
    // already handled and never retried.
    expect(
      isUniqueViolation({ code: "08006", message: "duplicate connection" }),
    ).toBe(false);
    expect(isUniqueViolation({ message: "duplicate" })).toBe(false);
    expect(isUniqueViolation(null)).toBe(false);
  });
});

describe("reconciling a payment against the catalogue", () => {
  const order = {
    productId: "pdt_starter_test",
    amountUsd: 9,
    currency: "USD",
    expectedPackSlug: "starter",
  };

  it("accepts a payment that matches the pack", () => {
    const result = reconcilePayment(order);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.pack.credits).toBe(100);
  });

  it("refuses a payment for a product the catalogue does not know", () => {
    expect(reconcilePayment({ ...order, productId: "pdt_other" }).ok).toBe(false);
  });

  it("refuses a payment with no product at all", () => {
    expect(reconcilePayment({ ...order, productId: undefined }).ok).toBe(false);
  });

  it("refuses an amount that is not the pack's price", () => {
    expect(reconcilePayment({ ...order, amountUsd: 1 }).ok).toBe(false);
    expect(reconcilePayment({ ...order, amountUsd: undefined }).ok).toBe(false);
  });

  it("refuses a payment in another currency", () => {
    expect(reconcilePayment({ ...order, currency: "INR" }).ok).toBe(false);
    expect(reconcilePayment({ ...order, currency: undefined }).ok).toBe(false);
  });

  it("refuses a payment for a different pack than the order", () => {
    expect(
      reconcilePayment({
        ...order,
        productId: "pdt_creator_test",
        amountUsd: 19,
        expectedPackSlug: "starter",
      }).ok,
    ).toBe(false);
  });
});
