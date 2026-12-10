import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The reconciliation sweep.
 *
 * It runs on a schedule and queues the work that recovers what the normal
 * path dropped: a job the provider finished but never told us about, an
 * upload that was never completed, an order that never reached the payment
 * provider. It grants no credits and moves no money.
 *
 * The bug these tests were written around was in the first of those. The
 * query looked for jobs that had never been sent to the provider, and the
 * reconcile task cannot do anything for those — it polls a job id, and there
 * is none. So the sweep found jobs and queued tasks that returned
 * immediately, while a job whose webhook was missed was never looked at.
 */

const h = vi.hoisted(() => ({
  reclaimStaleTasks: vi.fn(),
  enqueue: vi.fn(),
  kickWorker: vi.fn(),
  after: vi.fn(),
  db: null as null | ReturnType<typeof makeDb>,
}));

vi.mock("next/server", () => ({ connection: async () => {}, after: h.after }));
vi.mock("@/lib/env", () => ({ serverEnv: () => ({ CRON_SECRET: "sweep-secret" }) }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/queue/tasks", () => ({
  reclaimStaleTasks: h.reclaimStaleTasks,
  enqueue: h.enqueue,
}));
vi.mock("@/lib/queue/kick", () => ({ kickWorker: h.kickWorker }));

type Filter = [op: string, column: string, value: unknown];

type Call = {
  table: string;
  op: "select" | "update";
  filters: Filter[];
  patch: Record<string, unknown> | null;
};

/**
 * The chain the Supabase client exposes, reduced to what the sweep and the
 * two housekeeping handlers use. Every method returns the same object and
 * awaiting it resolves the query.
 */
function makeDb(
  rows: Record<string, unknown[]> = {},
  options: {
    /** Keyed by table: the next query against it fails with this error. */
    errors?: Record<string, { message: string }>;
    /** Keyed by table: an update affects no row, as a conditional update does. */
    updateMisses?: string[];
  } = {},
) {
  const calls: Call[] = [];

  class Query {
    call: Call;
    single = false;

    constructor(table: string) {
      this.call = { table, op: "select", filters: [], patch: null };
    }
    select() {
      return this;
    }
    update(patch: Record<string, unknown>) {
      this.call.op = "update";
      this.call.patch = patch;
      return this;
    }
    eq(column: string, value: unknown) {
      this.call.filters.push(["eq", column, value]);
      return this;
    }
    in(column: string, value: unknown) {
      this.call.filters.push(["in", column, value]);
      return this;
    }
    lt(column: string, value: unknown) {
      this.call.filters.push(["lt", column, value]);
      return this;
    }
    is(column: string, value: unknown) {
      this.call.filters.push(["is", column, value]);
      return this;
    }
    not(column: string, operator: string, value: unknown) {
      this.call.filters.push(["not", column, [operator, value]]);
      return this;
    }
    limit(value: number) {
      this.call.filters.push(["limit", "", value]);
      return this;
    }
    maybeSingle() {
      this.single = true;
      return this;
    }
    then(
      onFulfilled?: (value: unknown) => unknown,
      onRejected?: (reason: unknown) => unknown,
    ) {
      calls.push(this.call);
      const error = options.errors?.[this.call.table] ?? null;
      let data: unknown = rows[this.call.table] ?? [];
      if (this.call.op === "update") {
        data = options.updateMisses?.includes(this.call.table) ? null : [{ id: "x" }];
      }
      if (this.single) data = Array.isArray(data) ? (data[0] ?? null) : data;
      return Promise.resolve({ data, error }).then(onFulfilled, onRejected);
    }
  }

  return {
    calls,
    from: (table: string) => new Query(table),
    /** The recorded call for a table, or undefined when it was not queried. */
    callFor: (table: string) => calls.find((call) => call.table === table),
  };
}

const { POST } = await import("@/app/api/internal/reconcile/route");

function sweep(authorization?: string) {
  return POST(
    new Request("https://zybble.com/api/internal/reconcile", {
      method: "POST",
      headers: authorization ? { authorization } : {},
    }),
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  h.reclaimStaleTasks.mockResolvedValue(0);
  h.enqueue.mockResolvedValue({ id: "task", alreadyExisted: false });
  h.db = makeDb();
});

describe("the sweep's own access", () => {
  it("refuses a caller without the secret, and queues nothing", async () => {
    const response = await sweep();

    expect(response.status).toBe(401);
    expect(h.reclaimStaleTasks).not.toHaveBeenCalled();
    expect(h.enqueue).not.toHaveBeenCalled();
  });

  it("refuses a caller whose secret is wrong", async () => {
    const response = await sweep("Bearer not-the-secret");

    expect(response.status).toBe(401);
    expect(h.enqueue).not.toHaveBeenCalled();
  });

  it("accepts the secret as a bearer token", async () => {
    const response = await sweep("Bearer sweep-secret");

    expect(response.status).toBe(200);
  });
});

