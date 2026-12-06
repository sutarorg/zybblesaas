import { connection } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/authz";
import {
  fail,
  failWithReference,
  ok,
  parseBody,
  toResponse,
} from "@/lib/api/respond";
import { logServerError, logServerWarning } from "@/lib/api/log";
import { classifyStoreError } from "@/lib/storage/errors";
import { createAdminClient } from "@/lib/supabase/admin";
import { objectExists, readObjectRange } from "@/lib/storage/r2";
import { probeVideo } from "@/lib/storage/probe";
import { PROVIDER_MAX_DURATION_HOURS } from "@/lib/clipsdk/billing";

/**
 * Confirms an upload finished, and measures what was uploaded.
 *
 * "The browser said it uploaded" is not evidence. This checks the object is
 * actually in R2 and that its size matches what was declared before the
 * record is marked complete — so a generation is never started against a
 * file that is not there.
 *
 * It then reads the file's real length, resolution, frame rate and codec
 * from the stored bytes. Those decide what the job will cost, so the
 * customer sees a figure measured from their file rather than one derived
 * from what their browser claimed. A container this cannot parse (WebM,
 * MKV) leaves the measurements null; the browser's own reading of the
 * length is kept in that case, because the estimate needs one, and the
 * final charge is always settled against what the provider confirms.
 */

const schema = z.object({
  sourceVideoId: z.string().uuid(),
  objectKey: z.string().min(1).max(512),
  /** What the browser read from the file. Used only when the probe cannot. */
  durationSeconds: z
    .number()
    .positive()
    .max(PROVIDER_MAX_DURATION_HOURS * 3600)
    .optional(),
});

export async function POST(request: Request) {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  try {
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

    if (loadError) {
      const failure = classifyStoreError(loadError, "source");
      const reference = logServerError(
        "api/uploads/complete",
        loadError,
        { userId: user.id, sourceVideoId, stage: "source_videos.select" },
      );
      return failWithReference(
        failure.status,
        failure.code,
        failure.message,
        reference,
      );
    }
    if (!source || source.user_id !== user.id) {
      // The same answer whether it does not exist or belongs to somebody
      // else: the existence of another customer's upload is not ours to
      // reveal.
      return fail(404, "not_found", "That upload does not exist.");
    }

    // A linked source has no key at all, so this endpoint — which exists to
    // confirm that bytes arrived — has nothing to confirm for one.
    if (!source.r2_object_key || source.r2_object_key !== objectKey) {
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

    if (stored.sizeBytes > (source.size_bytes ?? 0) * 1.02) {
      return fail(
        422,
        "size_mismatch",
        "The uploaded file is larger than the size declared before upload.",
      );
    }

    const measured = await measure(source.r2_object_key, stored.sizeBytes);
    const durationSeconds =
      measured.durationSeconds ?? parsed.data.durationSeconds ?? null;

    const { error: updateError } = await db
      .from("source_videos")
      .update({
        upload_status: "complete",
        size_bytes: stored.sizeBytes,
        ...(stored.contentType ? { mime_type: stored.contentType } : {}),
        ...(durationSeconds !== null ? { duration_seconds: durationSeconds } : {}),
        ...(measured.measured
          ? {
              probe_width: measured.width,
              probe_height: measured.height,
              probe_frame_rate: measured.frameRate,
              probe_bitrate_bps: measured.bitrate,
              probe_codec: measured.codec,
              probed_at: new Date().toISOString(),
            }
          : {}),
      })
      .eq("id", sourceVideoId)
      .eq("user_id", user.id);

    if (updateError) {
      const failure = classifyStoreError(updateError, "source");
      const reference = logServerError(
        "api/uploads/complete",
        updateError,
        { userId: user.id, sourceVideoId, stage: "source_videos.update" },
      );
      return failWithReference(
        failure.status,
        failure.code,
        failure.message,
        reference,
      );
    }

    return ok({
      sourceVideoId,
      uploadComplete: true,
      sizeBytes: stored.sizeBytes,
      contentType: stored.contentType,
      source: {
        durationSeconds,
        /** True when the figures below were read from the stored bytes. */
        measured: measured.measured,
        width: measured.width,
        height: measured.height,
        frameRate: measured.frameRate,
        bitrate: measured.bitrate,
        codec: measured.codec,
      },
    });
  } catch (error) {
    return toResponse(error, "api/uploads/complete");
  }
}

type Measurement = {
  measured: boolean;
  durationSeconds: number | null;
  width: number | null;
  height: number | null;
  frameRate: number | null;
  bitrate: number | null;
  codec: string | null;
};

/**
 * Reads the file's characteristics from its first and last 256 KB.
 *
 * A probe that fails is not an upload that failed: the file is in storage
 * either way. It is reported as unmeasured, which prices the job at the
 * conservative rate until the provider confirms what it processed.
 */
async function measure(
  objectKey: string,
  sizeBytes: number,
): Promise<Measurement> {
  try {
    const result = await probeVideo({
      totalBytes: sizeBytes,
      read: (start, end) => readObjectRange(objectKey, start, end),
    });
    return { measured: !result.incomplete, ...result };
  } catch (error) {
    logServerWarning("api/uploads/complete", error, {
      sourceVideoId: objectKey.split("/").pop()?.split(".")[0] ?? null,
      stage: "probe",
    });
    return {
      measured: false,
      durationSeconds: null,
      width: null,
      height: null,
      frameRate: null,
      bitrate: null,
      codec: null,
    };
  }
}
