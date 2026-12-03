import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  eventIdempotencyKey,
  parseWebhookPayload,
  verifyClipsdkSignature,
} from "@/lib/clipsdk/webhook";

/**
 * Webhook signature verification.
 *
 * A forged webhook is the way into this system: `job.succeeded` carries the
 * usage that settles a customer's credits, so anything that gets past this
 * check can move money. Every case below is one an attacker would try.
 */

const SECRET = "whsec_0123456789abcdefghijklmnopqrstuvwxyz";
const BODY = JSON.stringify({
  event: "job.succeeded",
  job: { id: "job_abc", status: "succeeded" },
});

function sign(secret: string, body: string, timestamp: number): string {
  const mac = createHmac("sha256", secret)
    .update(`${timestamp}.`)
    .update(body)
    .digest("hex");
  return `t=${timestamp},v1=${mac}`;
}

const NOW = 1_800_000_000;

describe("ClipSDK webhook verification", () => {
  it("accepts a correctly signed delivery", () => {
    const header = sign(SECRET, BODY, NOW);
    expect(verifyClipsdkSignature(BODY, header, SECRET, NOW)).toEqual({
      ok: true,
      timestamp: NOW,
    });
  });

  it("rejects a signature made with the wrong secret", () => {
    const header = sign("whsec_wrong", BODY, NOW);
    const result = verifyClipsdkSignature(BODY, header, SECRET, NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("mismatch");
  });

  it("rejects a tampered body", () => {
    const header = sign(SECRET, BODY, NOW);
    const tampered = BODY.replace('"status":"succeeded"', '"status":"failed"');
    const result = verifyClipsdkSignature(tampered, header, SECRET, NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("mismatch");
  });

  it("requires the secret's whsec_ prefix — stripping it breaks verification", () => {
    // Unlike Dodo's Standard Webhooks scheme, ClipSDK signs with the whole
    // secret as issued. Stripping the prefix is the easy mistake.
    const header = sign(SECRET, BODY, NOW);
    const stripped = SECRET.replace(/^whsec_/, "");
    const result = verifyClipsdkSignature(BODY, header, stripped, NOW);
    expect(result.ok).toBe(false);
  });

  it("rejects a replayed delivery outside the tolerance window", () => {
    const header = sign(SECRET, BODY, NOW - 301);
    const result = verifyClipsdkSignature(BODY, header, SECRET, NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("stale");
  });

  it("accepts a delivery just inside the tolerance window", () => {
    const header = sign(SECRET, BODY, NOW - 299);
    expect(verifyClipsdkSignature(BODY, header, SECRET, NOW).ok).toBe(true);
  });

  it("rejects a missing header", () => {
    expect(verifyClipsdkSignature(BODY, null, SECRET, NOW)).toEqual({
      ok: false,
      reason: "missing_header",
    });
  });

  it("rejects a malformed header", () => {
    expect(verifyClipsdkSignature(BODY, "garbage", SECRET, NOW).ok).toBe(false);
    expect(verifyClipsdkSignature(BODY, `v1=${"a".repeat(64)}`, SECRET, NOW).ok).toBe(
      false,
    );
  });

  it("accepts when any one of several v1 signatures matches", () => {
    const good = sign(SECRET, BODY, NOW);
    const v1 = good.split(",")[1];
    const header = `t=${NOW},v1=${"0".repeat(64)},${v1}`;
    expect(verifyClipsdkSignature(BODY, header, SECRET, NOW).ok).toBe(true);
  });
});

describe("webhook payload", () => {
  it("parses a recognised event", () => {
    const parsed = parseWebhookPayload(BODY);
    expect(parsed?.event).toBe("job.succeeded");
  });

  it("refuses a payload without a job", () => {
    expect(parseWebhookPayload(JSON.stringify({ event: "job.succeeded" }))).toBeNull();
  });

  it("refuses an unknown event type", () => {
    expect(
      parseWebhookPayload(JSON.stringify({ event: "job.updated", job: {} })),
    ).toBeNull();
  });

  it("refuses malformed JSON", () => {
    expect(parseWebhookPayload("{not json")).toBeNull();
  });
});

describe("idempotency keys", () => {
  it("is stable across retries of the same outcome", () => {
    // The provider sends the same key on every retry — that is what makes a
    // duplicate delivery harmless.
    expect(eventIdempotencyKey("job_abc", "job.succeeded")).toBe(
      eventIdempotencyKey("job_abc", "job.succeeded"),
    );
  });

  it("differs between outcomes of the same job", () => {
    expect(eventIdempotencyKey("job_abc", "job.succeeded")).not.toBe(
      eventIdempotencyKey("job_abc", "job.failed"),
    );
  });
});
