import { connection } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { claimTasks, completeTask, deferTask, failTask, TaskDeferred, type TaskRow } from "@/lib/queue/tasks";
import { abandonGeneration, copyAsset, finishGeneration, GenerationRejected, reconcileGeneration, recordProviderResult, settleGeneration, submitGeneration } from "@/lib/generation/orchestrator";
import { sendEmail } from "@/lib/mail/resend";
import { ClipSdkError, type ProviderJob } from "@/lib/clipsdk/client";
import { logServerError } from "@/lib/api/log";

/**
 * The background worker.
 *
 * Called by a scheduler, never by a browser. Video processing must not run
 * synchronously inside a request a customer is waiting on, and it must not
 * depend on a browser tab being open — so the work lives in the queue and
 * this endpoint drains it in batches.
 *
 * `POST` and `GET` are the same handler. Vercel Cron sends `GET`; an
 * external scheduler can send either.
 *
 * ### What runs here
 *
 * Vercel functions are for short orchestration, not long rendering. Every
 * task below is either a provider call, a database transaction or a file
 * copy with a bounded size. ClipSDK does the actual video work; nothing
 * here encodes anything.
 *
 * ### Authentication
 *
 * `CRON_SECRET`, compared in constant time. Without it anyone could drain
 * the queue or, worse, enqueue arbitrary work. It is checked before
 * anything else happens.
 *
 * ### Failure handling
 *
 * Each task is claimed atomically, so two workers never take the same one.
 * A failure schedules a retry with exponential backoff and a `dead` state
 * once attempts are exhausted — a dead-letter queue a human has to look at,
 * which is the point of tracking failures at all.
 *
 * A dead task is not always the end of the story. A job that could not be
 * sent to the provider has credits held against it and would otherwise sit
 * in "pending" for ever, so the generation is ended and its reservation
 * released before the worker moves on.
 *
 * A handler that is waiting for other work to finish says so with
 * `TaskDeferred`: the task is rescheduled without being counted as an
 * attempt, and nothing is logged as an error.
 */

function authorised(request: Request): boolean {
  const header = request.headers.get("authorization");
  const provided = header?.startsWith("Bearer ")
    ? header.slice("Bearer ".length).trim()
    : (request.headers.get("x-cron-secret") ?? "").trim();

  const secret = serverEnv().CRON_SECRET;
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);

  // Timing-safe comparison. A plain === would leak the secret's length and
  // prefix through response timing.
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(request: Request) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {

    if (!authorised(request)) {
      return fail(401, "unauthorised", "That request was not authorised.");
    }

    const url = new URL(request.url);
    const batchSize = Math.min(Number(url.searchParams.get("batch") ?? "5"), 25);
    const workerId = `worker-${crypto.randomUUID().slice(0, 8)}`;

    const tasks = await claimTasks({ workerId, batchSize });

    const results: Array<{
      taskId: string;
      type: string;
      outcome: "succeeded" | "retrying" | "dead";
    }> = [];

    for (const task of tasks) {
      const outcome = await runTask(task);
      results.push({ taskId: task.id, type: task.task_type, outcome });
    }

    return ok({
      workerId,
      claimed: tasks.length,
      results,
      // Said so the scheduler log is unambiguous about what it just did.
      ...(tasks.length === 0 ? { note: "The queue is empty." } : {}),
    });
  } catch (error) {
    return toResponse(error, "api/internal/worker");
  }
}

/**
 * Runs one task and records its outcome.
 *
 * Every handler is wrapped so a throw becomes a retry with a recorded
 * reason rather than an unhandled rejection that loses the task's state.
 */
async function runTask(
  task: TaskRow,
): Promise<"succeeded" | "retrying" | "dead"> {
  const payload = task.payload as Record<string, unknown>;

  try {
    switch (task.task_type) {
      case "generation.submit":
        await submitGeneration(String(payload.generationId));
        break;

      case "generation.processed": {
        const job = payload.job as ProviderJob;
        await recordProviderResult(
          String(payload.jobId),
          payload.event === "failed" ? "failed" : "succeeded",
          job,
        );
        break;
      }

      case "generation.copy_assets":
        await copyAsset({
          clipId: String(payload.clipId),
          kind: payload.kind as "video" | "poster" | "srt" | "vtt",
          providerUrl: String(payload.providerUrl),
          generationId: String(payload.generationId ?? ""),
        });
        break;

      case "generation.finish":
        await finishGeneration(String(payload.generationId));
        break;

      case "generation.settle":
        await settleGeneration(String(payload.generationId));
        break;

      case "generation.reconcile":
        await reconcileGeneration(String(payload.generationId));
        break;

      case "email.send": {
        const sent = await sendEmail({
          to: String(payload.to),
          subject: String(payload.subject),
          html: String(payload.html),
          text: String(payload.text),
          idempotencyKey: payload.idempotencyKey
            ? String(payload.idempotencyKey)
            : undefined,
        });
        // A delivery failure is a retry — Resend is a network call and
        // network calls fail.
        if (!sent.ok) throw new Error(sent.reason);
        break;
      }

      default:
        // An unknown task type is a bug, not a transient failure. It should
        // die immediately rather than retry five times.
        throw new UnretryableError(`Unknown task type "${task.task_type}"`);
    }

    await completeTask(task.id);
    return "succeeded";
  } catch (error) {
    if (error instanceof TaskDeferred) {
      // Nothing went wrong: the work this task depends on has not finished.
      // It runs again later, and no attempt is spent on the wait.
      await deferTask({
        taskId: task.id,
        attempts: task.attempts,
        delayMs: error.delayMs,
        reason: error.message,
      });
      return "retrying";
    }

    const message = error instanceof Error ? error.message : String(error);
    const retryable = !(
      error instanceof UnretryableError || error instanceof GenerationRejected
    );

    logServerError("api/internal/worker", error, {
      taskId: task.id,
      stage: task.task_type,
    });

    const outcome = await failTask({
      taskId: task.id,
      error: message,
      attempts: task.attempts,
      maxAttempts: task.max_attempts,
      retryable,
      // A rate limit comes with the provider's own "come back after" value.
      retryAfterMs:
        error instanceof ClipSdkError && error.retryAfterSeconds !== null
          ? error.retryAfterSeconds * 1000
          : undefined,
    });

    if (outcome === "dead" && task.task_type === "generation.submit") {
      await abandonGeneration(String(payload.generationId));
    }

    return outcome;
  }
}

class UnretryableError extends Error {}

/**
 * Vercel Cron invokes a scheduled path with `GET`, carrying
 * `Authorization: Bearer $CRON_SECRET`. Answering 405 meant a cron job
 * configured exactly as the deployment guide describes would fail every
 * time, so `GET` runs the same handler — under the same secret, compared in
 * constant time, before anything else happens.
 */
export const GET = POST;
