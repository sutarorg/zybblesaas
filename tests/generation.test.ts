import { beforeEach, describe, expect, it, vi } from "vitest";
import { ClipSdkError } from "@/lib/clipsdk/client";
import { TaskDeferred } from "@/lib/queue/tasks";

/**
 * Starting a generation, and what happens when it cannot be sent.
 *
 * The bug these tests were written around was an order: credits were
 * reserved for a generation that did not exist yet, and the ledger row that
 * records a reservation carries a foreign key to the generation. On a real
 * database every job therefore failed at the reservation, and the release
 * that was meant to undo it had nothing to undo.
 *
 * The fake database below enforces that key, so the first test fails against
 * the old order and passes against the new one. The rest pin the promises
 * the pipeline makes when a job cannot start or cannot be sent: nothing is
 * left held, nothing is left pending, and a provider that says "no" is
 * believed the first time.
 */

type Row = Record<string, unknown>;

type Op = {
  table: string;
  op: "select" | "insert" | "update" | "delete";
  patch?: Row;
  /** A count-only select: rows are not returned, only how many match. */
  head?: boolean;
};

/** Reads a column, or a text field inside a JSON column (`payload->>key`). */
function valueAt(row: Row, column: string): unknown {
  const arrow = column.indexOf("->>");
  if (arrow < 0) return row[column];
  const container = row[column.slice(0, arrow)] as Record<string, unknown> | null;
  const value = container?.[column.slice(arrow + 3)];
  if (value === undefined || value === null) return null;
  return typeof value === "string" ? value : JSON.stringify(value);
}

function makeDb(initial: Record<string, Row[]>) {
  const tables: Record<string, Row[]> = structuredClone(initial);
  const ops: Op[] = [];
  /**
   * Set to make a write fail, as a database would: `failNext["table.op"]`
   * fails the next one, `failNext["table.op#2"]` the second.
   */
  const failNext: Record<string, string> = {};
  const counts: Record<string, number> = {};

  const db = {
    tables,
    ops,
    failNext,
    from(table: string) {
      const rows = (tables[table] ??= []);
      const state: Op = { table, op: "select" };
      const filters: Array<(row: Row) => boolean> = [];

      const run = (): {
        data: unknown;
        error: { message: string } | null;
        count?: number;
      } => {
        ops.push(state);
        const key = `${table}.${state.op}`;
        counts[key] = (counts[key] ?? 0) + 1;
        const failure = failNext[key] ?? failNext[`${key}#${counts[key]}`];
        if (failure) {
          delete failNext[key];
          delete failNext[`${key}#${counts[key]}`];
          return { data: null, error: { message: failure } };
        }

        const matches = () => rows.filter((row) => filters.every((f) => f(row)));

        if (state.op === "insert") {
          // The primary key's default, as the database has it.
          const row = { id: crypto.randomUUID(), ...state.patch };
          rows.push(row);
          return { data: row, error: null };
        }
        if (state.op === "update") {
          const updated = matches();
          for (const row of updated) Object.assign(row, state.patch);
          return { data: updated, error: null };
        }
        if (state.op === "delete") {
          const doomed = matches();
          tables[table] = rows.filter((row) => !doomed.includes(row));
          return { data: doomed, error: null };
        }
        if (state.head) {
          return { data: null, error: null, count: matches().length };
        }
        // Copies, as a query returns them: nothing the caller holds is the
        // row itself, so a later write is not visible through it.
        return { data: matches().map((row) => ({ ...row })), error: null };
      };

      const builder = {
        select: (
          _columns?: string,
          options?: { count?: string; head?: boolean },
        ) => {
          state.head = Boolean(options?.head);
          return builder;
        },
        insert: (row: Row) => {
          state.op = "insert";
          state.patch = row;
          return builder;
        },
        update: (patch: Row) => {
          state.op = "update";
          state.patch = patch;
          return builder;
        },
        delete: () => {
          state.op = "delete";
          return builder;
        },
        eq: (column: string, value: unknown) => {
          filters.push((row) => valueAt(row, column) === value);
          return builder;
        },
        is: (column: string, value: unknown) => {
          filters.push((row) => (valueAt(row, column) ?? null) === value);
          return builder;
        },
        in: (column: string, values: readonly unknown[]) => {
          filters.push((row) => values.includes(valueAt(row, column)));
          return builder;
        },
        upsert: (row: Row, options: { onConflict?: string; ignoreDuplicates?: boolean } = {}) => {
          state.op = "insert";
          state.patch = row;
          const conflict = (options.onConflict ?? "").split(",").map((c) => c.trim());
          const existing = rows.find((candidate) =>
            conflict.every((column) => candidate[column] === row[column]),
          );
          if (existing && options.ignoreDuplicates) {
            state.op = "select";
            state.patch = undefined;
            return Promise.resolve({ data: [existing], error: null });
          }
          if (existing) Object.assign(existing, row);
          else rows.push({ id: crypto.randomUUID(), ...row });
          return Promise.resolve({ data: [row], error: null });
        },
        maybeSingle: async () => {
          const result = run();
          const data = Array.isArray(result.data)
            ? (result.data as Row[])
            : result.data
              ? [result.data as Row]
              : null;
          return { data: data?.[0] ?? null, error: result.error };
        },
        then: (
          resolve: (value: { data: unknown; error: { message: string } | null }) => unknown,
          reject: (reason: unknown) => unknown,
        ) => Promise.resolve().then(() => resolve(run()), reject),
      };
      return builder;
    },
  };
  return db;
}

