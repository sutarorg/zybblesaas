import { createAdminClient } from "@/lib/supabase/admin";
import type { GenerationParams } from "@/lib/dashboard/clipsdk";
import { toProviderRequest } from "@/lib/clipsdk/request";
import {
  createClips,
  getJob,
  downloadAsset,
  messageForJobFailure,
  ClipSdkError,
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
import { enqueue, TaskDeferred } from "@/lib/queue/tasks";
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
 *     not enough balance, the job never starts. If the job fails — or never
 *     reaches the provider at all — the whole reservation goes back.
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

/** The values `clips.aspect` accepts. */
const ASPECTS = new Set(["9:16", "1:1", "4:5", "16:9"]);

/** The values `generations.pricing_reason` accepts. */
const PRICING_REASONS = new Set([
  "above_1080p",
  "above_60fps",
  "high_bitrate",
  "volume_floor",
]);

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
  /**
   * Set when this job re-clips the video of an earlier job of the same
   * account. The provider keeps a job's video for seven days and skips the
   * moments it already clipped, so the video is not sent again — and the id
   * is read from the earlier generation rather than from a request.
   */
  from?: { generationId: string; providerJobId: string };
};

export type StartGenerationResult =
  | { ok: true; generationId: string; reserved: number }
  | { ok: false; reason: string; code: "insufficient_credits" | "error" };

/**
 * Creates the generation record and reserves its credits.
 *
 * The row is written **before** the reservation, and that order is forced by
 * the database: the ledger row that records a reservation carries a foreign
 * key to `generations`, and PostgreSQL checks it at once. Reserving first
 * fails on every job, and — because the reservation never happened — the
 * release that was meant to undo it has nothing to undo either.
 *
 * What the order still guarantees is the part a customer relies on: nothing
 * is sent to the provider until the credits are held, so a job never runs
 * with nothing behind it. A row that cannot be paid for is removed again,
 * and one that cannot be queued has its credits handed back.
 */
export async function startGeneration(
  args: StartGenerationArgs,
): Promise<StartGenerationResult> {
  const db = supabase();
  const generationId = crypto.randomUUID();
  const idempotencyKey = `gen:${generationId}`;

  const { error } = await db.from("generations").insert({
    id: generationId,
    user_id: args.userId,
    project_id: args.projectId,
    source_video_id: args.sourceVideoId,
    idempotency_key: idempotencyKey,
    status: "pending",
    params: args.params,
    credits_reserved: args.estimatedCredits,
    ...(args.from
      ? {
          from_generation_id: args.from.generationId,
          from_provider_job_id: args.from.providerJobId,
        }
      : {}),
  });

  if (error) {
    logServerError("lib/generation/orchestrator", error, {
      userId: args.userId,
      stage: "generations.insert",
    });
    return { ok: false, code: "error", reason: "The job could not be started." };
  }

  const reservation = await reserveCredits({
    userId: args.userId,
    amount: args.estimatedCredits,
    generationId,
    idempotencyKey: `${idempotencyKey}:reserve`,
    description: `Reserved for ${args.params.clips} clips`,
  });

  if (!reservation.ok) {
    // Nothing is held and nothing was sent, so the row is an empty shell.
    // Remove it rather than leave a job in the customer's list that will
    // never move.
    await discardGeneration(generationId);
    return {
      ok: false,
      code: reservation.refused ? "insufficient_credits" : "error",
      reason: reservation.reason,
    };
  }

  try {
    await enqueue({
      type: "generation.submit",
      payload: { generationId },
      idempotencyKey: `${idempotencyKey}:submit`,
    });
  } catch (error) {
    // Without its task the job can never be sent. Give the credits back and
    // remove the row, so the customer is left with the balance they had.
    logServerError("lib/generation/orchestrator", error, {
      generationId,
      stage: "submit.enqueue",
    });
    const released = await releaseCredits({
      userId: args.userId,
      generationId,
      amount: args.estimatedCredits,
      idempotencyKey: `${idempotencyKey}:rollback`,
      description: "Reservation released — the job could not be queued",
    });
    if (!released.ok) {
      // The credits are still held and there is no task to spend them. The
      // row stays as the record of the hold and is flagged for a human.
      await markNeedsReconciliation(
        generationId,
        "The job could not be queued and its reservation could not be released.",
      );
    } else {
      await discardGeneration(generationId);
    }
    return { ok: false, code: "error", reason: "The job could not be started." };
  }

  return {
    ok: true,
    generationId,
    reserved: args.estimatedCredits,
  };
}

