import { connection } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { reclaimStaleTasks, enqueue } from "@/lib/queue/tasks";
import { kickWorker } from "@/lib/queue/kick";

/**
 * Reconciliation sweep.
 *
 * Runs on a schedule and looks for the things that quietly stop working when
 * nobody is watching:
 *
 *  - **generations stuck in flight** — a job whose webhook never arrived.
 *    ClipSDK keeps jobs readable after the webhook gives up, so a poll
 *    recovers them.
 *  - **uploads that never completed** — an abandoned record, cleaned up so
 *    it does not sit in storage for ever.
 *  - **tasks a dead worker left locked** — reclaimed before they strand.
 *  - **orders with no checkout session** — a provider call that failed after
 *    the order row was written.
 *
 * Nothing here grants credits or changes money. It only arranges for the
 * work that would have done so to run again.
 */

function authorised(request: Request): boolean {
  const header = request.headers.get("authorization");
  const provided = header?.startsWith("Bearer ")
    ? header.slice("Bearer ".length).trim()
    : (request.headers.get("x-cron-secret") ?? "").trim();

  const secret = serverEnv().CRON_SECRET;
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(request: Request) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {

    if (!authorised(request)) {
      return fail(401, "unauthorised", "That request was not authorised.");
    }

    const db = createAdminClient();
    const summary = {
      reclaimedTasks: 0,
      staleGenerations: 0,
      abandonedUploads: 0,
      orphanedOrders: 0,
    };

    // ── tasks stranded by a dead worker ────────────────────────────────
    summary.reclaimedTasks = await reclaimStaleTasks();

    // ── generations that never reached a terminal state ────────────────
    // A job the provider accepted more than 30 minutes ago and that is still
    // waiting on it is either slow or missed its webhook. Either way a poll
    // is the answer.
    //
    // Only jobs the provider has are polled: a job that was never sent has
    // nothing to poll, and its own submit task is what sends it. "copying"
    // is left out too — the provider is done with those, and the files are
    // being copied by tasks that are already queued.
    const cutoff = new Date(Date.now() - 30 * 60_000).toISOString();
    const { data: stale } = await db
      .from("generations")
      .select("id, idempotency_key")
      .in("status", ["queued", "processing"])
      .lt("submitted_at", cutoff)
      .not("provider_job_id", "is", null)
      .limit(50);

    // One sweep task per job per hour. A fixed key would queue exactly one
    // poll for the life of the job, and a job whose first poll failed three
    // times would never be looked at again.
    const hour = new Date().toISOString().slice(0, 13);
    for (const generation of stale ?? []) {
      await enqueue({
        type: "generation.reconcile",
        payload: { generationId: generation.id },
        idempotencyKey: `${generation.idempotency_key}:reconcile-sweep:${hour}`,
        maxAttempts: 3,
      });
      summary.staleGenerations += 1;
    }

    // ── uploads that never completed ──────────────────────────────────
    const abandonedCutoff = new Date(Date.now() - 24 * 60 * 60_000).toISOString();
    const { data: abandoned } = await db
      .from("source_videos")
      .select("id")
      .eq("upload_status", "pending")
      .lt("created_at", abandonedCutoff)
      .limit(50);

    for (const source of abandoned ?? []) {
      await enqueue({
        type: "uploads.cleanup",
        payload: { sourceVideoId: source.id },
        idempotencyKey: `cleanup:${source.id}`,
      });
      summary.abandonedUploads += 1;
    }

    // ── orders with no session ────────────────────────────────────────
    const { data: orphans } = await db
      .from("checkout_orders")
      .select("id")
      .eq("status", "pending")
      .is("dodo_checkout_session_id", null)
      .lt("created_at", abandonedCutoff)
      .limit(25);

    for (const order of orphans ?? []) {
      await enqueue({
        type: "orders.reconcile",
        payload: { orderId: order.id, reason: "no_session" },
        idempotencyKey: `order-reconcile:${order.id}`,
      });
      summary.orphanedOrders += 1;
    }

    // Anything the sweep queued runs now, after this response, instead of
    // waiting for the next scheduled visit.
    kickWorker("internal.reconcile");

    return ok({
      ranAt: new Date().toISOString(),
      ...summary,
    });
  } catch (error) {
    return toResponse(error, "api/internal/reconcile");
  }
}

/**
 * Vercel Cron invokes a scheduled path with `GET`, carrying
 * `Authorization: Bearer $CRON_SECRET`. Answering 405 meant a cron job
 * configured exactly as the deployment guide describes would fail every
 * time, so `GET` runs the same handler — under the same secret, compared in
 * constant time, before anything else happens.
 */
export const GET = POST;
