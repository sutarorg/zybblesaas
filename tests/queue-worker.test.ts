import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The queue worker: what it claims, when it stops, and what it records.
 *
 * The worker used to live inside the scheduled route, where none of this
 * could be tested without a request. It is a module now because two callers
 * use it — the schedule, which wants one batch, and a kick from the request
 * that queued the work, which wants the queue emptied — and the difference
 * between those two is the loop.
 *
 * Everything the worker talks to is replaced here: the queue, the generation
 * orchestrator, the mailer and the provider client. What is real is the
 * dispatch table, the retry and deferral rules, and the loop.
 */

const h = vi.hoisted(() => {
  class TaskDeferred extends Error {
    constructor(
      message: string,
      readonly delayMs = 15_000,
    ) {
      super(message);
      this.name = "TaskDeferred";
    }
  }

  class GenerationRejected extends Error {
    constructor(message: string) {
      super(message);
      this.name = "GenerationRejected";
    }
  }

  class ClipSdkError extends Error {
    constructor(
      readonly code: string,
      message: string,
      readonly status: number,
      readonly retryAfterSeconds: number | null = null,
    ) {
      super(message);
      this.name = "ClipSdkError";
    }
  }

  return {
    TaskDeferred,
    GenerationRejected,
    ClipSdkError,
    claimTasks: vi.fn(),
    completeTask: vi.fn(),
    deferTask: vi.fn(),
    failTask: vi.fn(),
    abandonGeneration: vi.fn(),
    copyAsset: vi.fn(),
    finishGeneration: vi.fn(),
    reconcileGeneration: vi.fn(),
    recordProviderResult: vi.fn(),
    settleGeneration: vi.fn(),
    submitGeneration: vi.fn(),
    sendEmail: vi.fn(),
    logServerError: vi.fn(),
    cleanupAbandonedUpload: vi.fn(),
    closeOrphanedOrder: vi.fn(),
  };
});

vi.mock("@/lib/queue/tasks", () => ({
  claimTasks: h.claimTasks,
  completeTask: h.completeTask,
  deferTask: h.deferTask,
  failTask: h.failTask,
  TaskDeferred: h.TaskDeferred,
}));

vi.mock("@/lib/generation/orchestrator", () => ({
  abandonGeneration: h.abandonGeneration,
  copyAsset: h.copyAsset,
  finishGeneration: h.finishGeneration,
  reconcileGeneration: h.reconcileGeneration,
  recordProviderResult: h.recordProviderResult,
  settleGeneration: h.settleGeneration,
  submitGeneration: h.submitGeneration,
  GenerationRejected: h.GenerationRejected,
}));

vi.mock("@/lib/mail/resend", () => ({ sendEmail: h.sendEmail }));

vi.mock("@/lib/clipsdk/client", () => ({ ClipSdkError: h.ClipSdkError }));

vi.mock("@/lib/api/log", () => ({ logServerError: h.logServerError }));

vi.mock("@/lib/storage/cleanup", () => ({
  cleanupAbandonedUpload: h.cleanupAbandonedUpload,
}));

vi.mock("@/lib/payments/reconcile", () => ({
  closeOrphanedOrder: h.closeOrphanedOrder,
}));

const { drainQueue } = await import("@/lib/queue/worker");

type Task = {
  id: string;
  task_type: string;
  payload: Record<string, unknown>;
  attempts: number;
  max_attempts: number;
};

function task(id: string, task_type: string, payload: Record<string, unknown> = {}): Task {
  return { id, task_type, payload, attempts: 1, max_attempts: 5 };
}

beforeEach(() => {
  vi.clearAllMocks();
  h.claimTasks.mockResolvedValue([]);
  h.completeTask.mockResolvedValue(undefined);
  h.deferTask.mockResolvedValue(undefined);
  h.failTask.mockResolvedValue("retrying");
  h.sendEmail.mockResolvedValue({ ok: true });
});

