import { connection } from "next/server";
import { requireUser } from "@/lib/authz";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { presignDownload } from "@/lib/storage/r2";

/**
 * One clip, with fresh download links.
 *
 * The links are generated here and expire. Ownership is checked before any
 * is issued, so a guessed clip id gets a 404 rather than somebody else's
 * video — and the same answer either way, so the existence of another
 * customer's clip is not revealed.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {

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
    const { id } = await params;
    const db = createAdminClient();

    const { data: clip, error } = await db
      .from("clips")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) return fail(500, "internal_error", "That clip could not be loaded.");
    if (!clip || clip.user_id !== user.id) {
      return fail(404, "not_found", "That clip does not exist.");
    }

    const { data: assets } = await db
      .from("clip_assets")
      .select("kind, r2_object_key, copy_status, size_bytes, mime_type")
      .eq("clip_id", id);

    const wantsLinks = new URL(request.url).searchParams.get("links") === "1";

    const downloads: Record<string, string> = {};
    if (wantsLinks) {
      for (const asset of assets ?? []) {
        if (asset.copy_status !== "copied") continue;
        const extension =
          asset.kind === "video"
            ? "mp4"
            : asset.kind === "poster"
              ? "jpg"
              : asset.kind === "srt"
                ? "srt"
                : "vtt";
        downloads[asset.kind] = await presignDownload({
          objectKey: asset.r2_object_key,
          expiresInSeconds: 600,
          filename: `${(clip.title ?? "clip").replace(/[^\w\- ]+/g, "").slice(0, 60)}.${extension}`,
        });
      }
    }

    return ok({
      clip: {
        id: clip.id,
        generationId: clip.generation_id,
        title: clip.title,
        score: clip.score,
        scoreReason: clip.score_reason,
        postCaption: clip.post_caption,
        transcript: clip.transcript,
        startSeconds: clip.start_seconds,
        endSeconds: clip.end_seconds,
        durationSeconds: clip.duration_seconds,
        aspect: clip.aspect,
        createdAt: clip.created_at,
      },
      assets: (assets ?? []).map((asset) => ({
        kind: asset.kind,
        status: asset.copy_status,
        sizeBytes: asset.size_bytes,
        mimeType: asset.mime_type,
      })),
      ...(wantsLinks ? { downloads } : {}),
    });
  } catch (error) {
    return toResponse(error, "api/clips/detail");
  }
}
