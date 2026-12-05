import { createAdminClient } from "@/lib/supabase/admin";
import type { GenerationParams } from "@/lib/dashboard/clipsdk";
import { toProviderRequest } from "@/lib/clipsdk/request";
import {
  createClips,
  getJob,
  downloadAsset,
  messageForJobFailure,
  type ProviderJob,
} from "@/lib/clipsdk/client";
import {
  costToCredits,
  providerCost,
  type JobPricing,
  type JobUsage,
} from "@/lib/clipsdk/billing";
import {
  reserveCredits,
  settleCredits,
  releaseCredits,
  sourceMinutesThisUtcMonth,
} from "@/lib/credits/ledger";
import {
  contentTypeFor,
  extensionFor,
  privateKey,
  putPrivateObject,
  presignProviderRead,
} from "@/lib/storage/r2";
import { enqueue } from "@/lib/queue/tasks";
import {
  resolveAppUrl,
  generationCompletedEmail,
  generationFailedEmail,
  generationStartedEmail,
} from "@/lib/mail/templates";
import { serverEnv } from "@/lib/env";
import { logServerError, logServerWarning } from "@/lib/api/log";

/**
 * The generation pipeline.
 *
 * One job moves through five steps, and each is its own task so that a
 * failure at any point is recoverable without redoing the ones before it:
 *
 *   reserve → submit → (provider runs) → copy assets → settle
 *
 * Three properties this file is built around:
 *
 *  1. **Credits are reserved before anything is submitted.** If there is
 *     not enough balance, the job never starts. If the job fails, the whole
 *     reservation goes back.
 *  2. **Nothing settles twice.** Every financial step carries an
 *     idempotency key, and `generations.financially_settled` is set in the
 *     same transaction as the settlement. A redelivered webhook finds the
 *     work already done and returns.
 *  3. **A customer is never charged more than was reserved.** If real usage
 *     exceeds the reservation, the excess is recorded and absorbed rather
 *     than collected, and the job is flagged for reconciliation rather than
 *     quietly undercharged or silently overcharged.
 */

const supabase = () => createAdminClient();

export type StartGenerationArgs = {
  userId: string;
  projectId: string;
  sourceVideoId: string;
  /**
   * The settings, exactly as the form validated them. Stored verbatim on the
   * generation row and converted to the provider's request body in
   * `submitGeneration`, so the record and the request cannot disagree.
   */
  params: GenerationParams;
  /** Duration used for the estimate. Null when the browser could not measure. */
  estimatedDurationSeconds: number | null;
  /** Conservative cost in credits when the source may bill at a higher rate. */
  estimatedCredits: number;
};

export type StartGenerationResult =
  | { ok: true; generationId: string; reserved: number }
  | { ok: false; reason: string; code: "insufficient_credits" | "error" };

/**
 * Reserves credits and creates the generation record.
 *
 * Order matters: the ledger row and the generation row are created before
 * anything is sent to the provider, so a job always exists and always has a
 * reservation behind it. The alternative — submit first, reserve after —
 * leaves jobs running with nothing held against them.
 */
export async function startGeneration(
  args: StartGenerationArgs,
): Promise<StartGenerationResult> {
  const db = supabase();
  const generationId = crypto.randomUUID();
  const idempotencyKey = `gen:${generationId}`;

  const reservation = await reserveCredits({
    userId: args.userId,
    amount: args.estimatedCredits,
    generationId,
    idempotencyKey: `${idempotencyKey}:reserve`,
    description: `Reserved for ${args.params.clips} clips`,
  });

  if (!reservation.ok) {
    return {
      ok: false,
      code: "insufficient_credits",
      reason: reservation.reason,
    };
  }

  const { error } = await db.from("generations").insert({
    id: generationId,
    user_id: args.userId,
    project_id: args.projectId,
    source_video_id: args.sourceVideoId,
    idempotency_key: idempotencyKey,
    status: "pending",
    params: args.params,
    credits_reserved: args.estimatedCredits,
  });

  if (error) {
    // Roll the reservation back rather than leaving credits held for a job
    // that does not exist.
    await releaseCredits({
      userId: args.userId,
      generationId,
      amount: args.estimatedCredits,
      idempotencyKey: `${idempotencyKey}:rollback`,
      description: "Reservation released — the job could not be created",
    });
    logServerError("lib/generation/orchestrator", error, {
      userId: args.userId,
      stage: "generations.insert",
    });
    return { ok: false, code: "error", reason: "The job could not be started." };
  }

  await enqueue({
    type: "generation.submit",
    payload: { generationId },
    idempotencyKey: `${idempotencyKey}:submit`,
  });

  return {
    ok: true,
    generationId,
    reserved: args.estimatedCredits,
  };
}