describe("jobs that are still waiting on the provider", () => {
  it("polls only jobs the provider has, in the states where it is still working", async () => {
    h.db = makeDb({
      generations: [{ id: "gen-1", idempotency_key: "gen-key-1" }],
    });

    await sweep("Bearer sweep-secret");

    const query = h.db!.callFor("generations")!;
    expect(query.filters).toContainEqual(["in", "status", ["queued", "processing"]]);
    // The bug: this was `is null`, which selected jobs that were never sent.
    expect(query.filters).toContainEqual(["not", "provider_job_id", ["is", null]]);
    expect(query.filters.some(([op, column]) => op === "lt" && column === "submitted_at")).toBe(true);
  });

  it("queues a poll for each one, and reports how many", async () => {
    h.db = makeDb({
      generations: [
        { id: "gen-1", idempotency_key: "gen-key-1" },
        { id: "gen-2", idempotency_key: "gen-key-2" },
      ],
    });

    const response = await sweep("Bearer sweep-secret");
    const body = (await response.json()) as { data: { staleGenerations: number } };

    expect(body.data.staleGenerations).toBe(2);
    const queued = h.enqueue.mock.calls.map(([task]) => task);
    expect(queued).toHaveLength(2);
    expect(queued[0]).toMatchObject({
      type: "generation.reconcile",
      payload: { generationId: "gen-1" },
    });
    expect(queued[0].idempotencyKey).toMatch(/^gen-key-1:reconcile-sweep:\d{4}-\d{2}-\d{2}T\d{2}$/);
  });

  it("gives the same job one sweep task per hour, not one for its whole life", async () => {
    h.db = makeDb({ generations: [{ id: "gen-1", idempotency_key: "gen-key-1" }] });

    await sweep("Bearer sweep-secret");
    const first = h.enqueue.mock.calls[0][0].idempotencyKey as string;

    h.enqueue.mockClear();
    await sweep("Bearer sweep-secret");
    const second = h.enqueue.mock.calls[0][0].idempotencyKey as string;

    // Same hour: the same key, so the queue keeps the task it already has.
    expect(second).toBe(first);
    expect(first.endsWith(new Date().toISOString().slice(0, 13))).toBe(true);
  });
});

describe("uploads and orders left behind", () => {
  it("queues the cleanup of an upload that never completed", async () => {
    h.db = makeDb({ source_videos: [{ id: "src-1" }] });

    const response = await sweep("Bearer sweep-secret");
    const body = (await response.json()) as { data: { abandonedUploads: number } };

    const query = h.db!.callFor("source_videos")!;
    expect(query.filters).toContainEqual(["eq", "upload_status", "pending"]);
    expect(body.data.abandonedUploads).toBe(1);
    expect(h.enqueue).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "uploads.cleanup",
        payload: { sourceVideoId: "src-1" },
        idempotencyKey: "cleanup:src-1",
      }),
    );
  });

  it("queues the closing of an order that never got a checkout session", async () => {
    h.db = makeDb({ checkout_orders: [{ id: "order-1" }] });

    const response = await sweep("Bearer sweep-secret");
    const body = (await response.json()) as { data: { orphanedOrders: number } };

    const query = h.db!.callFor("checkout_orders")!;
    expect(query.filters).toContainEqual(["eq", "status", "pending"]);
    expect(query.filters).toContainEqual(["is", "dodo_checkout_session_id", null]);
    expect(body.data.orphanedOrders).toBe(1);
    expect(h.enqueue).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "orders.reconcile",
        payload: { orderId: "order-1", reason: "no_session" },
        idempotencyKey: "order-reconcile:order-1",
      }),
    );
  });

  it("drains what it queued instead of leaving it for the next scheduled visit", async () => {
    h.db = makeDb({ source_videos: [{ id: "src-1" }] });

    await sweep("Bearer sweep-secret");

    expect(h.kickWorker).toHaveBeenCalledWith("internal.reconcile");
  });

  it("reclaims tasks a dead worker left locked, and says how many", async () => {
    h.reclaimStaleTasks.mockResolvedValue(3);

    const response = await sweep("Bearer sweep-secret");
    const body = (await response.json()) as { data: { reclaimedTasks: number } };

    expect(body.data.reclaimedTasks).toBe(3);
  });
});
