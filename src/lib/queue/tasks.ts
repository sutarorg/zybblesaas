import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import { logServerError } from "@/lib/api/log";

/**
 * The durable task queue.
 *
 * Backed by PostgreSQL rather than an external broker because the work here
 * moves money: a task that reserves credits must be able to commit in the
 * same transaction as the reservation. Splitting those across two systems
 * creates a window where one exists and the other does not.
 *
 * Claiming uses `FOR UPDATE SKIP LOCKED` (see `claim_tasks` in migration
 * 0006), so parallel workers take different rows without coordination and
 * without a distributed lock.
 */

export type TaskType =
  | "generation.submit"      // send the job to ClipSDK
  | "generation.processed"   // a webhook told us the job finished
  | "generation.copy_assets" // download provider outputs into R2
  | "generation.finish"      // complete a job once its files have landed
  | "generation.settle"      // settle the credit reservation
  | "generation.reconcile"   // check a stale job against the provider
  | "email.send"             // transactional email
  | "uploads.cleanup"        // remove abandoned uploads
  | "storage.delete"         // honour a deletion request
  | "orders.reconcile";      // find orders that never got a session

export type TaskRow = {
  id: string;
  task_type: string;
  payload: Json;
  status: string;
  attempts: number;
  max_attempts: number;
  last_error: string | null;
  idempotency_key: string | null;
  created_at: string;
};

/**
 * Thrown by a handler that has nothing to do yet.
 *
 * Not a failure: the work it depends on is still in progress. The worker
 * puts the task back without spending an attempt and without logging an
 * error, because "the files are still being copied" is the queue working as
 * intended, and an operator reading the log should not have to tell the two
 * apart.
 */
export class TaskDeferred extends Error {
  constructor(
    message: string,
    readonly delayMs = 15_000,
  ) {
    super(message);
    this.name = "TaskDeferred";
  }
}

export class QueueError extends Error {
  constructor(
    message: string,
    readonly kind: "conflict" | "unavailable",
  ) {
    super(message);
    this.name = "QueueError";
  }
}

/**
 * Adds a task.
 *
 * `idempotencyKey` is unique across the table. Enqueuing the same key twice
 * is not an error — it is a retry, and the original task is what runs. That
 * is what makes a webhook redelivery harmless at the queue layer as well as
 * at the handler layer.
 */
export async function enqueue(args: {
  type: TaskType;
  payload: Json;
  idempotencyKey: string;
  runAt?: Date;
  queue?: string;
  maxAttempts?: number;
}): Promise<{ id: string; alreadyExisted: boolean }> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("task_queue")
    .upsert(
      {
        task_type: args.type,
        payload: args.payload,
        idempotency_key: args.idempotencyKey,
        run_at: (args.runAt ?? new Date()).toISOString(),
        queue: args.queue ?? "default",
        max_attempts: args.maxAttempts ?? 5,
        status: "pending",
      },
      { onConflict: "idempotency_key", ignoreDuplicates: true },
    )
    .select("id")
    .maybeSingle();

  if (error) {
    logServerError("lib/queue/tasks", error, { stage: "enqueue" });
    throw new QueueError("The task could not be queued.", "unavailable");
  }

  if (!data) {
    // The row already existed, which is the retry case.
    const { data: existing } = await supabase
      .from("task_queue")
      .select("id")
      .eq("idempotency_key", args.idempotencyKey)
      .maybeSingle();

    return { id: existing?.id ?? "", alreadyExisted: true };
  }

  return { id: data.id, alreadyExisted: false };
}

/**
 * Takes the next batch of ready tasks for this worker.
 *
 * The heavy lifting is the SQL function: claiming happens in one statement,
 * so two workers cannot take the same row even when they poll at the same
 * instant.
 */
export async function claimTasks(args: {
  workerId: string;
  batchSize?: number;
  types?: TaskType[];
}): Promise<TaskRow[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("claim_tasks", {
    worker_id: args.workerId,
    batch_size: args.batchSize ?? 1,
    task_types: args.types ?? undefined,
  });

  if (error) {
    logServerError("lib/queue/tasks", error, { stage: "claim" });
    return [];
  }

  return (data ?? []) as TaskRow[];
}

export async function completeTask(
  taskId: string,
  result?: Json,
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("task_queue")
    .update({
      status: "succeeded",
      completed_at: new Date().toISOString(),
      locked_at: null,
      locked_by: null,
      last_error: null,
      payload: result ? ({ result } as Json) : undefined,
    })
    .eq("id", taskId);

  if (error) {
    logServerError("lib/queue/tasks", error, { taskId, stage: "complete" });
  }
}

/**
 * Records a failure and schedules the next attempt.
 *
 * Backoff is exponential with a floor, and a task that has used all its
 * attempts becomes `dead` rather than retrying for ever — a dead-letter
 * state a human has to look at, which is what the queue is meant to produce.
 *
 * `retryAfterMs` is a floor of its own: a provider that says when to come
 * back is believed, because retrying sooner only earns another refusal.
 */
export async function failTask(args: {
  taskId: string;
  error: string;
  attempts: number;
  maxAttempts: number;
  retryable?: boolean;
  retryAfterMs?: number;
}): Promise<"retrying" | "dead"> {
  const supabase = createAdminClient();
  const exhausted = args.attempts >= args.maxAttempts || args.retryable === false;
  const backoffMs = Math.min(30 * 60_000, 1000 * 2 ** Math.max(args.attempts - 1, 0));
  const delayMs = Math.max(
    backoffMs,
    Math.min(args.retryAfterMs ?? 0, 60 * 60_000),
  );

  const { error } = await supabase
    .from("task_queue")
    .update({
      status: exhausted ? "dead" : "pending",
      last_error: args.error.slice(0, 2000),
      locked_at: null,
      locked_by: null,
      ...(exhausted
        ? {}
        : {
            next_retry_at: new Date(Date.now() + delayMs).toISOString(),
            run_at: new Date(Date.now() + delayMs).toISOString(),
          }),
    })
    .eq("id", args.taskId);

  if (error) {
    logServerError("lib/queue/tasks", error, {
      taskId: args.taskId,
      stage: "fail",
    });
  }
  return exhausted ? "dead" : "retrying";
}

/**
 * Puts a task back for later without recording a failure.
 *
 * Claiming counted this run as an attempt; a deferral gives it back, so a
 * job that takes an hour to copy cannot exhaust a task that is only waiting.
 */
export async function deferTask(args: {
  taskId: string;
  attempts: number;
  delayMs: number;
  reason: string;
}): Promise<void> {
  const supabase = createAdminClient();
  const runAt = new Date(
    Date.now() + Math.min(Math.max(args.delayMs, 1000), 60 * 60_000),
  ).toISOString();

  const { error } = await supabase
    .from("task_queue")
    .update({
      status: "pending",
      attempts: Math.max(args.attempts - 1, 0),
      last_error: args.reason.slice(0, 2000),
      locked_at: null,
      locked_by: null,
      next_retry_at: runAt,
      run_at: runAt,
    })
    .eq("id", args.taskId);

  if (error) {
    logServerError("lib/queue/tasks", error, {
      taskId: args.taskId,
      stage: "defer",
    });
  }
}

export async function reclaimStaleTasks(): Promise<number> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("reclaim_stale_tasks");
  if (error) {
    logServerError("lib/queue/tasks", error, { stage: "reclaim" });
    return 0;
  }
  return typeof data === "number" ? data : 0;
}
