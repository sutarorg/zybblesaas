import { connection } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { claimTasks, completeTask, failTask, type TaskRow } from "@/lib/queue/tasks";
import { copyAsset, reconcileGeneration, recordProviderResult, settleGeneration, submitGeneration } from "@/lib/generation/orchestrator";
import { sendEmail } from "@/lib/mail/resend";
import type { ProviderJob } from "@/lib/clipsdk/client";

/**
 * The background worker.
 *
 * Called by a scheduler, never by a browser. Video processing must not run
 * synchronously inside a request a customer is waiting on, and it must not
 * depend on a browser tab being open — so the work lives in the queue and
 * this endpoint drains it in batches.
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
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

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
        if (payload.clipId) {
          await copyAsset({
            clipId: String(payload.clipId),
            kind: payload.kind as "video" | "poster" | "srt" | "vtt",
            providerUrl: String(payload.providerUrl),
            generationId: String(payload.generationId ?? ""),
          });
        }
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
    const message = error instanceof Error ? error.message : String(error);
    const retryable = !(error instanceof UnretryableError);

    console.error(`[worker] ${task.task_type} failed:`, message);

    return failTask({
      taskId: task.id,
      error: message,
      attempts: task.attempts,
      maxAttempts: task.max_attempts,
      retryable,
    });
  }
}

class UnretryableError extends Error {}

export async function GET() {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  return fail(405, "method_not_allowed", "Use POST.", {
    headers: { Allow: "POST" },
  });
}
