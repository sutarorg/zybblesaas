import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordAudit } from "@/lib/admin/audit";
import { logServerError } from "@/lib/api/log";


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
    const actor = await requirePermission("assets:delete");
    const { assetId } = await params;
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const db = createAdminClient();
    const { data: asset, error: lookupError } = await db
      .from("clip_assets")
      .select("id, clip_id, kind, r2_object_key, copy_status")
      .eq("id", assetId)
      .maybeSingle();

    // A read that failed is not a record that is missing: reporting it as
    // "does not exist" would tell the administrator something untrue, and
    // what follows is a write.
    if (lookupError) {
      logServerError("api.admin.assets.delete", lookupError, {
        stage: "asset.lookup",
      });
      return fail(503, "unavailable", "That asset could not be loaded. Nothing was deleted.");
    }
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
    try {
      await deletePrivateObject(asset.r2_object_key);
    } catch (error) {
      // The row still describes a file that exists. Marking it failed, or
      // reporting success, would hide a file that is still in the bucket
      // from the next administrator who looks.
      logServerError("api.admin.assets.delete", error, {
        generationId: asset.clip_id,
        stage: "r2.delete",
      });
      return fail(
        502,
        "storage_unavailable",
        "The file could not be deleted from storage. Nothing was changed.",
      );
    }

    const { error } = await db
      .from("clip_assets")
      .update({ copy_status: "failed" })
      .eq("id", assetId);
    if (error) {
      return fail(
        500,
        "internal_error",
        "The file was deleted but its record could not be updated.",
      );
    }

    return ok({ assetId, deleted: true });
  } catch (error) {
    return toResponse(error, "api.admin.assets.delete");
  }
}