describe("drainQueue", () => {
  it("claims nothing when the queue is empty", async () => {
    const result = await drainQueue({ batchSize: 5 });

    expect(result.claimed).toBe(0);
    expect(result.results).toEqual([]);
    expect(h.claimTasks).toHaveBeenCalledTimes(1);
    expect(h.claimTasks).toHaveBeenCalledWith(
      expect.objectContaining({ batchSize: 5 }),
    );
  });

  it("runs one batch and answers, which is what the scheduled worker wants", async () => {
    h.claimTasks.mockResolvedValue([task("t1", "generation.finish", { generationId: "g1" })]);

    const result = await drainQueue({ batchSize: 25 });

    expect(result.claimed).toBe(1);
    expect(h.claimTasks).toHaveBeenCalledTimes(1);
    expect(h.finishGeneration).toHaveBeenCalledWith("g1");
    expect(h.completeTask).toHaveBeenCalledWith("t1");
    expect(result.results).toEqual([
      { taskId: "t1", type: "generation.finish", outcome: "succeeded" },
    ]);
  });

  it("keeps going until the queue has nothing ready", async () => {
    h.claimTasks
      .mockResolvedValueOnce([task("t1", "generation.copy_assets", { clipId: "c1", kind: "video", providerUrl: "https://cdn.test/1.mp4", generationId: "g1" })])
      .mockResolvedValueOnce([task("t2", "generation.finish", { generationId: "g1" })])
      .mockResolvedValueOnce([task("t3", "generation.settle", { generationId: "g1" })])
      .mockResolvedValue([]);

    const result = await drainQueue({ batchSize: 5, maxBatches: 10, budgetMs: 50_000 });

    expect(result.claimed).toBe(3);
    expect(h.claimTasks).toHaveBeenCalledTimes(4);
    expect(result.results.map((r) => r.outcome)).toEqual([
      "succeeded",
      "succeeded",
      "succeeded",
    ]);
    expect(h.copyAsset).toHaveBeenCalledWith({
      clipId: "c1",
      kind: "video",
      providerUrl: "https://cdn.test/1.mp4",
      generationId: "g1",
    });
    expect(h.settleGeneration).toHaveBeenCalledWith("g1");
  });

  it("stops at the batch limit even when work remains", async () => {
    h.claimTasks.mockResolvedValue([task("t", "generation.finish", { generationId: "g1" })]);

    const result = await drainQueue({ batchSize: 5, maxBatches: 2 });

    expect(result.claimed).toBe(2);
    expect(h.claimTasks).toHaveBeenCalledTimes(2);
  });

  it("keeps going until the budget runs out when no batch limit is given", async () => {
    const now = vi.spyOn(Date, "now");
    now.mockReturnValueOnce(1_000); // the deadline: now + 50_000
    now.mockReturnValue(60_000); // every later look is past it

    h.claimTasks.mockResolvedValue([task("t", "generation.finish", { generationId: "g1" })]);

    const result = await drainQueue({ batchSize: 5, budgetMs: 50_000 });

    expect(result.claimed).toBe(1);
    expect(h.claimTasks).toHaveBeenCalledTimes(1);
    now.mockRestore();
  });

  it("stops when the time budget has run out, and never before the first batch", async () => {
    h.claimTasks.mockResolvedValue([task("t", "generation.finish", { generationId: "g1" })]);

    const result = await drainQueue({ batchSize: 5, maxBatches: 10, budgetMs: 0 });

    // The first batch always runs: the work is already claimed by the time
    // the budget is looked at.
    expect(result.claimed).toBe(1);
    expect(h.claimTasks).toHaveBeenCalledTimes(1);
  });

  it("uses one worker id for every batch it claims", async () => {
    h.claimTasks
      .mockResolvedValueOnce([task("t1", "generation.finish", { generationId: "g1" })])
      .mockResolvedValue([]);

    await drainQueue({ batchSize: 5, maxBatches: 5 });

    const ids = h.claimTasks.mock.calls.map(([args]) => args.workerId);
    expect(new Set(ids).size).toBe(1);
    expect(ids[0]).toMatch(/^worker-[0-9a-f]{8}$/);
  });
});

