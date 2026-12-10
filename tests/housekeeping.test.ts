import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The two housekeeping tasks the reconciliation sweep queues.
 *
 * Neither moves credits. One releases an upload nobody finished, the other
 * closes an order that never reached the payment provider. What matters in
 * both is what they refuse to touch: a customer's finished upload, and an
 * order that has since acquired a session or a payment.
 */

const h = vi.hoisted(() => ({
  deletePrivateObject: vi.fn(),
  db: null as null | ReturnType<typeof makeDb>,
}));

vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/storage/r2", () => ({ deletePrivateObject: h.deletePrivateObject }));

type Filter = [op: string, column: string, value: unknown];

type Call = {
  table: string;
  op: "select" | "update";
  filters: Filter[];
  patch: Record<string, unknown> | null;
};

function makeDb(
  rows: Record<string, unknown[]> = {},
  options: {
    errors?: Record<string, { message: string }>;
    /** An update affects no row, as a conditional update does. */
    updateMisses?: string[];
    /** Keyed by table: an update fails with this error. */
    updateErrors?: Record<string, { message: string }>;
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
    is(column: string, value: unknown) {
      this.call.filters.push(["is", column, value]);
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
      const error =
        (this.call.op === "update"
          ? options.updateErrors?.[this.call.table]
          : options.errors?.[this.call.table]) ?? null;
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
    updateTo: (table: string) => calls.find((c) => c.table === table && c.op === "update"),
  };
}

const { cleanupAbandonedUpload } = await import("@/lib/storage/cleanup");
const { closeOrphanedOrder } = await import("@/lib/payments/reconcile");

const PENDING = {
  id: "src-1",
  upload_status: "pending",
  r2_object_key: "sources/user-1/src-1.mp4",
};

beforeEach(() => {
  vi.clearAllMocks();
  h.deletePrivateObject.mockResolvedValue(undefined);
  h.db = makeDb();
});

describe("releasing an upload that was never completed", () => {
  it("closes the record first, then deletes the object", async () => {
    h.db = makeDb({ source_videos: [PENDING] });

    await cleanupAbandonedUpload("src-1");

    const update = h.db!.updateTo("source_videos")!;
    expect(update.patch).toEqual({ upload_status: "abandoned" });
    // The condition is repeated in the update, so only a row that is still
    // open is closed.
    expect(update.filters).toContainEqual(["eq", "id", "src-1"]);
    expect(update.filters).toContainEqual(["in", "upload_status", ["pending", "uploading"]]);
    expect(h.deletePrivateObject).toHaveBeenCalledWith("sources/user-1/src-1.mp4");
  });

  it("leaves a finished upload alone", async () => {
    h.db = makeDb({
      source_videos: [{ ...PENDING, upload_status: "complete" }],
    });

    await cleanupAbandonedUpload("src-1");

    expect(h.db!.updateTo("source_videos")).toBeUndefined();
    expect(h.deletePrivateObject).not.toHaveBeenCalled();
  });

  it("leaves an upload that finished while the task was waiting alone", async () => {
    // The row was open when it was read and is not by the time it is closed,
    // so the update matched nothing. The object is the customer's.
    h.db = makeDb({ source_videos: [PENDING] }, { updateMisses: ["source_videos"] });

    await cleanupAbandonedUpload("src-1");

    expect(h.deletePrivateObject).not.toHaveBeenCalled();
  });

  it("deletes the object again on a retry, and changes nothing else", async () => {
    h.db = makeDb({
      source_videos: [{ ...PENDING, upload_status: "abandoned" }],
    });

    await cleanupAbandonedUpload("src-1");

    expect(h.db!.updateTo("source_videos")).toBeUndefined();
    expect(h.deletePrivateObject).toHaveBeenCalledWith("sources/user-1/src-1.mp4");
  });

  it("does nothing for a record that is already gone", async () => {
    h.db = makeDb({ source_videos: [] });

    await cleanupAbandonedUpload("src-1");

    expect(h.deletePrivateObject).not.toHaveBeenCalled();
  });

  it("fails the task when the record cannot be read, so the queue retries it", async () => {
    h.db = makeDb({}, { errors: { source_videos: { message: "connection reset" } } });

    await expect(cleanupAbandonedUpload("src-1")).rejects.toThrow(
      "The upload record could not be read.",
    );
    expect(h.deletePrivateObject).not.toHaveBeenCalled();
  });

  it("fails the task when the record cannot be closed, and keeps the object", async () => {
    h.db = makeDb(
      { source_videos: [PENDING] },
      { updateErrors: { source_videos: { message: "timeout" } } },
    );

    await expect(cleanupAbandonedUpload("src-1")).rejects.toThrow(
      "The upload record could not be closed.",
    );
    expect(h.deletePrivateObject).not.toHaveBeenCalled();
  });
});

describe("closing an order that never reached the provider", () => {
  it("fails it only while it is still pending with no session", async () => {
    h.db = makeDb();

    await closeOrphanedOrder("order-1");

    const update = h.db!.updateTo("checkout_orders")!;
    expect(update.patch).toEqual({ status: "failed" });
    expect(update.filters).toContainEqual(["eq", "id", "order-1"]);
    expect(update.filters).toContainEqual(["eq", "status", "pending"]);
    expect(update.filters).toContainEqual(["is", "dodo_checkout_session_id", null]);
  });

  it("fails the task when the order cannot be closed", async () => {
    h.db = makeDb({}, { updateErrors: { checkout_orders: { message: "timeout" } } });

    await expect(closeOrphanedOrder("order-1")).rejects.toThrow(
      "The order could not be closed.",
    );
  });
});
