import { connection } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { recordAudit } from "@/lib/admin/audit";
import { createAdminClient } from "@/lib/supabase/admin";


const schema = z.object({
  reason: z.string().trim().min(12).max(500),
});

/**
 * Re-reads the provider's own record and corrects our copy of cost and status to match it. Writes only to fields the provider is authoritative for.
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

    const db = createAdminClient();
    const { data: generation } = await db
      .from("generations")
      .select("id, provider_job_id, status")
      .eq("id", generationId)
      .maybeSingle();

    if (!generation) return fail(404, "not_found", "That job does not exist.");

    const { reconcileGeneration } = await import("@/lib/generation/orchestrator");

    await reconcileGeneration(generationId);
    return ok({ generationId, reconciled: true });
  } catch (error) {
    return toResponse(error, "api.admin.generations.reconcile");
  }
}