const USER = "11111111-1111-4111-8111-111111111111";
const PROJECT = "aaaaaaaa-1111-4111-8111-111111111111";
const SOURCE = "bbbbbbbb-1111-4111-8111-111111111111";
const GENERATION = "cccccccc-1111-4111-8111-111111111111";
const EARLIER = "cccccccc-2222-4222-8222-222222222222";
const EARLIER_JOB = "job_abcdefghijklmnopqrst";

const ACCEPTED = {
  kind: "accepted",
  job: { id: "job_1", op: "clips", status: "queued", stage: null, created_at: "", poll_url: "" },
  retryAfterSeconds: 5,
};

const PARAMS = {
  clips: 5,
  minSeconds: 20,
  maxSeconds: 60,
  aspect: "9:16",
  reframe: "auto",
  captions: true,
  captionsCustomised: false,
  captionPreset: "bold",
  captionStyle: {},
  bleep: false,
  language: "",
  prompt: "",
  firstSeconds: null,
} as never;

function seed(overrides: Row = {}) {
  return {
    generations: [
      {
        id: GENERATION,
        user_id: USER,
        source_video_id: SOURCE,
        idempotency_key: `gen:${GENERATION}`,
        status: "pending",
        params: PARAMS,
        credits_reserved: 14,
        provider_job_id: null,
        provider_metadata: {},
        financially_settled: false,
        ...overrides,
      },
    ],
    source_videos: [
      { id: SOURCE, r2_object_key: "private/source.mp4", original_filename: "episode.mp4" },
    ],
    profiles: [{ id: USER, email: "qa@example.com" }],
  };
}

/** What the database holds before a customer has started any job. */
function empty() {
  return { ...seed(), generations: [] };
}

let db: ReturnType<typeof makeDb>;

const reserveCredits = vi.fn();
const releaseCredits = vi.fn();
const settleCredits = vi.fn();
const enqueue = vi.fn();
const createClips = vi.fn();
const presignProviderRead = vi.fn();

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => db,
}));

vi.mock("@/lib/credits/ledger", () => ({
  reserveCredits: (...args: unknown[]) => reserveCredits(...args),
  releaseCredits: (...args: unknown[]) => releaseCredits(...args),
  settleCredits: (...args: unknown[]) => settleCredits(...args),
  sourceMinutesThisUtcMonth: vi.fn(async () => 0),
}));

vi.mock("@/lib/queue/tasks", async (importOriginal) => {
  // Only the queue is faked. `TaskDeferred` is a plain class and the real
  // one is what the waits below must be instances of.
  const actual = await importOriginal<typeof import("@/lib/queue/tasks")>();
  return { ...actual, enqueue: (...args: unknown[]) => enqueue(...args) };
});

vi.mock("@/lib/storage/r2", () => ({
  presignProviderRead: (...args: unknown[]) => presignProviderRead(...args),
  putPrivateObject: vi.fn(),
  privateKey: () => "key",
  contentTypeFor: () => "video/mp4",
  extensionFor: () => "mp4",
}));

vi.mock("@/lib/clipsdk/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/clipsdk/client")>();
  return {
    ...actual,
    createClips: (...args: unknown[]) => createClips(...args),
    getJob: vi.fn(),
    downloadAsset: vi.fn(),
  };
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  db = makeDb(seed());
  reserveCredits.mockResolvedValue({ ok: true, data: { reserved: 14 } });
  releaseCredits.mockResolvedValue({ ok: true, data: { released: 14 } });
  settleCredits.mockResolvedValue({ ok: true, data: { charged: 0, released: 14 } });
  enqueue.mockResolvedValue({ id: "task", alreadyExisted: false });
  presignProviderRead.mockImplementation(async ({ objectKey }: { objectKey: string }) =>
    `https://r2.example/${objectKey}?sig=${Math.random().toString(36).slice(2)}`,
  );
});

