import { connection } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordAudit } from "@/lib/admin/audit";


const schema = z.object({
  reason: z.string().trim().min(12).max(500),
});

/**
 * Submits an identical new job. The original is left untouched — a retry creates a job, it does not modify one.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ generationId: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requireAdmin();
    const { generationId } = await params;
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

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

    const db = createAdminClient();
    const { data: generation } = await db
      .from("generations")
      .select("id, provider_job_id, status")
      .eq("id", generationId)
      .maybeSingle();

    if (!generation) return fail(404, "not_found", "That job does not exist.");

    const { enqueue } = await import("@/lib/queue/tasks");

    // A new job, not a modification of the old one. The original keeps its
    // failure record so the two can be compared afterwards.
    await enqueue({
      type: "generation.submit",
      payload: { generationId },
      idempotencyKey: `admin-retry:${generationId}:${crypto.randomUUID()}`,
    });
    return ok({ generationId, queued: true });
  } catch (error) {
    return toResponse(error, "api.admin.generations.retry");
  }
}