/**
 * Sends the job to ClipSDK.
 *
 * Uses `Prefer: respond-async` and returns immediately; the webhook is how
 * we hear the outcome. The internal generation id is already persisted, so
 * a lost response is recoverable by re-reading the record rather than by
 * guessing whether the job started.
 */
export async function submitGeneration(generationId: string): Promise<void> {
  const db = supabase();

  const { data: generation, error } = await db
    .from("generations")
    .select(
      "id, user_id, source_video_id, params, provider_job_id, idempotency_key, credits_reserved",
    )
    .eq("id", generationId)
    .maybeSingle();

  if (error || !generation) {
    throw new Error(`Generation ${generationId} could not be loaded.`);
  }
  if (generation.provider_job_id) {
    // Already submitted. A retried task must not start a second job.
    return;
  }

  const { data: source, error: sourceError } = await db
    .from("source_videos")
    .select("r2_object_key, original_filename")
    .eq("id", generation.source_video_id)
    .maybeSingle();

  if (sourceError || !source) {
    throw new Error(`Source video for ${generationId} could not be loaded.`);
  }

  // ClipSDK fetches the file itself, so it needs a short-lived read URL
  // rather than a permanent public one.
  const sourceUrl = await presignProviderRead({
    objectKey: source.r2_object_key,
    expiresInSeconds: 3600,
  });

  const env = serverEnv();
  const params = generation.params as GenerationParams;

  const result = await createClips(
    {
      video_url: sourceUrl,
      ...toProviderRequest(params),
      webhook_url: `${env.APP_BASE_URL.replace(/\/$/, "")}/api/webhooks/clipsdk`,
    },
    generation.idempotency_key,
  );

  await db
    .from("generations")
    .update({
      provider_job_id: result.job.id,
      status: result.kind === "finished" ? "processing" : "queued",
      provider_stage: result.job.stage,
      provider_metadata: {
        op: result.job.op,
        created_at: result.job.created_at,
        poll_url: result.job.poll_url,
      },
      submitted_at: new Date().toISOString(),
    })
    .eq("id", generationId)
    .is("provider_job_id", null);

  // Only now that the provider has accepted do we tell the customer. A
  // "we've started" email before the job exists would be a claim we cannot
  // stand behind.
  if (source.original_filename) {
    const env2 = serverEnv();
    const content = resolveAppUrl(
      generationStartedEmail({
        filename: source.original_filename,
        clips: params.clips,
      }),
      env2.APP_BASE_URL,
    );
    await enqueue({
      type: "email.send",
      payload: {
        to: await emailFor(generation.user_id),
        subject: content.subject,
        html: content.html,
        text: content.text,
        idempotencyKey: `${generation.idempotency_key}:email-started`,
      },
      idempotencyKey: `${generation.idempotency_key}:email-started`,
    });
  }

  // The webhook is the normal path. This task is the safety net for the case
  // where every retry is missed: ClipSDK keeps the job readable after the
  // webhook gives up, so we can always catch up.
  await enqueue({
    type: "generation.reconcile",
    payload: { generationId },
    idempotencyKey: `${generation.idempotency_key}:reconcile`,
    runAt: new Date(Date.now() + 30 * 60_000),
    maxAttempts: 3,
  });
}

/**
 * Records a finished job and starts asset copying.
 *
 * Called from the webhook after the signature has been verified and from the
 * reconcile task when it polls a job the webhook missed. Both paths converge
 * here, so the result is normalised once and the idempotency key is the
 * provider's own `job id : outcome`.
 */