/**
 * Removes a generation that never started.
 *
 * Only ever called for a row nothing else can have reached: the provider was
 * never called and no task was queued. The `provider_job_id is null` filter
 * makes that a condition of the delete rather than an assumption.
 */
async function discardGeneration(generationId: string): Promise<void> {
  const { error } = await supabase()
    .from("generations")
    .delete()
    .eq("id", generationId)
    .is("provider_job_id", null);

  if (error) {
    // The customer is not out of pocket — nothing was held — but an empty
    // job is now sitting in their list, so the id is logged for clearing.
    logServerError("lib/generation/orchestrator", error, {
      generationId,
      stage: "generations.discard",
    });
  }
}

/** How long the provider is given to fetch the source file. */
const PROVIDER_URL_TTL_SECONDS = 3600;

/** A stored URL is reused only while it has at least this much life left. */
const PROVIDER_URL_MIN_REMAINING_MS = 10 * 60_000;

/**
 * A provider refusal that will not change however many times it is sent.
 *
 * Thrown after the generation has been ended and its credits released, so
 * the task queue records the refusal as final — a dead task with the
 * provider's own status and code on it — instead of retrying into the same
 * answer.
 */
export class GenerationRejected extends Error {
  constructor(
    readonly providerCode: string,
    readonly status: number,
  ) {
    super(`ClipSDK refused the job (${status} ${providerCode}).`);
    this.name = "GenerationRejected";
  }
}

/**
 * Sends the job to ClipSDK.
 *
 * Uses `Prefer: respond-async` and returns as soon as the job is accepted;
 * the webhook is how we hear the outcome. The internal generation id is
 * already persisted, so a lost response is recoverable by re-reading the
 * record rather than by guessing whether the job started.
 *
 * A refusal ends the job here: the generation is marked failed, its
 * reservation is released and the customer is told, because a request the
 * provider will not accept is not going to be accepted on the fifth attempt
 * either. Everything else — a rate limit, a 5xx, a network failure — is left
 * to the task queue to retry.
 */
