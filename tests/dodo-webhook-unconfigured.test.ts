import { describe, expect, it } from "vitest";

/**
 * A Dodo delivery that arrives at a deployment with no signing key.
 *
 * The key is read when the provider client is built, which is the first
 * time anything asks for it, so this file removes it before the module
 * under test is imported. Vitest gives each file its own module registry,
 * so nothing here can be affected by — or affect — the tests that do have a
 * key.
 *
 * The distinction matters. Reported as a bad signature, a missing key looks
 * like fraud: the delivery is answered 401, and a provider that counts
 * consecutive rejections can switch the endpoint off. Reported as what it
 * is, the delivery is answered 503, retried, and the log names the variable.
 */

delete process.env.DODO_PAYMENTS_WEBHOOK_KEY;

const { verifyWebhook } = await import("@/lib/payments/dodo");

const BODY = JSON.stringify({ type: "payment.succeeded", data: {} });

const HEADERS = {
  "webhook-id": "msg_1",
  "webhook-timestamp": String(Math.floor(Date.now() / 1000)),
  "webhook-signature": "v1,bm90LWEtc2lnbmF0dXJl",
};

describe("a delivery with no signing key configured", () => {
  it("is a configuration failure, not a rejected signature", () => {
    expect(() => verifyWebhook(BODY, HEADERS)).toThrow(
      "[env] Missing required environment variable DODO_PAYMENTS_WEBHOOK_KEY",
    );
  });

  it("is still answered as malformed when its headers are", () => {
    // The cheap check comes first, and nothing about the configuration
    // changes what a missing header means: such a delivery could never be
    // verified, whatever the key. Reading the key first would only tell a
    // caller which variables this deployment has.
    expect(verifyWebhook(BODY, { ...HEADERS, "webhook-id": "" })).toEqual({
      ok: false,
      reason: "malformed",
    });
  });
});