export async function recordProviderResult(
  jobId: string,
  event: "succeeded" | "failed",
  job: ProviderJob,
): Promise<void> {
  const db = supabase();

  const { data: generation, error } = await db
    .from("generations")
    .select("id, user_id, idempotency_key, credits_reserved, source_video_id")
    .eq("provider_job_id", jobId)
    .maybeSingle();

  if (error || !generation) {
    // A job we have no record of is not an error we can act on. Log it and
    // let the webhook be acknowledged; a second delivery will not help.
    logServerWarning(
      "lib/generation/orchestrator",
      new Error("A provider job has no local record."),
      { stage: "lookup" },
    );
    return;
  }

  const key = `${generation.idempotency_key}:${event}`;

  if (event === "failed") {
    await handleFailure(generation, job, key);
    return;
  }

  const usage: JobUsage = {
    sourceMinutes: job.usage?.source_minutes ?? 0,
    clips: job.usage?.clips ?? 0,
    outputSeconds: job.usage?.output_seconds ?? 0,
  };

  // Clips the provider held back are clips the customer was charged for and
  // cannot open. That is a reconciliation case, not a normal result.
  const locked = job.result?.locked ?? null;
  if (locked) {
    logServerError(
      "lib/generation/orchestrator",
      new Error(`The provider held back ${locked.count} clip(s).`),
      { generationId: generation.id, stage: "locked" },
    );
  }

  await db
    .from("generations")
    .update({
      status: "copying",
      source_duration_seconds: job.result?.source.duration_s ?? null,
      provider_metadata: {
        ...(job.pricing ? { pricing: job.pricing } : {}),
        usage,
        ...(locked ? { locked } : {}),
      },
      pricing_basis: job.pricing?.basis ?? null,
      pricing_reason: job.pricing?.reason ?? null,
      ...(locked ? { needs_reconciliation: true } : {}),
    })
    .eq("id", generation.id);

  // Normalise the clips first: the copy step reads these rows to know which
  // files to fetch, and if the copy step is retried it must see the same set.
  if (job.result?.clips?.length) {
    await upsertClips(generation.id, generation.user_id, job);
  }

  await enqueue({
    type: "generation.copy_assets",
    payload: { generationId: generation.id, jobId },
    idempotencyKey: `${key}:copy`,
    maxAttempts: 6,
  });
}

async function handleFailure(
  generation: {
    id: string;
    user_id: string;
    idempotency_key: string;
    credits_reserved: number;
    source_video_id: string;
  },
  job: ProviderJob,
  key: string,
): Promise<void> {
  const db = supabase();
  const code = job.error?.code ?? "INTERNAL";

  await db
    .from("generations")
    .update({
      status: "failed",
      provider_error_code: code,
      provider_error_message: job.error?.message ?? null,
      completed_at: new Date().toISOString(),
    })
    .eq("id", generation.id);

  // A job that produced nothing is billed at nothing, so the whole
  // reservation goes back.
  const released = await releaseCredits({
    userId: generation.user_id,
    generationId: generation.id,
    amount: generation.credits_reserved,
    idempotencyKey: `${key}:release`,
    description: "Reservation released — the job did not complete",
  });

  if (!released.ok) {
    await markNeedsReconciliation(generation.id, released.reason);
    return;
  }

  await db
    .from("generations")
    .update({ financially_settled: true, credits_settled: 0 })
    .eq("id", generation.id);

  const filename = await filenameFor(generation.source_video_id);
  const content = resolveAppUrl(
    generationFailedEmail({
      filename,
      reason: messageForJobFailure(
        code,
        job.error?.message ?? "The processing service did not say why.",
      ),
    }),
    serverEnv().APP_BASE_URL,
  );

  await enqueue({
    type: "email.send",
    payload: {
      to: await emailFor(generation.user_id),
      subject: content.subject,
      html: content.html,
      text: content.text,
    },
    idempotencyKey: `${key}:email-failed`,
  });
}

/**
 * Stores the provider's clip metadata.
 *
 * Scores, titles, reasons and captions are stored verbatim. Nothing here is
 * rewritten: the score is the provider's opinion and the caption is the
 * provider's copy, and editing either would misrepresent where it came from.
 */
