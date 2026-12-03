import { connection } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { reclaimStaleTasks, enqueue } from "@/lib/queue/tasks";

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
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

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
    // Anything submitted more than 30 minutes ago and still in flight is
    // either slow or missed its webhook. Either way a poll is the answer.
    const cutoff = new Date(Date.now() - 30 * 60_000).toISOString();
    const { data: stale } = await db
      .from("generations")
      .select("id, idempotency_key")
      .in("status", ["queued", "processing", "copying"])
      .lt("submitted_at", cutoff)
      .is("provider_job_id", null)
      .limit(50);

    for (const generation of stale ?? []) {
      await enqueue({
        type: "generation.reconcile",
        payload: { generationId: generation.id },
        idempotencyKey: `${generation.idempotency_key}:reconcile-sweep`,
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

    return ok({
      ranAt: new Date().toISOString(),
      ...summary,
    });
  } catch (error) {
    return toResponse(error, "api/internal/reconcile");
  }
}

export async function GET() {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  return fail(405, "method_not_allowed", "Use POST.", {
    headers: { Allow: "POST" },
  });
}
