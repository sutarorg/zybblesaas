import {
  claimTasks,
  completeTask,
  deferTask,
  failTask,
  TaskDeferred,
  type TaskRow,
} from "@/lib/queue/tasks";
import {
  abandonGeneration,
  copyAsset,
  finishGeneration,
  GenerationRejected,
  reconcileGeneration,
  recordProviderResult,
  settleGeneration,
  submitGeneration,
} from "@/lib/generation/orchestrator";
import { sendEmail } from "@/lib/mail/resend";
import { ClipSdkError, type ProviderJob } from "@/lib/clipsdk/client";
import { logServerError } from "@/lib/api/log";
import { cleanupAbandonedUpload } from "@/lib/storage/cleanup";
import { closeOrphanedOrder } from "@/lib/payments/reconcile";

/**
 * The queue worker.
 *
 * Video processing must not run synchronously inside a request a customer is
 * waiting on, and it must not depend on a browser tab being open — so the work
 * lives in the queue and this module drains it in batches.
 *
 * ### What runs here
 *
 * Vercel functions are for short orchestration, not long rendering. Every
 * task below is either a provider call, a database transaction or a file
 * copy with a bounded size. ClipSDK does the actual video work; nothing
 * here encodes anything.
 *
 * ### Who calls it
 *
 * Two callers, and they want different things:
 *
 *  - `POST /api/internal/worker`, under `CRON_SECRET`, on a schedule. It
 *    claims one batch and answers with what it did.
 *  - `kickWorker()` in `./kick`, after a request has queued work. It drains
 *    until the queue is empty or a time budget runs out, so a chain of quick
 *    tasks — copy the clips, finish the job, settle the credits — completes
 *    without waiting for the schedule.
 *
 * Claiming is atomic (`FOR UPDATE SKIP LOCKED`), so the two can run at the
 * same time without taking the same task.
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

export type TaskOutcome = {
  taskId: string;
  type: string;
  outcome: "succeeded" | "retrying" | "dead";
};

export type DrainResult = {
  workerId: string;
  /** How many tasks were claimed across every batch. */
  claimed: number;
  results: TaskOutcome[];
};

/**
 * Claims and runs tasks until the queue has nothing ready, a batch limit is
 * reached or the time budget runs out.
 *
 * With neither `maxBatches` nor `budgetMs`, one batch is claimed and the
 * call answers — which is what the scheduled worker wants. A kick passes a
 * budget instead and gets the whole chain, bounded by time rather than by a
 * count.
 *
 * The budget is checked between batches, not inside one. A batch that is
 * already running is never cut short, because a task interrupted half way
 * stays locked until the reconciliation sweep reclaims it.
 */
export async function drainQueue(args: {
  batchSize: number;
  maxBatches?: number;
  budgetMs?: number;
}): Promise<DrainResult> {
  const workerId = `worker-${crypto.randomUUID().slice(0, 8)}`;
  // No batch limit and no budget would drain for ever, so a caller that
  // gives neither gets the scheduled worker's one batch.
  const maxBatches =
    args.maxBatches ??
    (args.budgetMs === undefined ? 1 : Number.POSITIVE_INFINITY);
  const deadline =
    args.budgetMs === undefined ? Infinity : Date.now() + args.budgetMs;

  const results: TaskOutcome[] = [];
  let claimed = 0;

  for (let batch = 0; batch < maxBatches; batch++) {
    if (batch > 0 && Date.now() >= deadline) break;

    const tasks = await claimTasks({ workerId, batchSize: args.batchSize });
    if (tasks.length === 0) break;

    claimed += tasks.length;
    for (const task of tasks) {
      const outcome = await runTask(task);
      results.push({ taskId: task.id, type: task.task_type, outcome });
    }
  }

  return { workerId, claimed, results };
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

      case "uploads.cleanup":
        await cleanupAbandonedUpload(String(payload.sourceVideoId));
        break;

      case "orders.reconcile":
        // The only thing queued under this type is an order that never got
        // a checkout session, from the reconciliation sweep.
        await closeOrphanedOrder(String(payload.orderId));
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

    logServerError("lib/queue/worker", error, {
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
