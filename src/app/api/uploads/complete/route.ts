import { connection } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { objectExists } from "@/lib/storage/r2";

/**
 * Confirms an upload finished.
 *
 * "The browser said it uploaded" is not evidence. This checks the object is
 * actually in R2 and that its size matches what was declared before the
 * record is marked complete — so a generation is never started against a
 * file that is not there.
 */

const schema = z.object({
  sourceVideoId: z.string().uuid(),
  objectKey: z.string().min(1).max(512),
});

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

    const user = await requireUser();
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const { sourceVideoId, objectKey } = parsed.data;
    const db = createAdminClient();

    const { data: source, error: loadError } = await db
      .from("source_videos")
      .select("id, user_id, r2_object_key, size_bytes, upload_status")
      .eq("id", sourceVideoId)
      .maybeSingle();

    if (loadError) return fail(500, "internal_error", "The record could not be read.");
    if (!source || source.user_id !== user.id) {
      // The same answer whether it does not exist or belongs to somebody
      // else: the existence of another customer's upload is not ours to
      // reveal.
      return fail(404, "not_found", "That upload does not exist.");
    }

    if (source.r2_object_key !== objectKey) {
      return fail(
        400,
        "mismatched_key",
        "The upload key does not match the one issued for this file.",
      );
    }

    const stored = await objectExists(source.r2_object_key);
    if (!stored.exists) {
      return fail(
        409,
        "not_uploaded",
        "The file has not arrived in storage yet. Try again in a moment.",
      );
    }

    if (stored.sizeBytes === null || stored.sizeBytes === 0) {
      return fail(422, "empty_file", "That file is empty.");
    }

    if (stored.sizeBytes > source.size_bytes * 1.02) {
      return fail(
        422,
        "size_mismatch",
        "The uploaded file is larger than the size declared before upload.",
      );
    }

    const { error: updateError } = await db
      .from("source_videos")
      .update({
        upload_status: "complete",
        size_bytes: stored.sizeBytes,
        ...(stored.contentType ? { mime_type: stored.contentType } : {}),
      })
      .eq("id", sourceVideoId)
      .eq("user_id", user.id);

    if (updateError) {
      console.error("[uploads] could not mark complete:", updateError);
      return fail(500, "internal_error", "The upload could not be confirmed.");
    }

    return ok({
      sourceVideoId,
      uploadComplete: true,
      sizeBytes: stored.sizeBytes,
      contentType: stored.contentType,
    });
  } catch (error) {
    return toResponse(error, "api/uploads/complete");
  }
}
