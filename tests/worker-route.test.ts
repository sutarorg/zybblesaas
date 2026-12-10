import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The scheduled worker's own entry point.
 *
 * `lib/queue/worker` is tested for what it does with a task; this is the
 * door it is reached through, and the door is the part a scheduler depends
 * on. Every scheduled run in production has failed, and the reason was
 * never visible from here, so the things that can be wrong with the door are
 * pinned: who gets in, how the secret may be sent, how large a batch may be
 * asked for, and what a caller is told.
 *
 * The worker itself is replaced. What is real is the route.
 */

const h = vi.hoisted(() => ({
  drainQueue: vi.fn(),
}));

vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/lib/env", () => ({
  cronSecret: () => "worker-secret",
}));
vi.mock("@/lib/queue/worker", () => ({ drainQueue: h.drainQueue }));
vi.mock("@/lib/api/log", () => ({
  logServerError: () => "ref-1",
  logServerWarning: () => {},
  newReference: () => "ref-1",
}));

const { GET, POST } = await import("@/app/api/internal/worker/route");

function call(
  handler: typeof POST,
  { authorization, cronSecret, query = "" }: {
    authorization?: string;
    cronSecret?: string;
    query?: string;
  } = {},
) {
  const headers: Record<string, string> = {};
  if (authorization) headers.authorization = authorization;
  if (cronSecret) headers["x-cron-secret"] = cronSecret;

  return handler(
    new Request(`https://zybble.com/api/internal/worker${query}`, {
      method: "POST",
      headers,
    }),
  );
}

async function body(response: Response) {
  return (await response.json()) as {
    ok: boolean;
    data?: { claimed: number; results: unknown[]; note?: string };
    error?: { code: string };
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  h.drainQueue.mockResolvedValue({
    workerId: "worker-abcd1234",
    claimed: 0,
    results: [],
  });
});

describe("who may call the worker", () => {
  it("refuses a caller with no secret, and claims nothing", async () => {
    const response = await call(POST);

    expect(response.status).toBe(401);
    expect(h.drainQueue).not.toHaveBeenCalled();
  });

  it("refuses a wrong secret", async () => {
    const response = await call(POST, { authorization: "Bearer nope" });

    expect(response.status).toBe(401);
    expect(h.drainQueue).not.toHaveBeenCalled();
  });

  it("refuses a wrong secret of the same length", async () => {
    // The length check passes, so this is the constant-time comparison's
    // own result rather than a short-circuit.
    const response = await call(POST, {
      authorization: "Bearer worker-secreT",
    });

    expect(response.status).toBe(401);
    expect(h.drainQueue).not.toHaveBeenCalled();
  });

  it("refuses a secret sent as a query parameter", async () => {
    const response = await call(POST, { query: "?secret=worker-secret" });

    expect(response.status).toBe(401);
    expect(h.drainQueue).not.toHaveBeenCalled();
  });

  it("accepts the secret as a bearer token", async () => {
    const response = await call(POST, { authorization: "Bearer worker-secret" });

    expect(response.status).toBe(200);
    expect(h.drainQueue).toHaveBeenCalledTimes(1);
  });

  it("accepts the secret in the x-cron-secret header", async () => {
    const response = await call(POST, { cronSecret: "worker-secret" });

    expect(response.status).toBe(200);
  });

  it("ignores a bearer token that is not a bearer token", async () => {
    const response = await call(POST, {
      authorization: "Basic worker-secret",
      cronSecret: "worker-secret",
    });

    // The header is present but is not a bearer token, so it is not read as
    // one; the explicit header is what authorises the call.
    expect(response.status).toBe(200);
  });

  it("answers GET the same way, because Vercel Cron sends GET", async () => {
    const refused = await call(GET);
    const accepted = await call(GET, { authorization: "Bearer worker-secret" });

    expect(refused.status).toBe(401);
    expect(accepted.status).toBe(200);
  });
});

describe("how much one visit claims", () => {
  it("claims five when nothing is asked for", async () => {
    await call(POST, { authorization: "Bearer worker-secret" });

    expect(h.drainQueue).toHaveBeenCalledWith({ batchSize: 5 });
  });

  it("claims what the scheduler asks for", async () => {
    await call(POST, { authorization: "Bearer worker-secret", query: "?batch=12" });

    expect(h.drainQueue).toHaveBeenCalledWith({ batchSize: 12 });
  });

  it("caps a batch at 25", async () => {
    await call(POST, { authorization: "Bearer worker-secret", query: "?batch=500" });

    expect(h.drainQueue).toHaveBeenCalledWith({ batchSize: 25 });
  });

  it("falls back to five for a batch that is not a number", async () => {
    // `Number("twelve")` is NaN, and NaN reaches the database as an
    // invalid integer — the whole visit would fail on a typo in a URL.
    await call(POST, { authorization: "Bearer worker-secret", query: "?batch=twelve" });

    expect(h.drainQueue).toHaveBeenCalledWith({ batchSize: 5 });
  });

  it("never claims fewer than one", async () => {
    await call(POST, { authorization: "Bearer worker-secret", query: "?batch=0" });
    await call(POST, { authorization: "Bearer worker-secret", query: "?batch=-3" });

    expect(h.drainQueue).toHaveBeenNthCalledWith(1, { batchSize: 1 });
    expect(h.drainQueue).toHaveBeenNthCalledWith(2, { batchSize: 1 });
  });

  it("takes a whole number of tasks", async () => {
    await call(POST, { authorization: "Bearer worker-secret", query: "?batch=7.9" });

    expect(h.drainQueue).toHaveBeenCalledWith({ batchSize: 7 });
  });

  it("runs one batch per visit, not a loop", async () => {
    // The loop belongs to a kick, which has a time budget. A scheduled
    // visit has the function's own limit and takes a single batch.
    await call(POST, { authorization: "Bearer worker-secret" });

    expect(h.drainQueue.mock.calls[0]).toHaveLength(1);
  });
});

describe("what the caller is told", () => {
  it("says the queue is empty when nothing was claimed", async () => {
    const response = await call(POST, { authorization: "Bearer worker-secret" });
    const json = await body(response);

    expect(json.ok).toBe(true);
    expect(json.data?.claimed).toBe(0);
    expect(json.data?.note).toBe("The queue is empty.");
  });

  it("returns what was done, and does not call an empty queue empty", async () => {
    h.drainQueue.mockResolvedValue({
      workerId: "worker-abcd1234",
      claimed: 1,
      results: [{ taskId: "t1", type: "generation.submit", outcome: "succeeded" }],
    });

    const response = await call(POST, { authorization: "Bearer worker-secret" });
    const json = await body(response);

    expect(json.data?.claimed).toBe(1);
    expect(json.data?.results).toHaveLength(1);
    expect(json.data?.note).toBeUndefined();
  });

  it("answers 500 with a reference when the queue itself fails", async () => {
    h.drainQueue.mockRejectedValue(new Error("connection reset"));

    const response = await call(POST, { authorization: "Bearer worker-secret" });
    const json = await body(response);

    expect(response.status).toBe(500);
    expect(json.error?.code).toBe("internal_error");
  });

  it("answers 503 when the environment is not configured", async () => {
    h.drainQueue.mockRejectedValue(
      new Error("[env] Missing required environment variable R2_ACCOUNT_ID"),
    );

    const response = await call(POST, { authorization: "Bearer worker-secret" });
    const json = await body(response);

    expect(response.status).toBe(503);
    expect(json.error?.code).toBe("not_configured");
  });
});
