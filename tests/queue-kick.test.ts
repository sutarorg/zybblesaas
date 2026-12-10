import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Kicking the queue from the request that queued the work.
 *
 * The scheduled worker is the backstop, not the thing a customer waits for.
 * `kickWorker()` schedules a drain with `after()`, so it runs once the
 * response has gone. These tests pin the three promises that makes: a kick
 * never reaches the caller as an error, a burst is one drain and not one
 * each, and a drain that fails is logged and leaves the queue to the next
 * run.
 *
 * The module keeps its throttle in module scope, so each test imports a
 * fresh copy of it.
 */

const h = vi.hoisted(() => ({
  after: vi.fn(),
  drainQueue: vi.fn(),
  logServerWarning: vi.fn(),
}));

vi.mock("next/server", () => ({ after: h.after }));
vi.mock("@/lib/queue/worker", () => ({ drainQueue: h.drainQueue }));
vi.mock("@/lib/api/log", () => ({ logServerWarning: h.logServerWarning }));

async function freshKick() {
  vi.resetModules();
  return (await import("@/lib/queue/kick")).kickWorker;
}

/** The callback the kick handed to `after()`. */
function scheduled() {
  return h.after.mock.calls[0]?.[0] as (() => Promise<void>) | undefined;
}

beforeEach(() => {
  vi.clearAllMocks();
  h.drainQueue.mockResolvedValue({ workerId: "worker-1", claimed: 0, results: [] });
});

describe("kickWorker", () => {
  it("drains the queue after the response, not during it", async () => {
    const kickWorker = await freshKick();

    kickWorker("generations.create");

    // Nothing has run yet: the drain is scheduled, and `after()` is what
    // decides when.
    expect(h.after).toHaveBeenCalledTimes(1);
    expect(h.drainQueue).not.toHaveBeenCalled();

    await scheduled()?.();

    expect(h.drainQueue).toHaveBeenCalledTimes(1);
    expect(h.drainQueue).toHaveBeenCalledWith(
      expect.objectContaining({ budgetMs: expect.any(Number) }),
    );
  });

  it("collapses a burst of kicks into one drain", async () => {
    const kickWorker = await freshKick();

    kickWorker("webhooks.clipsdk");
    kickWorker("webhooks.clipsdk");
    kickWorker("webhooks.dodo.receipt");

    expect(h.after).toHaveBeenCalledTimes(1);
  });

  it("allows another kick once the throttle window has passed", async () => {
    const kickWorker = await freshKick();
    const now = vi.spyOn(Date, "now");
    now.mockReturnValue(1_000_000);

    kickWorker("generations.create");
    now.mockReturnValue(1_000_500);
    kickWorker("generation.page");
    now.mockReturnValue(1_001_500);
    kickWorker("generation.page");

    expect(h.after).toHaveBeenCalledTimes(2);
    now.mockRestore();
  });

  it("does not throw when there is no request to schedule on", async () => {
    const kickWorker = await freshKick();
    h.after.mockImplementation(() => {
      throw new Error("after() was called outside a request scope");
    });

    expect(() => kickWorker("script")).not.toThrow();
    expect(h.drainQueue).not.toHaveBeenCalled();
    expect(h.logServerWarning).toHaveBeenCalledWith(
      "lib/queue/kick",
      expect.any(Error),
      { stage: "script" },
    );
  });

  it("does not spend the throttle on a kick that could not be scheduled", async () => {
    const kickWorker = await freshKick();
    h.after.mockImplementationOnce(() => {
      throw new Error("no request scope");
    });

    kickWorker("first");
    kickWorker("second");

    expect(h.after).toHaveBeenCalledTimes(2);
  });

  it("logs a drain that fails and leaves the tasks for the next run", async () => {
    const kickWorker = await freshKick();
    h.drainQueue.mockRejectedValueOnce(new Error("the queue is unreachable"));

    kickWorker("webhooks.clipsdk");
    await scheduled()?.();

    expect(h.logServerWarning).toHaveBeenCalledWith(
      "lib/queue/kick",
      expect.any(Error),
      { stage: "webhooks.clipsdk" },
    );
  });
});
