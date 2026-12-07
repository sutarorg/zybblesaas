import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { logServerError } from "@/lib/api/log";
import { recordAudit } from "@/lib/admin/audit";
import { createAdminClient } from "@/lib/supabase/admin";


const schema = z.object({
  reason: z.string().trim().min(12).max(500),
});

/**
 * Re-reads the provider's own record and corrects our copy of cost and status to match it. Writes only to fields the provider is authoritative for.
 *
 * The job is read before anything is recorded: an audit entry says an action
 * was attempted, and a job that does not exist is not an attempt.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ generationId: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requirePermission("generations:reconcile");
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
      logServerError("api.admin.generations.reconcile", lookupError, {
        generationId,
        stage: "lookup",
      });
      return fail(503, "unavailable", "That job could not be loaded. Nothing was changed.");
    }
    if (!generation) return fail(404, "not_found", "That job does not exist.");

    const recorded = await recordAudit({
      actor,
      action: "reconcile_generation",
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

    const { reconcileGeneration } = await import("@/lib/generation/orchestrator");

    try {
      await reconcileGeneration(generationId);
    } catch (error) {
      // The entry above records an attempt. If the attempt failed, the log
      // has to say so, or it reads as a change that happened. The
      // reconciliation may have written part of its result before failing,
      // so the reply does not promise that nothing changed.
      logServerError("api.admin.generations.reconcile", error, {
        generationId,
        stage: "reconcile",
      });
      await recordAudit({
        actor,
        action: "reconcile_generation_failed",
        resourceType: "generation",
        resourceId: generationId,
        reason: `Failed: ${parsed.data.reason}`,
        request,
      });
      return fail(
        500,
        "internal_error",
        "The job could not be reconciled. Its record may be incomplete; try again.",
      );
    }
    return ok({ generationId, reconciled: true });
  } catch (error) {
    return toResponse(error, "api.admin.generations.reconcile");
  }
}
