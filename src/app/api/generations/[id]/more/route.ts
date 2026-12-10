import { connection } from "next/server";
import { z } from "zod";
import { requireActiveUser } from "@/lib/authz";
import { created, fail, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  generationParamsSchema,
  normaliseParams,
} from "@/lib/dashboard/clipsdk";
import { elevatedFromPricingReason, estimateJob } from "@/lib/clipsdk/billing";
import { followUpFor } from "@/lib/clipsdk/follow-up";
import { startGeneration } from "@/lib/generation/orchestrator";
import { kickWorker } from "@/lib/queue/kick";
import { readLiveSettings } from "@/lib/settings/live";

/**
 * Starts a follow-up job: more clips from the video of a finished job.
 *
 * The processing service keeps a job's video for seven days and will clip it
 * again, skipping the moments that job already clipped. So the video is not
 * uploaded or sent again, and the new clips are new moments rather than the
 * same ones a second time.
 *
 * The provider job id is read from the earlier generation. It is never
 * accepted from the request: a caller who could name any job id could have
 * another account's video clipped — and billed to us.
 *
 * Only the three numbers that describe the new clips are taken from the
 * request. Every other setting is the earlier job's, and the merged result
 * goes through the same schema the upload form uses, so a crafted request
 * cannot reach the provider with values the form would have refused.
 */

const schema = z.object({
  clips: z.number().int(),
  minSeconds: z.number().int(),
  maxSeconds: z.number().int(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {
    const user = await requireActiveUser();
    // The operator's switch, read on every request that would start a job,
    // so turning it off takes effect at once. Jobs already running are left
    // to finish and no credits are touched.
    if (!(await readLiveSettings()).processing) {
      return fail(
        503,
        "processing_paused",
        "New generations are paused while we deal with a processing issue. Nothing was charged. Please try again shortly.",
      );
    }
    const { id } = await params;
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const db = createAdminClient();
    const { data: original, error } = await db
      .from("generations")
      .select(
        "id, user_id, project_id, source_video_id, status, provider_job_id, params, source_duration_seconds, provider_metadata, pricing_reason, submitted_at, created_at",
      )
      .eq("id", id)
      .maybeSingle();

    if (error) {
      return fail(500, "internal_error", "That job could not be loaded.");
    }
    if (!original || original.user_id !== user.id) {
      return fail(404, "not_found", "That job does not exist.");
    }

    const metadata = (original.provider_metadata ?? {}) as {
      created_at?: unknown;
      pricing?: { reason?: string | null } | null;
    };
    const followUp = followUpFor({
      status: original.status,
      providerJobId: original.provider_job_id,
      jobCreatedAt:
        typeof metadata.created_at === "string"
          ? metadata.created_at
          : (original.submitted_at ?? original.created_at),
      sourceDurationSeconds: original.source_duration_seconds,
      elevated: elevatedFromPricingReason(
        metadata.pricing?.reason ?? original.pricing_reason,
      ),
    });

    if (!followUp.available || !original.provider_job_id) {
      return fail(409, "not_available", unavailableBecause(original.status, followUp));
    }

    const merged = generationParamsSchema.safeParse({
      ...normaliseParams(original.params),
      clips: parsed.data.clips,
      minSeconds: parsed.data.minSeconds,
      maxSeconds: parsed.data.maxSeconds,
    });
    if (!merged.success) {
      return fail(
        422,
        "invalid_settings",
        merged.error.issues[0]?.message ?? "Those settings are not valid.",
      );
    }

    // Priced from what the provider reported for the earlier job: its length,
    // and whether it billed at the higher clip-minute rate. The file is not
    // measured again, because it is not sent again.
    const estimate = estimateJob({
      durationSeconds: followUp.sourceDurationSeconds as number,
      clipCount: merged.data.clips,
      clipLengthSeconds: merged.data.maxSeconds,
      elevated: followUp.elevated,
      // The earlier job's window is carried forward, so a follow-up cannot
      // silently process and bill a longer part of the video than the job
      // it follows.
      firstSeconds: merged.data.firstSeconds,
    });

    const started = await startGeneration({
      userId: user.id,
      projectId: original.project_id,
      sourceVideoId: original.source_video_id,
      params: merged.data,
      estimatedDurationSeconds: followUp.sourceDurationSeconds,
      estimatedCredits: estimate.reservation,
      from: {
        generationId: original.id,
        providerJobId: original.provider_job_id,
      },
    });

    if (!started.ok) {
      return fail(
        started.code === "insufficient_credits" ? 402 : 500,
        started.code,
        started.reason,
      );
    }

    // Queued, so it is sent to the provider now, after this response.
    kickWorker("generations.more");

    return created({
      generationId: started.generationId,
      status: "pending",
      reservedCredits: started.reserved,
      estimatedCredits: estimate.estimate,
      fromGenerationId: original.id,
    });
  } catch (error) {
    return toResponse(error, "api/generations/more");
  }
}

/** Why this job's video cannot be clipped again, in the customer's terms. */
function unavailableBecause(
  status: string,
  followUp: ReturnType<typeof followUpFor>,
): string {
  if (status !== "completed") {
    return "Only a finished job's video can be clipped again.";
  }
  if (followUp.sourceDurationSeconds === null) {
    return "The length of that job's video is not on record, so a follow-up cannot be priced. Start a new job from your file.";
  }
  return "The processing service keeps a job's video for seven days, and that week has passed. Start a new job from your file.";
}