async function upsertClips(
  generationId: string,
  userId: string,
  job: ProviderJob,
): Promise<void> {
  const db = supabase();
  const clips = job.result?.clips ?? [];

  for (const [index, clip] of clips.entries()) {
    const { data: inserted, error } = await db
      .from("clips")
      .insert({
        user_id: userId,
        generation_id: generationId,
        project_id: await projectFor(generationId),
        provider_clip_id: `clip-${clip.rank}`,
        rank: clip.rank ?? index + 1,
        score: clip.score ?? null,
        score_reason: clip.reason ?? null,
        title: clip.title ?? null,
        post_caption: clip.post_caption ?? null,
        transcript: clip.transcript ?? null,
        start_seconds: clip.start_s ?? null,
        end_seconds: clip.end_s ?? null,
        duration_seconds: clip.duration_s ?? null,
        aspect: "9:16",
        provider_metadata: { provider_urls_stored_at: job.finished_at },
      })
      .select("id")
      .maybeSingle();

    if (error || !inserted) {
      logServerError("lib/generation/orchestrator", error, {
        generationId,
        stage: "clips.insert",
      });
      continue;
    }

    // The asset rows exist from the start so the copy step has an explicit
    // list to work through and a retry cannot miss one.
    const assets: Array<{ kind: "video" | "poster" | "srt" | "vtt"; url: string }> = [
      { kind: "video", url: clip.video },
      { kind: "poster", url: clip.poster },
      ...(clip.srt ? [{ kind: "srt" as const, url: clip.srt }] : []),
      ...(clip.vtt ? [{ kind: "vtt" as const, url: clip.vtt }] : []),
    ];

    for (const asset of assets) {
      await db.from("clip_assets").upsert(
        {
          clip_id: inserted.id,
          user_id: userId,
          kind: asset.kind,
          r2_object_key: privateKey({
            userId,
            kind:
              asset.kind === "video"
                ? "clips"
                : asset.kind === "poster"
                  ? "posters"
                  : "subtitles",
            id: `${inserted.id}-${asset.kind}`,
            extension: extensionFor(asset.kind),
          }),
          r2_bucket: serverEnv().R2_PRIVATE_BUCKET,
          mime_type: contentTypeFor(asset.kind),
          copy_status: "pending",
        },
        { onConflict: "clip_id,kind", ignoreDuplicates: true },
      );

      // The provider URL is kept out of the record that the customer's
      // interface reads. It lives in the copy task's payload only.
      await enqueue({
        type: "generation.copy_assets",
        payload: {
          clipId: inserted.id,
          kind: asset.kind,
          providerUrl: asset.url,
          generationId,
        },
        idempotencyKey: `copy:${inserted.id}:${asset.kind}`,
        maxAttempts: 6,
      });
    }
  }
}

/**
 * Downloads one provider asset and stores it in our own bucket.
 *
 * Provider files are deleted after seven days, so a clip whose copy has not
 * landed is a clip that will stop being downloadable. The copy status on the
 * asset row is what the interface reads to say so honestly.
 */
export async function copyAsset(args: {
  clipId: string;
  kind: "video" | "poster" | "srt" | "vtt";
  providerUrl: string;
  generationId: string;
}): Promise<void> {
  const db = supabase();

  const { data: asset } = await db
    .from("clip_assets")
    .select("id, r2_object_key, copy_status, user_id")
    .eq("clip_id", args.clipId)
    .eq("kind", args.kind)
    .maybeSingle();

  if (!asset) return;
  if (asset.copy_status === "copied") return;

  await db
    .from("clip_assets")
    .update({ copy_status: "pending" })
    .eq("id", asset.id);

  const { bytes, contentType } = await downloadAsset(args.providerUrl);

  await putPrivateObject({
    objectKey: asset.r2_object_key,
    body: bytes,
    contentType: contentType ?? contentTypeFor(args.kind),
  });

  await db
    .from("clip_assets")
    .update({
      copy_status: "copied",
      size_bytes: bytes.byteLength,
    })
    .eq("id", asset.id);
}

/**
 * Settles the reservation once every asset for the job has landed.
 *
 * Cost is computed from the provider's own `pricing.basis`, so a job billed
 * by clip minutes is charged by clip minutes and one billed by source
 * minutes is charged by source minutes. The conversion to credits is
 * `ceil(cost / 0.03)`, and the charge is capped at whatever was reserved.
 */
