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
 * Deletes a stored asset.
 *
 * Destructive in the way that matters: it breaks a customer's download link
 * and there is no undo. There is deliberately no bulk variant, and the
 * request must carry a reason that will outlive the file.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ assetId: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    const actor = await requireAdmin();
    const { assetId } = await params;
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const db = createAdminClient();
    const { data: asset } = await db
      .from("clip_assets")
      .select("id, clip_id, kind, r2_object_key, copy_status")
      .eq("id", assetId)
      .maybeSingle();

    if (!asset) return fail(404, "not_found", "That asset does not exist.");

    const recorded = await recordAudit({
      actor,
      action: "delete_asset",
      resourceType: "clip_asset",
      resourceId: assetId,
      resourceLabel: `${asset.kind} of ${asset.clip_id}`,
      previousValue: asset.r2_object_key,
      newValue: "deleted",
      reason: parsed.data.reason,
      request,
    });
    if (!recorded) {
      return fail(500, "audit_failed", "The asset was not deleted.");
    }

    const { deletePrivateObject } = await import("@/lib/storage/r2");
    await deletePrivateObject(asset.r2_object_key);

    await db
      .from("clip_assets")
      .update({ copy_status: "failed" })
      .eq("id", assetId);

    return ok({ assetId, deleted: true });
  } catch (error) {
    return toResponse(error, "api.admin.assets.delete");
  }
}