describe("starting a generation", () => {
  beforeEach(() => {
    db = makeDb(empty());
  });

  it("creates the generation before it reserves credits", async () => {
    const { startGeneration } = await import("@/lib/generation/orchestrator");

    // The database's rule, applied where the application cannot avoid it.
    reserveCredits.mockImplementation(
      async ({ generationId }: { generationId: string }) => {
        const exists = db.tables.generations.some((row) => row.id === generationId);
        return exists
          ? { ok: true, data: { reserved: 14 } }
          : {
              ok: false,
              reason: "The credit reservation could not be made.",
              refused: false,
            };
      },
    );

    const started = await startGeneration({
      userId: USER,
      projectId: PROJECT,
      sourceVideoId: SOURCE,
      params: PARAMS,
      estimatedDurationSeconds: 65,
      estimatedCredits: 14,
    });

    expect(started).toMatchObject({ ok: true, reserved: 14 });
    const inserted = db.ops.find((op) => op.table === "generations" && op.op === "insert");
    expect(inserted).toBeDefined();
    expect(reserveCredits).toHaveBeenCalledTimes(1);
    expect(enqueue).toHaveBeenCalledWith(
      expect.objectContaining({ type: "generation.submit" }),
    );
  });

  it("records which earlier job a follow-up re-uses", async () => {
    const { startGeneration } = await import("@/lib/generation/orchestrator");

    const started = await startGeneration({
      userId: USER,
      projectId: PROJECT,
      sourceVideoId: SOURCE,
      params: PARAMS,
      estimatedDurationSeconds: 600,
      estimatedCredits: 14,
      from: { generationId: EARLIER, providerJobId: EARLIER_JOB },
    });

    expect(started.ok).toBe(true);
    expect(db.tables.generations[0]).toMatchObject({
      from_generation_id: EARLIER,
      from_provider_job_id: EARLIER_JOB,
    });
  });

  it("removes the row when the balance will not cover it", async () => {
    const { startGeneration } = await import("@/lib/generation/orchestrator");
    reserveCredits.mockResolvedValue({
      ok: false,
      reason: "Insufficient available credits.",
      refused: true,
    });

    const started = await startGeneration({
      userId: USER,
      projectId: PROJECT,
      sourceVideoId: SOURCE,
      params: PARAMS,
      estimatedDurationSeconds: 65,
      estimatedCredits: 14,
    });

    expect(started).toMatchObject({ ok: false, code: "insufficient_credits" });
    expect(db.tables.generations).toHaveLength(0);
    // Nothing was held, so there is nothing to give back and nothing to run.
    expect(releaseCredits).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
  });

  it("reports a reservation that failed for any other reason as an error", async () => {
    const { startGeneration } = await import("@/lib/generation/orchestrator");
    reserveCredits.mockResolvedValue({
      ok: false,
      reason: "The credit reservation could not be made.",
      refused: false,
    });

    const started = await startGeneration({
      userId: USER,
      projectId: PROJECT,
      sourceVideoId: SOURCE,
      params: PARAMS,
      estimatedDurationSeconds: 65,
      estimatedCredits: 14,
    });

    // Not a 402: the customer cannot fix this by topping up.
    expect(started).toMatchObject({ ok: false, code: "error" });
    expect(db.tables.generations).toHaveLength(0);
  });

  it("gives the credits back and removes the row when the task cannot be queued", async () => {
    const { startGeneration } = await import("@/lib/generation/orchestrator");
    enqueue.mockRejectedValue(new Error("The task could not be queued."));

    const started = await startGeneration({
      userId: USER,
      projectId: PROJECT,
      sourceVideoId: SOURCE,
      params: PARAMS,
      estimatedDurationSeconds: 65,
      estimatedCredits: 14,
    });

    expect(started).toMatchObject({ ok: false, code: "error" });
    expect(releaseCredits).toHaveBeenCalledWith(
      expect.objectContaining({ generationId: expect.any(String), amount: 14 }),
    );
    expect(db.tables.generations).toHaveLength(0);
  });

  it("keeps the row and flags it when the credits cannot be given back", async () => {
    const { startGeneration } = await import("@/lib/generation/orchestrator");
    enqueue.mockRejectedValue(new Error("The task could not be queued."));
    releaseCredits.mockResolvedValue({ ok: false, reason: "Could not release." });

    const started = await startGeneration({
      userId: USER,
      projectId: PROJECT,
      sourceVideoId: SOURCE,
      params: PARAMS,
      estimatedDurationSeconds: 65,
      estimatedCredits: 14,
    });

    expect(started).toMatchObject({ ok: false, code: "error" });
    // The row is the only record of the hold, so it stays — flagged.
    expect(db.tables.generations).toHaveLength(1);
    expect(db.tables.generations[0].needs_reconciliation).toBe(true);
  });
});