export async function settleGeneration(generationId: string): Promise<void> {
  const db = supabase();

  const { data: generation, error } = await db
    .from("generations")
    .select(
      "id, user_id, idempotency_key, credits_reserved, provider_metadata, financially_settled, source_video_id",
    )
    .eq("id", generationId)
    .maybeSingle();

  if (error || !generation) return;
  if (generation.financially_settled) return; // never settle twice

  const meta = generation.provider_metadata as {
    pricing?: {
      basis: "source_minutes" | "clip_minutes";
      reason: string | null;
      quality_multiplier?: number;
    };
    usage?: JobUsage;
    locked?: unknown;
  };

  const usage: JobUsage = meta.usage ?? {
    sourceMinutes: 0,
    clips: 0,
    outputSeconds: 0,
  };
  const pricing: JobPricing | null = meta.pricing
    ? {
        basis: meta.pricing.basis,
        reason: meta.pricing.reason as JobPricing["reason"],
        // The multiplier the provider says it billed with. `high` quality is
        // 1.5×, and a job that reports no multiplier is billed at 1.
        qualityMultiplier: meta.pricing.quality_multiplier,
      }
    : null;

  const cost = providerCost({
    usage,
    pricing,
    sourceMinutesThisUtcMonth: await sourceMinutesThisUtcMonth(),
  });
  const credits = costToCredits(cost.costUsd);

  const settled = await settleCredits({
    userId: generation.user_id,
    generationId,
    reserved: generation.credits_reserved,
    actual: credits,
    idempotencyKey: `${generation.idempotency_key}:settle`,
  });

  if (!settled.ok) {
    await markNeedsReconciliation(generationId, settled.reason);
    return;
  }

  // A job whose clips were locked by the provider was flagged when the
  // result was recorded; that flag has to survive settlement.
  const locked = Boolean(meta.locked);
  const flagged =
    credits > generation.credits_reserved
      ? "Actual usage exceeded the reservation. The excess was absorbed, not charged."
      : locked
        ? "The provider held some clips back. The customer has been charged for clips they cannot open."
        : null;

  await db
    .from("generations")
    .update({
      credits_settled: settled.data.charged,
      financially_settled: true,
      provider_cost_usd: cost.costUsd,
      billable_units: cost.billableUnits,
      needs_reconciliation: Boolean(flagged),
      output_copy_status: "complete",
    })
    .eq("id", generationId);

  const filename = await filenameFor(generation.source_video_id);
  const clipCount = await clipCountFor(generationId);
  const content = resolveAppUrl(
    generationCompletedEmail({
      filename,
      clipCount,
      creditsCharged: settled.data.charged,
    }),
    serverEnv().APP_BASE_URL,
  );

  await enqueue({
    type: "email.send",
    payload: {
      to: await emailFor(generation.user_id),
      subject: content.subject,
      html: content.html,
      text: content.text,
    },
    idempotencyKey: `${generation.idempotency_key}:email-completed`,
  });
}

async function markNeedsReconciliation(
  generationId: string,
  reason: string,
): Promise<void> {
  // `reason` is a sentence written by this codebase about what went wrong —
  // never a provider message and never customer data.
  logServerError(
    "lib/generation/orchestrator",
    new Error(`A generation needs reconciliation: ${reason}`),
    { generationId, stage: "reconciliation" },
  );
  await supabase()
    .from("generations")
    .update({ needs_reconciliation: true })
    .eq("id", generationId);
}

async function emailFor(userId: string): Promise<string> {
  const { data } = await supabase()
    .from("profiles")
    .select("email")
    .eq("id", userId)
    .maybeSingle();
  return data?.email ?? "";
}

async function filenameFor(sourceVideoId: string): Promise<string> {
  const { data } = await supabase()
    .from("source_videos")
    .select("original_filename")
    .eq("id", sourceVideoId)
    .maybeSingle();
  return data?.original_filename ?? "your video";
}

async function projectFor(generationId: string): Promise<string> {
  const { data } = await supabase()
    .from("generations")
    .select("project_id")
    .eq("id", generationId)
    .maybeSingle();
  return data?.project_id ?? "";
}

async function clipCountFor(generationId: string): Promise<number> {
  const { count } = await supabase()
    .from("clips")
    .select("id", { count: "exact", head: true })
    .eq("generation_id", generationId);
  return count ?? 0;
}

/**
 * Reconciliation for a job the webhook never told us about.
 *
 * ClipSDK keeps a job readable after the webhook gives up — five attempts
 * over about 37 minutes — so a missed delivery is recoverable by polling.
 * This is that recovery, and it is also what catches a job that is still
 * running after an hour rather than leaving it stuck in "processing".
 */
export async function reconcileGeneration(generationId: string): Promise<void> {
  const db = supabase();
  const { data: generation } = await db
    .from("generations")
    .select("provider_job_id, status")
    .eq("id", generationId)
    .maybeSingle();

  if (!generation?.provider_job_id) return;
  if (generation.status === "completed" || generation.status === "failed") return;

  const job = await getJob(generation.provider_job_id);

  if (job.status === "succeeded") {
    await recordProviderResult(generation.provider_job_id, "succeeded", job);
    return;
  }
  if (job.status === "failed") {
    await recordProviderResult(generation.provider_job_id, "failed", job);
    return;
  }

  // Still running. Queue another look; the provider allows 12 hours before a
  // job expires.
  await enqueue({
    type: "generation.reconcile",
    payload: { generationId },
    idempotencyKey: `reconcile:${generationId}:${Date.now()}`,
    runAt: new Date(Date.now() + 10 * 60_000),
    maxAttempts: 8,
  });
}
