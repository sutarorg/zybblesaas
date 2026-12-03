import { connection } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/authz";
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
  costToCredits,
  preflight,
  PROVIDER_MAX_DURATION_HOURS,
  type SourceCharacteristics,
} from "@/lib/clipsdk/billing";
import { startGeneration } from "@/lib/generation/orchestrator";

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

const schema = z
  .object({
    sourceVideoId: z.string().uuid(),
    clips: z.number().int().min(1).max(20),
    minSeconds: z.number().int().min(10).max(90),
    maxSeconds: z.number().int().min(10).max(90),
    aspect: z.enum(["9:16", "1:1", "4:5", "16:9"]),
    reframe: z.enum(["auto", "center", "none"]),
    captions: z.enum(["bold", "karaoke", "minimal", "none"]),
    language: z.string().trim().max(20).optional(),
    prompt: z.string().trim().max(500).optional(),
  })
  .refine((value) => value.maxSeconds >= value.minSeconds + 5, {
    message: "The longest clip must be at least 5 seconds more than the shortest.",
    path: ["maxSeconds"],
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

    const input = parsed.data;
    const db = createAdminClient();

    // Ownership is checked against the session, never against a user id in
    // the body — there is none in the body.
    const { data: source, error: sourceError } = await db
      .from("source_videos")
      .select(
        "id, user_id, project_id, upload_status, duration_seconds, size_bytes, original_filename",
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

    // Preflight. Reads the source's real characteristics rather than
    // trusting a claim from the browser about them.
    const characteristics = await readSourceCharacteristics(source.id);
    const verdict = preflight(characteristics, source.duration_seconds);

    if (verdict.exceedsProviderLimit) {
      return fail(
        422,
        "source_too_long",
        `That recording is longer than the ${PROVIDER_MAX_DURATION_HOURS}-hour processing limit.`,
      );
    }

    // The estimate. Conservative by construction: when the source may bill
    // at the elevated clip-minute rate, the estimate covers that rate rather
    // than the standard one, so the reservation is never too small.
    const durationSeconds = source.duration_seconds;
    const estimatedCredits =
      durationSeconds === null
        ? 1
        : estimateCredits({
            durationSeconds,
            clipCount: input.clips,
            clipLengthSeconds: input.maxSeconds,
            // Elevated unless the source was measured and found to be
            // within the standard envelope. An unmeasured file is priced as
            // though it were the expensive kind.
            elevated: !characteristics.measured || !verdict.standardRate,
          });

    const started = await startGeneration({
      userId: user.id,
      projectId: source.project_id,
      sourceVideoId: source.id,
      params: {
        clips: input.clips,
        minSeconds: input.minSeconds,
        maxSeconds: input.maxSeconds,
        aspect: input.aspect,
        reframe: input.reframe,
        captions: input.captions === "none" ? false : input.captions,
        language: input.language ?? null,
        prompt: input.prompt ?? null,
      },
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

    return created({
      generationId: started.generationId,
      status: "pending",
      reservedCredits: started.reserved,
      estimatedCredits,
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
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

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
 * The credit estimate shown before a job starts.
 *
 * Deliberately conservative: it prices the whole clip budget at the higher
 * rate when the source may need it, so the reservation cannot be too small.
 * The actual charge is computed from what the provider confirms it
 * processed, and anything held above that comes back.
 */
function estimateCredits(args: {
  durationSeconds: number;
  clipCount: number;
  clipLengthSeconds: number;
  elevated: boolean;
}): number {
  const sourceMinutes = args.durationSeconds / 60;
  const clipMinutes = (args.clipCount * args.clipLengthSeconds) / 60;

  const sourceCost = sourceMinutes * 0.03;
  const clipRate = args.elevated ? 0.08 : 0.03;
  const clipCost = clipMinutes * clipRate;

  const worstCase = Math.max(sourceCost, clipCost);
  return Math.max(1, costToCredits(worstCase));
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
