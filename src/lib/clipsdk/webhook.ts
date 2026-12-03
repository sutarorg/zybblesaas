import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * ClipSDK webhook signature verification.
 *
 * Protocol as published at https://clipsdk.com/docs/webhooks, verified
 * 3 December 2026:
 *
 *   Clipsdk-Signature: t=1793006268,v1=<hex hmac>
 *   signed string    : "<t>.<raw request body>"
 *   key              : the whole signing secret, `whsec_` prefix included
 *   algorithm        : HMAC-SHA256, hex encoded
 *   tolerance        : 300 seconds either way
 *
 * Three things that are easy to get wrong and are not here:
 *
 *  1. **The raw body, byte for byte.** Parsing and re-serialising JSON
 *     produces different bytes — different key order, different whitespace —
 *     and the signature stops matching. The route handler must hand over the
 *     text it received before any JSON parsing.
 *  2. **The `whsec_` prefix stays.** Unlike Dodo's Standard Webhooks scheme,
 *     ClipSDK signs with the entire secret as issued. Stripping the prefix
 *     silently breaks every verification.
 *  3. **Constant-time comparison.** A `===` on a hex string leaks the
 *     expected value through timing.
 */

const TOLERANCE_SECONDS = 300;

export type SignatureCheck =
  | { ok: true; timestamp: number }
  | { ok: false; reason: "missing_header" | "malformed" | "stale" | "mismatch" };

export function verifyClipsdkSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): SignatureCheck {
  if (!header) return { ok: false, reason: "missing_header" };

  // "t=1793006268,v1=0ab4…" — split on commas, then on the first '='.
  let timestamp: number | null = null;
  const signatures: string[] = [];

  for (const part of header.split(",")) {
    const trimmed = part.trim();
    const separator = trimmed.indexOf("=");
    if (separator <= 0) continue;
    const key = trimmed.slice(0, separator);
    const value = trimmed.slice(separator + 1);
    if (key === "t") timestamp = Number(value);
    if (key === "v1") signatures.push(value);
  }

  if (timestamp === null || !Number.isFinite(timestamp)) {
    return { ok: false, reason: "malformed" };
  }
  if (signatures.length === 0) {
    return { ok: false, reason: "malformed" };
  }

  // Replay window. Each attempt carries a fresh timestamp, so a genuinely
  // late retry is still within tolerance — but a captured old delivery is
  // not, which is the point.
  const age = Math.abs(nowSeconds - timestamp);
  if (!Number.isFinite(age) || age > TOLERANCE_SECONDS) {
    return { ok: false, reason: "stale" };
  }

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.`)
    .update(rawBody)
    .digest();

  for (const signature of signatures) {
    const given = Buffer.from(signature, "hex");
    if (given.length !== expected.length) continue;
    if (timingSafeEqual(given, expected)) {
      return { ok: true, timestamp };
    }
  }

  return { ok: false, reason: "mismatch" };
}

export type ClipsdkWebhookPayload = {
  event: "job.succeeded" | "job.failed";
  job: unknown;
};

/**
 * Parses the payload after the signature has been verified.
 *
 * Kept separate from the verification so that nothing ever parses an
 * unverified body and then forgets which it did. A caller that has not
 * verified has no reason to call this.
 */
export function parseWebhookPayload(
  rawBody: string,
): ClipsdkWebhookPayload | null {
  try {
    const parsed = JSON.parse(rawBody) as Partial<ClipsdkWebhookPayload>;
    if (
      (parsed.event === "job.succeeded" || parsed.event === "job.failed") &&
      parsed.job &&
      typeof parsed.job === "object"
    ) {
      return parsed as ClipsdkWebhookPayload;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * The event's own idempotency key.
 *
 * ClipSDK sends `Idempotency-Key: <job id>:<outcome>`, identical on every
 * retry. We store it and skip a second delivery of the same event, which is
 * what makes "handle it but reply too late" safe.
 */
export function eventIdempotencyKey(
  jobId: string,
  event: "job.succeeded" | "job.failed",
): string {
  return `${jobId}:${event.replace("job.", "")}`;
}
