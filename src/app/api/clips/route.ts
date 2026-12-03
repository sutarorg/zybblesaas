import { connection } from "next/server";
import { requireUser } from "@/lib/authz";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The customer's clips.
 *
 * URLs are deliberately not in this response: a permanent link to private
 * media is a permanent leak. Each clip is listed with its metadata and its
 * copy status, and the download endpoint issues a short-lived signed URL
 * after checking ownership again.
 */
export async function GET() {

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
    const db = createAdminClient();

    const { data, error } = await db
      .from("clips")
      .select(
        "id, generation_id, project_id, rank, score, score_reason, title, post_caption, transcript, start_seconds, end_seconds, duration_seconds, aspect, created_at",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) return fail(500, "internal_error", "The clips could not be loaded.");

    return ok({ clips: data ?? [] });
  } catch (error) {
    return toResponse(error, "api/clips");
  }
}