describe("sending a generation to the provider", () => {
  it("asks the provider to answer without waiting", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    const { createClips: realCreateClips } = await vi.importActual<
      typeof import("@/lib/clipsdk/client")
    >("@/lib/clipsdk/client");

    // The real function, with only the network replaced, so the header it
    // sends is what is asserted.
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify({ job: { id: "job_1", status: "queued" } }), {
          status: 202,
          headers: { "Content-Type": "application/json" },
        }),
      );
    createClips.mockImplementation((input, key) => realCreateClips(input, key));

    await submitGeneration(GENERATION);

    const [, init] = fetchSpy.mock.calls[0];
    expect((init?.headers as Record<string, string>).Prefer).toBe("respond-async");
    fetchSpy.mockRestore();
  });

  it("sends the same source URL on a retry", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    createClips.mockRejectedValueOnce(
      new ClipSdkError("INTERNAL", "Something broke.", 500),
    );
    createClips.mockResolvedValueOnce({
      kind: "accepted",
      job: { id: "job_1", op: "clips", status: "queued", stage: null, created_at: "", poll_url: "" },
      retryAfterSeconds: 5,
    });

    await expect(submitGeneration(GENERATION)).rejects.toThrow("Something broke.");
    await submitGeneration(GENERATION);

    // A fresh signature would be a different body under the same key, and
    // the provider answers that with a conflict instead of the first job.
    expect(presignProviderRead).toHaveBeenCalledTimes(1);
    expect(createClips.mock.calls[0][0]).toEqual(createClips.mock.calls[1][0]);
    expect(createClips.mock.calls[0][1]).toBe(`gen:${GENERATION}`);
    expect(db.tables.generations[0].provider_job_id).toBe("job_1");
    expect(db.tables.generations[0].status).toBe("queued");
  });

  it("names the earlier job for a follow-up, and sends no video", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    db.tables.generations[0].from_provider_job_id = EARLIER_JOB;
    createClips.mockResolvedValue(ACCEPTED);

    await submitGeneration(GENERATION);

    const [request] = createClips.mock.calls[0];
    expect(request.from_job).toBe(EARLIER_JOB);
    expect(request).not.toHaveProperty("video_url");
    // The headline and the 1.5× tier are gone from the product, so they
    // are gone from every request the pipeline sends.
    expect(request.hook).toBe(false);
    expect(request.quality).toBe("standard");
    // Nothing is signed, because nothing of ours is sent.
    expect(presignProviderRead).not.toHaveBeenCalled();
    expect(db.tables.generations[0].provider_job_id).toBe("job_1");
  });

  it("sends the link itself for a video imported from a link", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    db.tables.source_videos[0] = {
      id: SOURCE,
      r2_object_key: null,
      original_filename: "YouTube video",
      source_type: "url",
      source_url: "https://www.youtube.com/watch?v=abc",
    };
    createClips.mockRejectedValueOnce(
      new ClipSdkError("INTERNAL", "Something broke.", 500),
    );
    createClips.mockResolvedValueOnce(ACCEPTED);

    await expect(submitGeneration(GENERATION)).rejects.toThrow("Something broke.");
    await submitGeneration(GENERATION);

    expect(presignProviderRead).not.toHaveBeenCalled();
    expect(createClips.mock.calls[0][0].video_url).toBe(
      "https://www.youtube.com/watch?v=abc",
    );
    // The link is the same on every attempt, so the key returns the first job.
    expect(createClips.mock.calls[0][0]).toEqual(createClips.mock.calls[1][0]);
    expect(db.tables.generations[0].provider_job_id).toBe("job_1");
  });

  it("gives a follow-up the provider would not take its own reason", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    db.tables.generations[0].from_provider_job_id = EARLIER_JOB;
    createClips.mockRejectedValue(
      new ClipSdkError("INVALID_REQUEST", "Unknown from_job.", 400),
    );

    await expect(submitGeneration(GENERATION)).rejects.toThrow(
      "ClipSDK refused the job",
    );

    const generation = db.tables.generations[0];
    // Not "the settings were wrong": the video is still in our storage, and
    // a new job from the file is what works.
    expect(generation.provider_error_code).toBe("FOLLOW_UP_REFUSED");
    expect(generation.financially_settled).toBe(true);
    expect(generation.needs_reconciliation).toBeFalsy();
    expect(releaseCredits).toHaveBeenCalledWith(
      expect.objectContaining({ generationId: GENERATION, amount: 14 }),
    );
  });

  it("does not flag a follow-up refused because the earlier job has not finished", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    db.tables.generations[0].from_provider_job_id = EARLIER_JOB;
    createClips.mockRejectedValue(
      new ClipSdkError("JOB_NOT_SUCCEEDED", "from_job is still running.", 409),
    );

    await expect(submitGeneration(GENERATION)).rejects.toThrow(
      "ClipSDK refused the job",
    );

    const generation = db.tables.generations[0];
    expect(generation.provider_error_code).toBe("FOLLOW_UP_REFUSED");
    // Nothing ran, so there is no unmatched job for a person to look for.
    expect(generation.needs_reconciliation).toBeFalsy();
  });

  it("does not send anything when the source URL could not be stored", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    db.failNext["generations.update"] = "connection reset";

    await expect(submitGeneration(GENERATION)).rejects.toThrow(
      "The source URL for the provider could not be stored.",
    );
    expect(createClips).not.toHaveBeenCalled();
  });

  it("ends the job when the provider refuses it for want of credit", async () => {
    const { submitGeneration, GenerationRejected } = await import(
      "@/lib/generation/orchestrator"
    );
    createClips.mockRejectedValue(
      new ClipSdkError(
        "PAYMENT_REQUIRED",
        "No credit on this account.",
        402,
        null,
        [],
        "https://clipsdk.com/billing?session=secret",
      ),
    );

    const rejection = submitGeneration(GENERATION);
    await expect(rejection).rejects.toBeInstanceOf(GenerationRejected);

    const generation = db.tables.generations[0];
    expect(generation.status).toBe("failed");
    // A 402 is our processing account, not the customer's video or
    // settings, so it gets its own reason.
    expect(generation.provider_error_code).toBe("PROVIDER_UNAVAILABLE");
    expect(generation.financially_settled).toBe(true);
    expect(releaseCredits).toHaveBeenCalledWith(
      expect.objectContaining({ generationId: GENERATION, amount: 14 }),
    );
    // The customer is told, and no reconcile task is queued for a job that
    // does not exist.
    const queued = enqueue.mock.calls.map(([task]) => task.type);
    expect(queued).toEqual(["email.send"]);
    const email = enqueue.mock.calls[0][0].payload;
    expect(email.to).toBe("qa@example.com");
    expect(email.text).toContain("not taking new jobs right now");
    expect(email.text).not.toContain("No credit on this account");
    // The provider's top-up address is for the operator, and its query
    // string never reaches a log.
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls);
    expect(logged).toContain("https://clipsdk.com/billing");
    expect(logged).not.toContain("secret");
  });

  it("ends the job when it could not be sent at all", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    createClips.mockRejectedValue(
      new ClipSdkError("UNAUTHORIZED", "Bad key.", 401),
    );

    await expect(submitGeneration(GENERATION)).rejects.toThrow(
      "ClipSDK refused the job",
    );
    expect(db.tables.generations[0].provider_error_code).toBe("NOT_STARTED");
  });

  it("records settings the provider would not accept as their own failure", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    createClips.mockRejectedValue(
      new ClipSdkError("BAD_REQUEST", "clips must be <= 20", 400),
    );

    await expect(submitGeneration(GENERATION)).rejects.toThrow("ClipSDK refused the job");
    expect(db.tables.generations[0].provider_error_code).toBe("NOT_ACCEPTED");
    expect(db.tables.generations[0].needs_reconciliation).toBeFalsy();
  });

  it("flags a conflict, where a job may exist that we never received", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    createClips.mockRejectedValue(
      new ClipSdkError("IDEMPOTENCY_CONFLICT", "Different body.", 409),
    );

    await expect(submitGeneration(GENERATION)).rejects.toThrow("ClipSDK refused the job");
    expect(db.tables.generations[0].needs_reconciliation).toBe(true);
  });

  it("leaves a rate limit for the queue to retry", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    createClips.mockRejectedValue(
      new ClipSdkError("RATE_LIMITED", "Too many jobs.", 429, 30),
    );

    await expect(submitGeneration(GENERATION)).rejects.toBeInstanceOf(ClipSdkError);
    expect(db.tables.generations[0].status).toBe("pending");
    expect(releaseCredits).not.toHaveBeenCalled();
  });

  it("retries when the provider's job could not be recorded", async () => {
    const { submitGeneration } = await import("@/lib/generation/orchestrator");
    createClips.mockResolvedValue({
      kind: "accepted",
      job: { id: "job_1", op: "clips", status: "queued", stage: null, created_at: "", poll_url: "" },
      retryAfterSeconds: 5,
    });
    // The URL is stored first, then the job id is written; fail the second.
    db.failNext["generations.update#2"] = "read only";

    await expect(submitGeneration(GENERATION)).rejects.toThrow(
      "The provider job could not be recorded.",
    );
    expect(db.tables.generations[0].provider_job_id).toBeNull();
    // No "started" email and no reconcile task: neither would be true.
    expect(enqueue).not.toHaveBeenCalled();

    // The retry sends the same request under the same key, so the provider
    // returns this job rather than starting a second one.
    await submitGeneration(GENERATION);
    expect(createClips).toHaveBeenCalledTimes(2);
    expect(createClips.mock.calls[0]).toEqual(createClips.mock.calls[1]);
    expect(db.tables.generations[0].provider_job_id).toBe("job_1");
  });
});