describe("running a task", () => {
  async function run(t: Task) {
    h.claimTasks.mockResolvedValueOnce([t]).mockResolvedValue([]);
    const result = await drainQueue({ batchSize: 5 });
    return result.results[0];
  }

  it("sends a job to the provider", async () => {
    const outcome = await run(task("t1", "generation.submit", { generationId: "g1" }));

    expect(h.submitGeneration).toHaveBeenCalledWith("g1");
    expect(outcome.outcome).toBe("succeeded");
  });

  it("records a finished job, and a failed one as failed", async () => {
    await run(task("t1", "generation.processed", { jobId: "j1", event: "succeeded", job: { id: "j1" } }));
    expect(h.recordProviderResult).toHaveBeenLastCalledWith("j1", "succeeded", { id: "j1" });

    await run(task("t2", "generation.processed", { jobId: "j2", event: "failed", job: { id: "j2" } }));
    expect(h.recordProviderResult).toHaveBeenLastCalledWith("j2", "failed", { id: "j2" });
  });

  it("reconciles a job that never heard back", async () => {
    await run(task("t1", "generation.reconcile", { generationId: "g1" }));
    expect(h.reconcileGeneration).toHaveBeenCalledWith("g1");
  });

  it("releases an upload that was never completed", async () => {
    const outcome = await run(task("t1", "uploads.cleanup", { sourceVideoId: "src-1" }));

    expect(h.cleanupAbandonedUpload).toHaveBeenCalledWith("src-1");
    expect(outcome.outcome).toBe("succeeded");
  });

  it("closes an order that never got a checkout session", async () => {
    const outcome = await run(
      task("t1", "orders.reconcile", { orderId: "order-1", reason: "no_session" }),
    );

    expect(h.closeOrphanedOrder).toHaveBeenCalledWith("order-1");
    expect(outcome.outcome).toBe("succeeded");
  });

  it("sends an email, and retries when the mailer refuses", async () => {
    await run(task("t1", "email.send", { to: "a@example.test", subject: "s", html: "<p>h</p>", text: "t", idempotencyKey: "k" }));
    expect(h.sendEmail).toHaveBeenCalledWith({
      to: "a@example.test",
      subject: "s",
      html: "<p>h</p>",
      text: "t",
      idempotencyKey: "k",
    });
    expect(h.completeTask).toHaveBeenCalledWith("t1");

    h.sendEmail.mockResolvedValue({ ok: false, reason: "Resend said no." });
    const outcome = await run(task("t2", "email.send", { to: "a@example.test", subject: "s", html: "", text: "" }));
    expect(outcome.outcome).toBe("retrying");
    expect(h.failTask).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "t2", error: "Resend said no.", retryable: true }),
    );
  });

  it("puts a task that is waiting back without spending an attempt", async () => {
    h.copyAsset.mockRejectedValueOnce(new h.TaskDeferred("The files are still being copied.", 20_000));

    const outcome = await run(task("t1", "generation.copy_assets", { clipId: "c1", kind: "video", providerUrl: "u", generationId: "g1" }));

    expect(outcome.outcome).toBe("retrying");
    expect(h.deferTask).toHaveBeenCalledWith({
      taskId: "t1",
      attempts: 1,
      delayMs: 20_000,
      reason: "The files are still being copied.",
    });
    expect(h.failTask).not.toHaveBeenCalled();
    expect(h.completeTask).not.toHaveBeenCalled();
    // A deferral is not a failure, so it is not logged as one.
    expect(h.logServerError).not.toHaveBeenCalled();
  });

  it("believes a provider that says when to come back", async () => {
    h.submitGeneration.mockRejectedValueOnce(
      new h.ClipSdkError("RATE_LIMITED", "Slow down.", 429, 42),
    );

    const outcome = await run(task("t1", "generation.submit", { generationId: "g1" }));

    expect(outcome.outcome).toBe("retrying");
    expect(h.failTask).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "t1", retryable: true, retryAfterMs: 42_000 }),
    );
  });

  it("does not retry a job the provider refused outright", async () => {
    h.submitGeneration.mockRejectedValueOnce(new h.GenerationRejected("No speech in the file."));
    h.failTask.mockResolvedValueOnce("dead");

    const outcome = await run(task("t1", "generation.submit", { generationId: "g1" }));

    expect(h.failTask).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "t1", retryable: false }),
    );
    expect(outcome.outcome).toBe("dead");
    // A job that was never sent has credits held against it. They are
    // released before the worker moves on.
    expect(h.abandonGeneration).toHaveBeenCalledWith("g1");
  });

  it("kills an unknown task type at once instead of retrying it five times", async () => {
    h.failTask.mockResolvedValueOnce("dead");

    const outcome = await run(task("t1", "generation.teleport", {}));

    expect(outcome.outcome).toBe("dead");
    expect(h.failTask).toHaveBeenCalledWith(
      expect.objectContaining({
        taskId: "t1",
        error: 'Unknown task type "generation.teleport"',
        retryable: false,
      }),
    );
    expect(h.abandonGeneration).not.toHaveBeenCalled();
  });

  it("records why a task failed, without the task's payload", async () => {
    h.finishGeneration.mockRejectedValueOnce(new Error("storage unreachable"));

    await run(task("t1", "generation.finish", { generationId: "g1" }));

    expect(h.logServerError).toHaveBeenCalledWith(
      "lib/queue/worker",
      expect.any(Error),
      { taskId: "t1", stage: "generation.finish" },
    );
    expect(h.failTask).toHaveBeenCalledWith(
      expect.objectContaining({ error: "storage unreachable", attempts: 1, maxAttempts: 5 }),
    );
  });
});
