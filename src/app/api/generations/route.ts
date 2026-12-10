import { connection } from "next/server";
import { z } from "zod";
import { requireActiveUser, requireUser } from "@/lib/authz";
import {
  created,
  fail,
  methodNotAllowed,
  ok,
  parseBody,
  toResponse,
} from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  estimateJob,
  estimateLinkedJob,
  preflight,
  preflightLinkedSource,
  PROVIDER_MAX_DURATION_HOURS,
  type JobEstimate,
  type PreflightVerdict,
  type SourceCharacteristics,
} from "@/lib/clipsdk/billing";
import { startGeneration } from "@/lib/generation/orchestrator";
import { kickWorker } from "@/lib/queue/kick";
import { generationParamsSchema } from "@/lib/dashboard/clipsdk";
import { readLiveSettings } from "@/lib/settings/live";

/**
 * Starts a generation, and lists them.
 *
 * The POST handler is where the credit model meets the customer. Everything
 * it does before anything is submitted:
 *
 *   1. authenticate
 *   2. validate the settings against the provider's documented ranges
 *   3. confirm the source video exists, is theirs and finished uploading
 *   4. preflight its cost characteristics
 *   5. estimate the credits, and say exactly how the estimate was reached
 *   6. reserve those credits atomically
 *
 * Only then does a job exist. If any step fails, nothing is reserved and
 * nothing is sent.
 */

/**
 * The settings are validated by the same schema the form uses, so a crafted
 * request cannot reach the provider with a value the form would have refused.
 * `sourceVideoId` is the only other field: the source is looked up against
 * the session, never taken on trust.
 */
const schema = z.object({
  sourceVideoId: z.string().uuid(),
  params: generationParamsSchema,
});

export async function POST(request: Request) {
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
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const input = parsed.data;
    const db = createAdminClient();

    // Ownership is checked against the session, never against a user id in
    // the body — there is none in the body.
    const { data: source, error: sourceError } = await db
      .from("source_videos")
      .select(
        "id, user_id, project_id, upload_status, duration_seconds, size_bytes, original_filename, source_type",
      )
      .eq("id", input.sourceVideoId)
      .maybeSingle();

    if (sourceError) return fail(500, "internal_error", "The file could not be read.");
    if (!source || source.user_id !== user.id) {
      return fail(404, "not_found", "That file does not exist.");
    }
    if (source.upload_status !== "complete") {
      return fail(
        409,
        "not_ready",
        "That file has not finished uploading yet.",
      );
    }

    const linked = source.source_type === "url";
    const durationSeconds = linked ? null : source.duration_seconds;

    let verdict: PreflightVerdict;
    let estimate: JobEstimate;

    if (linked) {
      // Nothing about a linked video can be read before the provider fetches
      // it: not its length, not its resolution, not its frame rate. So the
      // hold is the most the job can cost, and settlement charges what was
      // actually processed. The upload screen shows the same figure from the
      // same function, so the number confirmed there is the number held.
      verdict = preflightLinkedSource();
      estimate = estimateLinkedJob({
        clipCount: input.params.clips,
        clipLengthSeconds: input.params.maxSeconds,
        firstSeconds: input.params.firstSeconds,
      });
    } else {
      // Preflight. Reads the source's real characteristics rather than
      // trusting a claim from the browser about them.
      const characteristics = await readSourceCharacteristics(source.id);
      verdict = preflight(characteristics, source.duration_seconds);

      if (verdict.exceedsProviderLimit) {
        return fail(
          422,
          "source_too_long",
          `That recording is longer than the ${PROVIDER_MAX_DURATION_HOURS}-hour processing limit.`,
        );
      }

      if (durationSeconds === null || durationSeconds <= 0) {
        // Without a length there is no estimate, and a guess is not a price.
        // The upload screen measures the file before it offers to start a
        // job; reaching here means that measurement failed for this file.
        return fail(
          422,
          "duration_unknown",
          "The length of that file could not be read, so the cost cannot be estimated. Upload an MP4 or MOV and try again.",
        );
      }

      // The estimate. Conservative by construction: when the source may bill
      // at the elevated clip-minute rate, the estimate covers that rate
      // rather than the standard one, so the reservation is never too small.
      //
      // `estimateJob` is the same function the upload screen calls, so the
      // figure the customer confirmed is the figure that is held.
      estimate = estimateJob({
        durationSeconds,
        clipCount: input.params.clips,
        clipLengthSeconds: input.params.maxSeconds,
        // Elevated unless the source was measured and found to be
        // within the standard envelope. An unmeasured file is priced as
        // though it were the expensive kind.
        elevated: !characteristics.measured || !verdict.standardRate,
        // Asking for only the opening of the video bills only that part.
        firstSeconds: input.params.firstSeconds,
      });
    }
    const estimatedCredits = estimate.reservation;

    const started = await startGeneration({
      userId: user.id,
      projectId: source.project_id,
      sourceVideoId: source.id,
      params: input.params,
      estimatedDurationSeconds: durationSeconds,
      estimatedCredits,
    });

    if (!started.ok) {
      return fail(
        started.code === "insufficient_credits" ? 402 : 500,
        started.code,
        started.reason,
      );
    }

    // The job is queued. Send it to the provider now, after this response,
    // rather than waiting for the scheduled worker.
    kickWorker("generations.create");

    return created({
      generationId: started.generationId,
      status: "pending",
      reservedCredits: started.reserved,
      estimatedCredits: estimate.estimate,
      preflight: {
        standardRate: verdict.standardRate,
        elevatedReason: verdict.elevatedReason,
        willBeTruncated: verdict.willBeTruncated,
        explanation: verdict.explanation,
      },
    });
  } catch (error) {
    return toResponse(error, "api/generations");
  }
}

export async function GET() {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {

    const user = await requireUser();
    const db = createAdminClient();

    const { data, error } = await db
      .from("generations")
      .select(
        "id, status, provider_stage, clip_count, credits_reserved, credits_settled, created_at, completed_at, params",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) return fail(500, "internal_error", "The list could not be loaded.");

    return ok({ generations: data ?? [] });
  } catch (error) {
    return toResponse(error, "api/generations/list");
  }
}

export async function PUT() {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  return methodNotAllowed(["GET", "POST"]);
}

/**
 * Reads the source file's real resolution, frame rate, bitrate and codec.
 *
 * These decide whether the elevated clip-minute rate applies, so they come
 * from `source_videos`, where the probe task wrote them after the bytes
 * landed in storage — never from the request that uploaded the file.
 *
 * When the probe has not run, or read a container it cannot parse, the
 * values are null. That is not neutral: an unmeasured source is priced at
 * the **elevated** rate in the estimate below, so the reservation is never
 * too small. The excess is released when the provider confirms what it
 * actually processed.
 */
async function readSourceCharacteristics(sourceId: string): Promise<
  SourceCharacteristics & { measured: boolean }
> {
  const db = createAdminClient();
  const { data } = await db
    .from("source_videos")
    .select(
      "probe_width, probe_height, probe_frame_rate, probe_bitrate_bps, probe_codec, probed_at",
    )
    .eq("id", sourceId)
    .maybeSingle();

  if (!data?.probed_at) {
    return {
      width: null,
      height: null,
      frameRate: null,
      bitrate: null,
      codec: null,
      measured: false,
    };
  }

  return {
    width: data.probe_width,
    height: data.probe_height,
    frameRate: data.probe_frame_rate,
    bitrate: data.probe_bitrate_bps,
    codec: data.probe_codec,
    measured: true,
  };
}