describe("abandoning a generation that could not be sent", () => {
  it("ends it, releases the hold and flags it when a job may exist", async () => {
    const { abandonGeneration } = await import("@/lib/generation/orchestrator");
    db.tables.generations[0].provider_metadata = {
      submit: { sourceUrl: "https://r2.example/x", expiresAt: new Date(Date.now() + 3600_000).toISOString() },
    };

    await abandonGeneration(GENERATION);

    const generation = db.tables.generations[0];
    expect(generation.status).toBe("failed");
    expect(generation.provider_error_code).toBe("NOT_STARTED");
    expect(generation.needs_reconciliation).toBe(true);
    expect(releaseCredits).toHaveBeenCalledTimes(1);
  });

  it("flags a follow-up, whose request is complete as soon as it is built", async () => {
    const { abandonGeneration } = await import("@/lib/generation/orchestrator");
    db.tables.generations[0].from_provider_job_id = EARLIER_JOB;

    await abandonGeneration(GENERATION);

    expect(db.tables.generations[0].needs_reconciliation).toBe(true);
  });

  it("does not flag it when the provider was never called", async () => {
    const { abandonGeneration } = await import("@/lib/generation/orchestrator");

    await abandonGeneration(GENERATION);

    expect(db.tables.generations[0].status).toBe("failed");
    expect(db.tables.generations[0].needs_reconciliation).toBeFalsy();
  });

  it("leaves a job that reached the provider alone", async () => {
    const { abandonGeneration } = await import("@/lib/generation/orchestrator");
    db.tables.generations[0].provider_job_id = "job_1";
    db.tables.generations[0].status = "queued";

    await abandonGeneration(GENERATION);

    expect(db.tables.generations[0].status).toBe("queued");
    expect(releaseCredits).not.toHaveBeenCalled();
  });

  it("does nothing twice", async () => {
    const { abandonGeneration } = await import("@/lib/generation/orchestrator");

    await abandonGeneration(GENERATION);
    await abandonGeneration(GENERATION);

    expect(releaseCredits).toHaveBeenCalledTimes(1);
  });
});

