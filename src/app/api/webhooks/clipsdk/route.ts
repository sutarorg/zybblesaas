import { connection } from "next/server";
import { serverEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  eventIdempotencyKey,
  parseWebhookPayload,
  verifyClipsdkSignature,
} from "@/lib/clipsdk/webhook";
import { enqueue } from "@/lib/queue/tasks";
import type { ProviderJob } from "@/lib/clipsdk/client";

/**
 * ClipSDK webhook receiver.
 *
 * The contract, from https://clipsdk.com/docs/webhooks (verified 3 December
 * 2026): reply **2xx within 15 seconds** or the delivery counts as failed
 * and is retried at 0s, 10s, 1min 10s, 6min 10s and 36min 10s. Five
 * attempts total, then the provider stops and the job stays readable for
 * polling.
 *
 * So this handler does three things and nothing else:
 *
 *   verify → persist → enqueue
 *
 * and returns. It does **not** download the generated clips: pulling
 * megabytes of video inside a request with a 15-second budget is how a
 * webhook endpoint ends up failing every delivery. The copying is a task,
 * and the task queue retries it independently of the provider's patience.
 *
 * Order matters too: the event row is written before the task is enqueued,
 * so a crash between the two leaves a record of the delivery that can be
 * reconciled, rather than work that silently never started.
 */

export async function POST(request: Request) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  // The raw body, before any JSON parsing. The signature covers the exact
  // bytes — re-serialising would change key order and whitespace and break
  // every verification.
  const rawBody = await request.text();

  const signature = request.headers.get("clipsdk-signature");
  const verification = verifyClipsdkSignature(
    rawBody,
    signature,
    serverEnv().CLIPSDK_WEBHOOK_SECRET,
  );

  if (!verification.ok) {
    // A forged or replayed delivery. 400 tells the provider not to retry;
    // nothing about *why* is returned, because that would tell an attacker
    // how close they got.
    console.warn(`[webhooks/clipsdk] rejected: ${verification.reason}`);
    return new Response("Invalid signature", { status: 400 });
  }

  const payload = parseWebhookPayload(rawBody);
  if (!payload) {
    return new Response("Unrecognised payload", { status: 400 });
  }

  const job = payload.job as ProviderJob;
  const event = payload.event === "job.succeeded" ? "succeeded" : "failed";
  const providerEventId = eventIdempotencyKey(job.id, payload.event);
  const attempt = Number(request.headers.get("clipsdk-attempt") ?? "1");

  const db = createAdminClient();

  // Persist first. The unique index on (provider, provider_event_id) is what
  // makes a duplicate delivery harmless: the second insert is refused, and
  // we know the first one was already handled.
  const { error: insertError } = await db.from("webhook_events").insert({
    provider: "clipsdk",
    provider_event_id: providerEventId,
    event_type: payload.event,
    signature_status: "verified",
    processing_status: "received",
    attempt,
    payload: {
      status: job.status,
      stage: job.stage,
      finished_at: job.finished_at,
      usage: job.usage,
      pricing: job.pricing,
      error: job.error,
      clip_count: job.result?.clips?.length ?? 0,
    },
    related_record_type: "generation",
    related_record_id: job.id,
    received_at: new Date().toISOString(),
  });

  if (insertError) {
    // A duplicate key means another delivery of the same event got here
    // first. That is not a failure — it is exactly the case the key exists
    // for.
    const isDuplicate = String(insertError.message ?? "").includes("duplicate");
    if (isDuplicate) {
      await db
        .from("webhook_events")
        .update({ processing_status: "duplicate_ignored" })
        .eq("provider", "clipsdk")
        .eq("provider_event_id", providerEventId);

      // Acknowledge. The work is already done or in flight.
      return new Response(null, { status: 200 });
    }

    // Anything else and we genuinely have no record of this delivery.
    // Returning 500 makes the provider retry, which is what we want.
    console.error("[webhooks/clipsdk] could not persist the event:", insertError);
    return new Response("Could not record the event", { status: 500 });
  }

  // Now the work. Enqueued rather than done here.
  try {
    await enqueue({
      type: "generation.processed",
      payload: {
        jobId: job.id,
        event,
        providerEventId,
        job,
      },
      idempotencyKey: `webhook:${providerEventId}`,
      maxAttempts: 6,
    });
  } catch (error) {
    // The event is stored, so this is recoverable by the reconciliation
    // task. Acknowledge anyway rather than asking for a redelivery that
    // would arrive at the same dead end.
    console.error("[webhooks/clipsdk] could not enqueue:", error);
    await db
      .from("webhook_events")
      .update({ processing_status: "retrying", last_error: String(error) })
      .eq("provider", "clipsdk")
      .eq("provider_event_id", providerEventId);
    return new Response(null, { status: 200 });
  }

  await db
    .from("webhook_events")
    .update({ processing_status: "processed", processed_at: new Date().toISOString() })
    .eq("provider", "clipsdk")
    .eq("provider_event_id", providerEventId);

  return new Response(null, { status: 200 });
}

/** Only POST is meaningful. */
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
