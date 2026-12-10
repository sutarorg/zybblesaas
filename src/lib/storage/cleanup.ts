import { createAdminClient } from "@/lib/supabase/admin";
import { deletePrivateObject } from "@/lib/storage/r2";

/**
 * Releases an upload that was never completed.
 *
 * A source row is created before a single byte is sent, so a browser that
 * closes mid-upload leaves a `pending` row and, sometimes, an object nobody
 * will ever use. The reconciliation sweep finds those after a day and queues
 * this.
 *
 * The order is deliberate: the row is closed **first**, and only a row this
 * call closed has its object deleted. An upload that completed between the
 * sweep's query and this task is a customer's file, and deleting it would be
 * the worst thing this module could do.
 *
 * Safe to run twice. A row that is already `abandoned` has its object
 * deleted again, which is a no-op, and nothing else changes.
 */
export async function cleanupAbandonedUpload(sourceVideoId: string): Promise<void> {
  const db = createAdminClient();

  const { data: source, error } = await db
    .from("source_videos")
    .select("id, upload_status, r2_object_key")
    .eq("id", sourceVideoId)
    .maybeSingle();

  if (error) throw new Error("The upload record could not be read.");
  // Already gone, or finished: a complete upload is the customer's, and a
  // failed one was closed by the upload itself.
  if (!source) return;
  const open =
    source.upload_status === "pending" || source.upload_status === "uploading";
  if (!open && source.upload_status !== "abandoned") return;

  if (open) {
    const { data: closed, error: closeError } = await db
      .from("source_videos")
      .update({ upload_status: "abandoned" })
      .eq("id", source.id)
      .in("upload_status", ["pending", "uploading"])
      .select("id")
      .maybeSingle();

    if (closeError) throw new Error("The upload record could not be closed.");
    // Nothing was closed, so the upload completed in the meantime. The
    // object belongs to the customer and is left alone.
    if (!closed) return;
  }

  // The column is `not null`, but the generated types allow null, so a
  // missing key is treated as "there is nothing to delete" rather than
  // passed on.
  if (!source.r2_object_key) return;

  // DeleteObject is idempotent: a key that was never written is not an
  // error, so a retried task does not fail on an object that is not there.
  await deletePrivateObject(source.r2_object_key);
}