describe("recording a finished job", () => {
  const JOB = {
    id: "job_1",
    op: "clips",
    status: "succeeded",
    stage: null,
    created_at: "2026-12-03T00:00:00Z",
    finished_at: "2026-12-03T00:10:00Z",
    result: {
      source: { duration_s: 600, language: "en", speakers: 2 },
      clips: [1, 2, 3].map((rank) => ({
        rank,
        score: 90,
        title: `Clip ${rank}`,
        reason: "A moment.",
        start_s: 0,
        end_s: 30,
        duration_s: 30,
        transcript: null,
        post_caption: null,
        video: `https://cdn.example/${rank}.mp4`,
        poster: `https://cdn.example/${rank}.jpg`,
        srt: `https://cdn.example/${rank}.srt`,
        vtt: null,
      })),
      locked: null,
    },
    usage: { source_minutes: 10, clips: 3, output_seconds: 90 },
    pricing: { basis: "source_minutes", reason: null, quality_multiplier: 1 },
    error: null,
    poll_url: "https://api.clipsdk.com/v1/jobs/job_1",
  } as never;

  beforeEach(() => {
    db = makeDb(
      seed({
        provider_job_id: "job_1",
        status: "queued",
        project_id: PROJECT,
        params: { ...(PARAMS as object), aspect: "4:5" },
      }),
    );
  });

  it("stores the clips in the frame the job was requested in", async () => {
    const { recordProviderResult } = await import("@/lib/generation/orchestrator");

    await recordProviderResult("job_1", "succeeded", JOB);

    expect(db.tables.clips).toHaveLength(3);
    expect(db.tables.clips.map((clip) => clip.aspect)).toEqual(["4:5", "4:5", "4:5"]);
    expect(db.tables.generations[0]).toMatchObject({
      status: "copying",
      clip_count: 3,
      source_duration_seconds: 600,
    });
    // One copy task per file, and one task to complete the job.
    const tasks = enqueue.mock.calls.map(([task]) => task.type);
    expect(tasks.filter((type) => type === "generation.copy_assets")).toHaveLength(9);
    expect(tasks.filter((type) => type === "generation.finish")).toHaveLength(1);
  });

  it("keeps what the submission recorded alongside the result", async () => {
    const { recordProviderResult } = await import("@/lib/generation/orchestrator");
    // The provider's own creation time is what a follow-up's seven days are
    // counted from, so recording the result must not drop it.
    db.tables.generations[0].provider_metadata = {
      created_at: "2026-12-03T00:00:00Z",
    };

    await recordProviderResult("job_1", "succeeded", JOB);

    expect(db.tables.generations[0].provider_metadata).toMatchObject({
      created_at: "2026-12-03T00:00:00Z",
      usage: { sourceMinutes: 10, clips: 3, outputSeconds: 90 },
    });
  });

  it("records the same result once when it arrives twice", async () => {
    const { recordProviderResult } = await import("@/lib/generation/orchestrator");

    await recordProviderResult("job_1", "succeeded", JOB);
    const first = enqueue.mock.calls.map(([task]) => task.idempotencyKey);
    await recordProviderResult("job_1", "succeeded", JOB);

    expect(db.tables.clips).toHaveLength(3);
    expect(db.tables.clip_assets).toHaveLength(9);
    expect(enqueue.mock.calls.map(([task]) => task.idempotencyKey)).toEqual([
      ...first,
      ...first,
    ]);
  });

  it("does not reopen a job that has already been completed", async () => {
    const { recordProviderResult } = await import("@/lib/generation/orchestrator");
    db.tables.generations[0].status = "completed";

    await recordProviderResult("job_1", "succeeded", JOB);

    expect(db.tables.clips ?? []).toHaveLength(0);
    expect(enqueue).not.toHaveBeenCalled();
  });

  it("keeps a pricing reason the column does not list out of the column", async () => {
    const { recordProviderResult } = await import("@/lib/generation/orchestrator");
    const job = {
      ...(JOB as object),
      pricing: { basis: "source_minutes", reason: "free_video", quality_multiplier: 1 },
    } as never;

    await recordProviderResult("job_1", "succeeded", job);

    const generation = db.tables.generations[0];
    expect(generation.pricing_reason).toBeNull();
    // It is still on the record, which is what the cost is computed from.
    expect((generation.provider_metadata as { pricing: { reason: string } }).pricing.reason).toBe(
      "free_video",
    );
  });
});