export async function submitGeneration(generationId: string): Promise<void> {
  const db = supabase();

  const { data: generation, error } = await db
    .from("generations")
    .select(
      "id, user_id, source_video_id, params, provider_job_id, from_provider_job_id, idempotency_key, credits_reserved, provider_metadata",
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
    .select("r2_object_key, original_filename, source_type, source_url")
    .eq("id", generation.source_video_id)
    .maybeSingle();

  if (sourceError || !source) {
    throw new Error(`Source video for ${generationId} could not be loaded.`);
  }

  const env = serverEnv();
  const params = generation.params as GenerationParams;

  const request = {
    // Exactly one source, always. A follow-up job names the earlier job; a
    // linked source is given as its own link; an uploaded file is given a
    // short-lived signed URL that is stored first so a retry re-sends the
    // very same one.
    ...(generation.from_provider_job_id
      ? { from_job: generation.from_provider_job_id }
      : { video_url: await providerVideoUrl(generation, source) }),
    ...toProviderRequest(params),
    webhook_url: `${env.APP_BASE_URL.replace(/\/$/, "")}/api/webhooks/clipsdk`,
  };

  let result: Awaited<ReturnType<typeof createClips>>;
  try {
    result = await createClips(request, generation.idempotency_key);
  } catch (error) {
    if (error instanceof ClipSdkError && !error.retryable) {
      await endWithoutProviderJob(generation, error);
      throw new GenerationRejected(error.code, error.status);
    }
    throw error;
  }

  const { error: recordError } = await db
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

  if (recordError) {
    // The provider has the job and we have its id, but the record does not.
    // Retrying is safe — the same request under the same idempotency key
    // returns this job rather than starting another — and it is the only
    // way the webhook will ever be matched to a generation.
    logServerError("lib/generation/orchestrator", recordError, {
      generationId,
      stage: "submit.record",
    });
    throw new Error("The provider job could not be recorded.");
  }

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
 * The video the provider is told to clip, for a job that is not a follow-up.
 *
 * A linked source is given as the link itself. That is the same on every
 * attempt, which is what the idempotency key needs, and nothing of ours is
 * signed into it.
 */
async function providerVideoUrl(
  generation: { id: string; provider_metadata: unknown },
  source: {
    source_type: string;
    source_url: string | null;
    r2_object_key: string | null;
  },
): Promise<string> {
  if (source.source_type === "url") {
    if (!source.source_url) {
      throw new Error(`Source video for ${generation.id} has no link.`);
    }
    return source.source_url;
  }
  if (!source.r2_object_key) {
    throw new Error(`Source video for ${generation.id} has no stored file.`);
  }
  return providerSourceUrl(generation, source.r2_object_key);
}

/**
 * The read URL the provider is given for a job's source file.
 *
 * ClipSDK fetches the file itself, so it needs a short-lived signed URL
 * rather than a permanent public one — and the *same* URL on every attempt
 * at the same job. The provider remembers an idempotency key for 24 hours
 * and answers a repeated key with the original job only when the body is
 * identical; a fresh signature on a retry would be a different body, and the
 * original job — already running, and already billed to us — would be lost.
 *
 * So the URL is stored on the generation before the request is sent, and
 * reused while it is still valid.
 */
async function providerSourceUrl(
  generation: { id: string; provider_metadata: unknown },
  objectKey: string,
): Promise<string> {
  const metadata = (generation.provider_metadata ?? {}) as {
    submit?: { sourceUrl?: string; expiresAt?: string };
  };
  const stored = metadata.submit;

  if (
    stored?.sourceUrl &&
    stored.expiresAt &&
    Date.parse(stored.expiresAt) - Date.now() > PROVIDER_URL_MIN_REMAINING_MS
  ) {
    return stored.sourceUrl;
  }

  const sourceUrl = await presignProviderRead({
    objectKey,
    expiresInSeconds: PROVIDER_URL_TTL_SECONDS,
  });

  const { error } = await supabase()
    .from("generations")
    .update({
      provider_metadata: {
        ...metadata,
        submit: {
          sourceUrl,
          expiresAt: new Date(
            Date.now() + PROVIDER_URL_TTL_SECONDS * 1000,
          ).toISOString(),
        },
      },
    })
    .eq("id", generation.id)
    .is("provider_job_id", null);

  if (error) {
    // Sending now would risk a second, unmatched job on a retry. Fail the
    // attempt instead; the queue tries again and nothing has been sent.
    logServerError("lib/generation/orchestrator", error, {
      generationId: generation.id,
      stage: "submit.source_url",
    });
    throw new Error("The source URL for the provider could not be stored.");
  }

  return sourceUrl;
}

/**
 * Where the provider says to top up, reduced to what is safe to log.
 *
 * A 402 carries `error.billing_url`. It is Zybble's own processing account
 * that needs the top-up, never the customer's, so the address is for the
 * operator — and it is logged without its query string, which is where a
 * provider puts anything that acts as a credential.
 */
function billingTarget(error: ClipSdkError): string | null {
  if (!error.billingUrl) return null;
  try {
    const url = new URL(error.billingUrl);
    return `${url.origin}${url.pathname}`;
  } catch {
    return null;
  }
}

/**
 * Ends a job the provider refused, before any job exists there.
 *
 * The customer is told the truth — nothing ran and nothing was charged —
 * and the refusal is logged with the provider's own status and code, which
 * is what an operator needs (a 402 means the processing account has no
 * credit, or that this job needs a paid account; a 401 means the key is
 * wrong; a 400 means the settings were rejected).
 */
async function endWithoutProviderJob(
  generation: {
    id: string;
    user_id: string;
    idempotency_key: string;
    credits_reserved: number;
    source_video_id: string;
    from_provider_job_id: string | null;
  },
  error: ClipSdkError,
): Promise<void> {
  const topUp = billingTarget(error);

  logServerError(
    "lib/generation/orchestrator",
    new Error(
      `ClipSDK refused the job (${error.status} ${error.code}).${
        topUp ? ` Top up the processing account: ${topUp}` : ""
      }`,
    ),
    {
      generationId: generation.id,
      userId: generation.user_id,
      stage:
        error.status === 402 ? "submit.payment_required" : "submit.rejected",
    },
  );

  const earlierJobRefused =
    Boolean(generation.from_provider_job_id) &&
    (error.status === 400 || error.code === "JOB_NOT_SUCCEEDED");

  await handleFailure(generation, {
    // 400 is the provider rejecting the settings themselves, which is a
    // different thing to tell the customer than "we could not send it".
    // 402 is neither: the video and the settings are fine, and it is our
    // processing account that cannot take the job, so the customer is told
    // to try again later rather than to change anything.
    //
    // A follow-up job refused with a 400, or because the earlier job is not
    // one the provider will clip again, is its own case: the video is still
    // in our storage, and a new job from the file is what works.
    code:
      error.status === 402
        ? "PROVIDER_UNAVAILABLE"
        : earlierJobRefused
          ? "FOLLOW_UP_REFUSED"
          : error.status === 400
            ? "NOT_ACCEPTED"
            : "NOT_STARTED",
    message: null,
    key: `${generation.idempotency_key}:rejected`,
    // A conflict means the key was already used with another body, so a job
    // under that key may exist at the provider even though we never got it.
    // "The earlier job has not succeeded" is not that: nothing ran.
    needsReconciliation: error.status === 409 && !earlierJobRefused,
  });
}

/**
 * Ends a job whose submission used up every attempt.
 *
 * Called by the worker when a `generation.submit` task reaches the
 * dead-letter state. The provider may or may not have accepted the request —
 * a lost response and a refused connection look the same from here — so the
 * job is ended, the reservation is released and, when the request did get as
 * far as being prepared, the generation is flagged: a job may be running at
 * the provider that no webhook will ever match to a customer.
 */
export async function abandonGeneration(generationId: string): Promise<void> {
  const db = supabase();
  const { data: generation, error } = await db
    .from("generations")
    .select(
      "id, user_id, idempotency_key, credits_reserved, source_video_id, provider_job_id, from_provider_job_id, status, provider_metadata",
    )
    .eq("id", generationId)
    .maybeSingle();

  if (error || !generation) return;
  // It did reach the provider, or it has already been ended. Either way
  // there is nothing to abandon.
  if (generation.provider_job_id) return;
  if (generation.status !== "pending") return;

  logServerError(
    "lib/generation/orchestrator",
    new Error("A job could not be sent to the processing service."),
    { generationId, stage: "submit.exhausted" },
  );

  await handleFailure(generation, {
    code: "NOT_STARTED",
    message: null,
    key: `${generation.idempotency_key}:abandoned`,
    needsReconciliation:
      Boolean(
        (generation.provider_metadata as { submit?: unknown } | null)?.submit,
      ) ||
      // A follow-up request is complete as soon as it is built, so it too
      // may have reached the provider.
      Boolean(generation.from_provider_job_id),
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
    .select(
      "id, user_id, idempotency_key, credits_reserved, source_video_id, status, params, provider_metadata",
    )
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

  // A finished job is finished: a second delivery, or the reconcile task
  // arriving after the webhook, has nothing left to add.
  if (generation.status === "completed") return;

  const key = `${generation.idempotency_key}:${event}`;

  if (event === "failed") {
    await handleFailure(generation, {
      code: job.error?.code ?? "INTERNAL",
      message: job.error?.message ?? null,
      key,
    });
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

  const pricingReason = job.pricing?.reason ?? null;

  const { error: recordError } = await db
    .from("generations")
    .update({
      status: "copying",
      clip_count: job.result?.clips?.length ?? 0,
      source_duration_seconds: job.result?.source.duration_s ?? null,
      provider_metadata: {
        // What the submission recorded — the provider's own creation time
        // above all, which is what a follow-up job's seven days are counted
        // from — is kept alongside what the result reports.
        ...((generation.provider_metadata ?? {}) as Record<string, unknown>),
        ...(job.pricing ? { pricing: job.pricing } : {}),
        usage,
        ...(locked ? { locked } : {}),
      },
      pricing_basis: job.pricing?.basis ?? null,
      // The column's check constraint lists the four reasons it was created
      // with, and the provider has since added another (`free_video`). An
      // unlisted reason is kept in `provider_metadata.pricing` — which is
      // what the cost is computed from — and left out of the column, so a
      // new provider value cannot fail the whole update and strand the job.
      pricing_reason:
        pricingReason && PRICING_REASONS.has(pricingReason)
          ? pricingReason
          : null,
      ...(locked ? { needs_reconciliation: true } : {}),
    })
    .eq("id", generation.id)
    // Never backwards: a job that has already been completed by the finish
    // step is not reopened by a late second delivery.
    .in("status", ["pending", "queued", "processing", "copying"]);

  if (recordError) {
    // The result is still in `job`, and the task is retried, so nothing is
    // lost — but a job stuck in "processing" is worse than a logged retry.
    logServerError("lib/generation/orchestrator", recordError, {
      generationId: generation.id,
      stage: "result.record",
    });
    throw new Error("The provider result could not be recorded.");
  }

  // Normalise the clips first: the copy step reads these rows to know which
  // files to fetch, and if the copy step is retried it must see the same set.
  if (job.result?.clips?.length) {
    const requested = (generation.params as { aspect?: string } | null)?.aspect;
    await upsertClips(
      generation.id,
      generation.user_id,
      job,
      requested && ASPECTS.has(requested) ? requested : "9:16",
    );
  }

  // One task that completes the job once every file has landed. It is
  // enqueued after the per-file copies, runs when they are done, and is
  // retried for as long as they are still working.
  await enqueue({
    type: "generation.finish",
    payload: { generationId: generation.id },
    idempotencyKey: `${key}:finish`,
    runAt: new Date(Date.now() + 15_000),
    maxAttempts: 20,
  });
}

/**
 * Completes a job once every one of its files has been copied.
 *
 * This is the step that turns "the provider finished" into "the customer has
 * their clips and has been charged the right amount". It waits for the
 * per-file copy tasks by coming back later while any of them is still
 * pending or running — a wait, not a failure, so it costs no attempt and
 * logs no error — and then:
 *
 *  - marks any file whose copy used up its attempts as failed, which is what
 *    the interface reads to say that clip cannot be opened;
 *  - marks the generation completed and records whether every file landed;
 *  - queues the settlement.
 *
 * Every step is keyed on the generation's own idempotency key, so a retry, a
 * second webhook delivery and the reconcile task arriving together produce
 * one completion and one settlement.
 */
export async function finishGeneration(generationId: string): Promise<void> {
  const db = supabase();

  const { data: generation, error } = await db
    .from("generations")
    .select("id, idempotency_key, status")
    .eq("id", generationId)
    .maybeSingle();

  if (error || !generation) return;

  // Already over: a second delivery, or the reconcile task arriving late.
  if (
    generation.status === "completed" ||
    generation.status === "failed" ||
    generation.status === "cancelled"
  ) {
    return;
  }

  // Only a job whose result has been recorded can be finished — `copying` is
  // set by `recordProviderResult` before the copies are queued. If this task
  // is picked up before that has happened, waiting is the right answer: the
  // alternative is a task that reports success and a job that never
  // completes.
  if (generation.status !== "copying") {
    throw new TaskDeferred(
      "The result for this job has not been recorded yet.",
      30_000,
    );
  }

  const { data: clips, error: clipsError } = await db
    .from("clips")
    .select("id")
    .eq("generation_id", generationId);

  if (clipsError) {
    throw new Error("The clips for this job could not be read.");
  }

  const clipIds = (clips ?? []).map((clip) => clip.id);
  const { data: assets, error: assetsError } = clipIds.length
    ? await db
        .from("clip_assets")
        .select("id, copy_status")
        .in("clip_id", clipIds)
    : { data: [] as Array<{ id: string; copy_status: string }>, error: null };

  if (assetsError) {
    throw new Error("The files for this job could not be read.");
  }

  const waiting = (assets ?? []).filter(
    (asset) => asset.copy_status === "pending",
  );
  // Read before the wait below: a file is incomplete if it has already been
  // marked failed, or if it is about to be.
  const failedAlready = (assets ?? []).some(
    (asset) => asset.copy_status === "failed",
  );

  if (waiting.length > 0) {
    const { data: active, error: queueError } = await db
      .from("task_queue")
      .select("id")
      .eq("task_type", "generation.copy_assets")
      .eq("payload->>generationId", generationId)
      .in("status", ["pending", "running"]);

    if (queueError) {
      throw new Error("The copy tasks for this job could not be read.");
    }

    if ((active ?? []).length > 0) {
      // Still being copied. Coming back later is how this task waits.
      throw new TaskDeferred(`${waiting.length} file(s) are still being copied.`);
    }

    // Nothing is working on them: those copies used up their attempts. Say
    // so on the file, which is what the interface reads, and flag the job —
    // the customer has been charged for a clip they cannot open.
    const { error: markError } = await db
      .from("clip_assets")
      .update({ copy_status: "failed" })
      .in(
        "id",
        waiting.map((asset) => asset.id),
      );

    if (markError) {
      throw new Error("The files that could not be copied could not be marked.");
    }

    logServerError(
      "lib/generation/orchestrator",
      new Error(`${waiting.length} file(s) could not be copied.`),
      { generationId, stage: "copy.exhausted" },
    );
  }

  const incomplete = failedAlready || waiting.length > 0;

  const { error: completeError } = await db
    .from("generations")
    .update({
      status: "completed",
      output_copy_status: incomplete ? "failed" : "complete",
      completed_at: new Date().toISOString(),
      ...(incomplete ? { needs_reconciliation: true } : {}),
    })
    .eq("id", generationId)
    .eq("status", "copying");

  if (completeError) {
    logServerError("lib/generation/orchestrator", completeError, {
      generationId,
      stage: "finish.record",
    });
    throw new Error("The job could not be marked as completed.");
  }

  await enqueue({
    type: "generation.settle",
    payload: { generationId },
    idempotencyKey: `${generation.idempotency_key}:settle`,
    maxAttempts: 6,
  });
}

/**
 * Ends a generation as failed, hands its reservation back and tells the
 * customer.
 *
 * Used for a job the provider failed, for one it refused, and for one that
 * never reached it. `message` is the provider's own text and is stored for
 * support; what the customer is sent comes from the failure-code map, so a
 * provider message written for an engineer never reaches them.
 */
async function handleFailure(
  generation: {
    id: string;
    user_id: string;
    idempotency_key: string;
    credits_reserved: number;
    source_video_id: string;
  },
  failure: {
    code: string;
    message: string | null;
    /** Makes this failure's financial steps idempotent on their own. */
    key: string;
    needsReconciliation?: boolean;
  },
): Promise<void> {
  const db = supabase();
  const { code, key } = failure;

  const { data: ended, error: statusError } = await db
    .from("generations")
    .update({
      status: "failed",
      provider_error_code: code,
      provider_error_message: failure.message,
      completed_at: new Date().toISOString(),
      ...(failure.needsReconciliation ? { needs_reconciliation: true } : {}),
    })
    .eq("id", generation.id)
    // A job whose money has already been settled is over. A late second
    // delivery of the same failure must not release its credits again or
    // send a second email.
    .eq("financially_settled", false)
    .select("id");

  if (statusError) {
    logServerError("lib/generation/orchestrator", statusError, {
      generationId: generation.id,
      stage: "failure.record",
    });
    return;
  }

  if (!ended?.length) return;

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
        "The processing service did not say why. Nothing was charged.",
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
 *
 * Safe to run twice for the same result — a retried task, or the webhook and
 * the reconcile task both reaching here. A clip already recorded for the
 * generation is reused rather than inserted again, and each file's row and
 * copy task are keyed on the clip, so the second run changes nothing.
 */
async function upsertClips(
  generationId: string,
  userId: string,
  job: ProviderJob,
  aspect: string,
): Promise<void> {
  const db = supabase();
  const clips = job.result?.clips ?? [];
  const projectId = await projectFor(generationId);

  const { data: existing } = await db
    .from("clips")
    .select("id, provider_clip_id")
    .eq("generation_id", generationId);
  const recorded = new Map(
    (existing ?? []).map((row) => [row.provider_clip_id, row.id]),
  );

  for (const [index, clip] of clips.entries()) {
    const rank = clip.rank ?? index + 1;
    const providerClipId = `clip-${rank}`;

    let clipId = recorded.get(providerClipId);

    if (!clipId) {
      const { data: inserted, error } = await db
        .from("clips")
        .insert({
          user_id: userId,
          generation_id: generationId,
          project_id: projectId,
          provider_clip_id: providerClipId,
          rank,
          score: clip.score ?? null,
          score_reason: clip.reason ?? null,
          title: clip.title ?? null,
          post_caption: clip.post_caption ?? null,
          transcript: clip.transcript ?? null,
          start_seconds: clip.start_s ?? null,
          end_seconds: clip.end_s ?? null,
          duration_seconds: clip.duration_s ?? null,
          // The frame the job was requested in. The provider does not report
          // a ratio per clip, and every clip in one job comes out of the same
          // request.
          aspect,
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
      clipId = inserted.id;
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
          clip_id: clipId,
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
            id: `${clipId}-${asset.kind}`,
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
          clipId,
          kind: asset.kind,
          providerUrl: asset.url,
          generationId,
        },
        idempotencyKey: `copy:${clipId}:${asset.kind}`,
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
      "id, user_id, idempotency_key, credits_reserved, provider_metadata, financially_settled, needs_reconciliation, source_video_id",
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

  // A job whose clips were locked by the provider, or whose files could not
  // all be copied, was flagged when that was recorded; the flag has to
  // survive settlement, not be overwritten by it.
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
      needs_reconciliation:
        Boolean(flagged) || generation.needs_reconciliation,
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
    .select(
      "id, user_id, idempotency_key, credits_reserved, source_video_id, provider_job_id, status",
    )
    .eq("id", generationId)
    .maybeSingle();

  if (!generation?.provider_job_id) return;
  if (generation.status === "completed" || generation.status === "failed") return;

  let job: ProviderJob;
  try {
    job = await getJob(generation.provider_job_id);
  } catch (error) {
    if (error instanceof ClipSdkError && error.status === 404) {
      // The provider has no record of the job: it expired before it
      // finished, or it is gone. No result will ever arrive, so the job ends
      // here and the reservation goes back rather than sitting in
      // "processing" for ever with the customer's credits held.
      await handleFailure(generation, {
        // Zybble's own code, not the provider's: the customer is told the
        // job ran past the processing window, which is what a missing job
        // means here.
        code: "JOB_EXPIRED",
        message: error.message,
        key: `${generation.idempotency_key}:lost`,
      });
      return;
    }
    throw error;
  }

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
  //
  // The key is the ten-minute window rather than the instant, so several
  // tasks watching the same job — the safety net from submission, the
  // sweep's, a retry — queue one next look between them instead of one each.
  await enqueue({
    type: "generation.reconcile",
    payload: { generationId },
    idempotencyKey: `reconcile:${generationId}:${Math.floor(Date.now() / 600_000)}`,
    runAt: new Date(Date.now() + 10 * 60_000),
    maxAttempts: 8,
  });
}
