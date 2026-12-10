import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { logServerError } from "@/lib/api/log";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordAudit } from "@/lib/admin/audit";
import { kickWorker } from "@/lib/queue/kick";


const schema = z.object({
  reason: z.string().trim().min(12).max(500),
});

/**
 * Submits an identical new job. The original is left untouched — a retry creates a job, it does not modify one.
 *
 * The job is read before anything is recorded. An audit entry says an action
 * was attempted, and a job that does not exist, or one that cannot be
 * retried, is not an attempt.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ generationId: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requirePermission("generations:retry");
    const { generationId } = await params;
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const db = createAdminClient();
    const { data: generation, error: lookupError } = await db
      .from("generations")
      .select("id, provider_job_id, status")
      .eq("id", generationId)
      .maybeSingle();

    // A read that failed is not a record that is missing: reporting it as
    // "does not exist" would tell the administrator something untrue, and
    // what follows is a write.
    if (lookupError) {
      logServerError("api.admin.generations.retry", lookupError, {
        generationId,
        stage: "lookup",
      });
      return fail(503, "unavailable", "That job could not be loaded. Nothing was queued.");
    }
    if (!generation) return fail(404, "not_found", "That job does not exist.");
    // Retrying is for a job that failed. A job that is still running, or one
    // that already succeeded, would be sent to the provider a second time
    // and charged a second time for the same work.
    if (generation.status !== "failed") {
      return fail(
        409,
        "not_retryable",
        `Only a failed job can be retried; this one is ${generation.status}.`,
      );
    }

    const recorded = await recordAudit({
      actor,
      action: "retry_generation",
      resourceType: "generation",
      resourceId: generationId,
      reason: parsed.data.reason,
      request,
    });
    if (!recorded) {
      return fail(
        500,
        "audit_failed",
        "That was not done. An action without an audit entry is not permitted.",
      );
    }

    const { enqueue } = await import("@/lib/queue/tasks");

    try {
      // A new job, not a modification of the old one. The original keeps its
      // failure record so the two can be compared afterwards.
      await enqueue({
        type: "generation.submit",
        payload: { generationId },
        idempotencyKey: `admin-retry:${generationId}:${crypto.randomUUID()}`,
      });
    } catch (error) {
      // The entry above records an attempt. If the attempt failed, the log
      // has to say so, or it reads as a change that happened. The queue may
      // have accepted the row before the connection dropped, so the reply
      // does not promise that nothing was queued.
      logServerError("api.admin.generations.retry", error, {
        generationId,
        stage: "enqueue",
      });
      await recordAudit({
        actor,
        action: "retry_generation_failed",
        resourceType: "generation",
        resourceId: generationId,
        reason: `Failed: ${parsed.data.reason}`,
        request,
      });
      return fail(
        500,
        "internal_error",
        "The retry could not be queued. Check the job before trying again.",
      );
    }
    // Queued, so the scheduled worker is not what the operator waits for.
    kickWorker("admin.generations.retry");

    return ok({ generationId, queued: true });
  } catch (error) {
    return toResponse(error, "api.admin.generations.retry");
  }
}