describe("completing a generation", () => {
  function copying(statuses: string[], tasks: Row[] = []) {
    db = makeDb({
      ...seed({ status: "copying" }),
      clips: [{ id: "clip-1", generation_id: GENERATION }],
      clip_assets: statuses.map((copy_status, index) => ({
        id: `asset-${index}`,
        clip_id: "clip-1",
        copy_status,
      })),
      task_queue: tasks,
    });
  }

  it("waits while files are still being copied", async () => {
    const { finishGeneration } = await import("@/lib/generation/orchestrator");
    copying(["copied", "pending"], [
      {
        id: "task-1",
        task_type: "generation.copy_assets",
        status: "pending",
        payload: { clipId: "clip-1", kind: "video", generationId: GENERATION },
      },
    ]);

    // A wait, not a failure: the worker reschedules this without spending
    // an attempt and without logging an error.
    await expect(finishGeneration(GENERATION)).rejects.toBeInstanceOf(TaskDeferred);
    await expect(finishGeneration(GENERATION)).rejects.toThrow(
      "1 file(s) are still being copied.",
    );
    expect(db.tables.generations[0].status).toBe("copying");
    expect(enqueue).not.toHaveBeenCalled();
  });

  it("completes the job and queues the settlement", async () => {
    const { finishGeneration } = await import("@/lib/generation/orchestrator");
    copying(["copied", "copied"]);

    await finishGeneration(GENERATION);

    expect(db.tables.generations[0]).toMatchObject({
      status: "completed",
      output_copy_status: "complete",
    });
    expect(db.tables.generations[0].completed_at).toEqual(expect.any(String));
    expect(enqueue).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "generation.settle",
        idempotencyKey: `gen:${GENERATION}:settle`,
      }),
    );
  });

  it("fails a file whose copy gave up, and flags the job", async () => {
    const { finishGeneration } = await import("@/lib/generation/orchestrator");
    copying(["copied", "pending"], [
      {
        id: "task-1",
        task_type: "generation.copy_assets",
        status: "dead",
        payload: { clipId: "clip-1", kind: "video", generationId: GENERATION },
      },
    ]);

    await finishGeneration(GENERATION);

    expect(db.tables.clip_assets[1].copy_status).toBe("failed");
    expect(db.tables.generations[0]).toMatchObject({
      status: "completed",
      output_copy_status: "failed",
      needs_reconciliation: true,
    });
    // The customer is still charged for what the provider processed.
    expect(enqueue).toHaveBeenCalledWith(
      expect.objectContaining({ type: "generation.settle" }),
    );
  });

  it("ignores its own task when it looks for copies in progress", async () => {
    const { finishGeneration } = await import("@/lib/generation/orchestrator");
    copying(["pending"], [
      {
        id: "task-1",
        task_type: "generation.finish",
        status: "running",
        payload: { generationId: GENERATION },
      },
    ]);

    await finishGeneration(GENERATION);
    expect(db.tables.generations[0].status).toBe("completed");
  });

  it("waits for a result that has not been recorded yet", async () => {
    const { finishGeneration } = await import("@/lib/generation/orchestrator");
    copying(["pending"]);
    db.tables.generations[0].status = "queued";

    // Reporting success here would leave a job that never completes.
    await expect(finishGeneration(GENERATION)).rejects.toBeInstanceOf(TaskDeferred);
    await expect(finishGeneration(GENERATION)).rejects.toThrow(
      "The result for this job has not been recorded yet.",
    );
    expect(db.tables.generations[0].status).toBe("queued");
  });

  it("does nothing for a job that is already over", async () => {
    const { finishGeneration } = await import("@/lib/generation/orchestrator");
    copying(["pending"]);
    db.tables.generations[0].status = "completed";

    await finishGeneration(GENERATION);
    expect(enqueue).not.toHaveBeenCalled();
  });
});

describe("settling a generation", () => {
  function completed(overrides: Row = {}) {
    db = makeDb({
      ...seed({
        status: "completed",
        provider_job_id: "job_1",
        project_id: PROJECT,
        clip_count: 3,
        output_copy_status: "complete",
        needs_reconciliation: false,
        provider_metadata: {
          // Stored in the shape the orchestrator reads, as recording a
          // finished job leaves it.
          usage: { sourceMinutes: 10, clips: 3, outputSeconds: 90 },
          pricing: { basis: "source_minutes", reason: null, quality_multiplier: 1 },
        },
        ...overrides,
      }),
      clips: [1, 2, 3].map((rank) => ({ id: `clip-${rank}`, generation_id: GENERATION })),
    });
  }

  it("charges what the provider says it processed", async () => {
    const { settleGeneration } = await import("@/lib/generation/orchestrator");
    completed();
    // 10 source minutes at $0.03 = $0.30, and one credit is $0.03.
    settleCredits.mockResolvedValue({ ok: true, data: { charged: 10, released: 4 } });

    await settleGeneration(GENERATION);

    expect(settleCredits).toHaveBeenCalledWith(
      expect.objectContaining({ reserved: 14, actual: 10 }),
    );
    expect(db.tables.generations[0]).toMatchObject({
      credits_settled: 10,
      financially_settled: true,
      needs_reconciliation: false,
    });
    expect(enqueue).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "email.send",
        payload: expect.objectContaining({
          subject: "Your clips are ready — 3 clips",
        }),
      }),
    );
  });

  it("keeps the flag on a job whose files could not all be copied", async () => {
    const { settleGeneration } = await import("@/lib/generation/orchestrator");
    // Flagged when the copies were given up on. Settlement must not clear
    // it: someone has to look at a customer charged for a clip they cannot
    // open, and a cleared flag is a job nobody will ever find.
    completed({ output_copy_status: "failed", needs_reconciliation: true });
    settleCredits.mockResolvedValue({ ok: true, data: { charged: 10, released: 4 } });

    await settleGeneration(GENERATION);

    expect(db.tables.generations[0]).toMatchObject({
      financially_settled: true,
      needs_reconciliation: true,
    });
  });

  it("never settles twice", async () => {
    const { settleGeneration } = await import("@/lib/generation/orchestrator");
    completed({ financially_settled: true });

    await settleGeneration(GENERATION);

    expect(settleCredits).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
  });
});

describe("reconciling a job the provider was given", () => {
  /** A job the provider has accepted and is still working on. */
  function inFlight(overrides: Row = {}) {
    db = makeDb(
      seed({ status: "processing", provider_job_id: "job_1", ...overrides }),
    );
  }

  it("ends the job and gives the credits back when the provider no longer has it", async () => {
    const { reconcileGeneration } = await import("@/lib/generation/orchestrator");
    const { getJob } = await import("@/lib/clipsdk/client");
    inFlight();
    vi.mocked(getJob).mockRejectedValue(
      new ClipSdkError("JOB_NOT_FOUND", "No such job.", 404),
    );

    await reconcileGeneration(GENERATION);

    const generation = db.tables.generations[0];
    expect(generation.status).toBe("failed");
    expect(generation.provider_error_code).toBe("JOB_EXPIRED");
    // Nothing was produced, so nothing is charged and the hold is released.
    expect(generation.financially_settled).toBe(true);
    expect(releaseCredits).toHaveBeenCalledWith(
      expect.objectContaining({ generationId: GENERATION, amount: 14 }),
    );
    // The customer is told, and nothing is queued to look again.
    expect(enqueue.mock.calls.map(([task]) => task.type)).toEqual(["email.send"]);
  });

  it("lets any other provider failure be retried by the queue", async () => {
    const { reconcileGeneration } = await import("@/lib/generation/orchestrator");
    const { getJob } = await import("@/lib/clipsdk/client");
    inFlight();
    vi.mocked(getJob).mockRejectedValue(
      new ClipSdkError("INTERNAL", "Something broke.", 500),
    );

    await expect(reconcileGeneration(GENERATION)).rejects.toBeInstanceOf(ClipSdkError);

    expect(db.tables.generations[0].status).toBe("processing");
    expect(releaseCredits).not.toHaveBeenCalled();
  });

  it("queues one more look for a job that is still running, keyed to the window", async () => {
    const { reconcileGeneration } = await import("@/lib/generation/orchestrator");
    const { getJob } = await import("@/lib/clipsdk/client");
    inFlight();
    vi.mocked(getJob).mockResolvedValue({ id: "job_1", status: "running" } as never);

    await reconcileGeneration(GENERATION);
    await reconcileGeneration(GENERATION);

    const looks = enqueue.mock.calls.map(([task]) => task);
    expect(looks).toHaveLength(2);
    expect(looks[0]).toMatchObject({
      type: "generation.reconcile",
      payload: { generationId: GENERATION },
      maxAttempts: 8,
    });
    // Two looks in the same ten minutes queue the same task, so several
    // watchers — the safety net, the sweep, a retry — make one next look.
    expect(looks[0].idempotencyKey).toBe(looks[1].idempotencyKey);
    expect(looks[0].idempotencyKey).toMatch(
      new RegExp(`^reconcile:${GENERATION}:\\d+$`),
    );
    expect(looks[0].runAt.getTime() - Date.now()).toBeGreaterThan(9 * 60_000);
    // A job that is still running is not failed and not charged.
    expect(db.tables.generations[0].status).toBe("processing");
    expect(releaseCredits).not.toHaveBeenCalled();
  });

  it("leaves a job that never reached the provider alone", async () => {
    const { reconcileGeneration } = await import("@/lib/generation/orchestrator");
    const { getJob } = await import("@/lib/clipsdk/client");
    db = makeDb(seed({ status: "pending", provider_job_id: null }));

    await reconcileGeneration(GENERATION);

    expect(getJob).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
    expect(releaseCredits).not.toHaveBeenCalled();
  });

  it("leaves a job that has already finished alone", async () => {
    const { reconcileGeneration } = await import("@/lib/generation/orchestrator");
    const { getJob } = await import("@/lib/clipsdk/client");
    inFlight({ status: "completed" });

    await reconcileGeneration(GENERATION);

    expect(getJob).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
  });
});
