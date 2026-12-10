import { beforeEach, describe, expect, it, vi } from "vitest";
import { can } from "@/lib/admin/permissions";
import type { AdminRole } from "@/lib/admin/types";

/**
 * The administrative API routes, end to end.
 *
 * Every route handler is called the way Next calls it — a `Request`, the
 * route params, and the handler's own response — with the three things it
 * talks to replaced: the Supabase clients (an in-memory table store that
 * records every query), the credit ledger, storage and the queue.
 *
 * What that leaves real is what these tests are about: the permission each
 * route demands, the order of the steps, and what the route does when a step
 * fails. The database's own rules — row-level security, the ledger's
 * constraints — are covered by the migrations and verified against a real
 * PostgreSQL, not here.
 */

const ACTOR_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const ACTOR_EMAIL = "admin@example.test";
const USER_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const GEN_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const ASSET_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const EVENT_ID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const PAYMENT_ID = "pay_123";
const REASON = "Customer asked for this by email";

const h = vi.hoisted(() => {
  type Row = Record<string, unknown>;
  type Call = {
    table: string;
    op: "select" | "update" | "insert";
    filters: Array<[string, unknown]>;
    /** The `or=(…)` expression, or undefined when none was applied. */
    or?: string;
    limit?: number;
    patch?: Row;
    row?: Row;
  };

  const state = {
    user: null as null | {
      id: string;
      email: string;
      email_confirmed_at: string | null;
      user_metadata: Record<string, unknown>;
    },
    tables: {} as Record<string, Row[]>,
    /** Keyed `table` or `table:op`; the first matching key fails the query. */
    errors: {} as Record<string, { message: string }>,
    calls: [] as Call[],
    grantCredits: vi.fn(),
    adjustCredits: vi.fn(),
    creditBalance: vi.fn(),
    deletePrivateObject: vi.fn(),
    enqueue: vi.fn(),
    reconcileGeneration: vi.fn(),
    /** `after()` from `next/server`: the routes that queue work schedule a drain on it. */
    after: vi.fn(),
  };

  /**
   * The chainable query the Supabase client exposes, reduced to what these
   * routes use. Every method returns the same object and awaiting it runs
   * the query against `state.tables`.
   *
   * The recorded state lives in fields whose names differ from the methods —
   * `orExpr` for `.or()`, `rowLimit` for `.limit()`. A field initialised on
   * the instance shadows a method of the same name on the prototype, and a
   * fake that quietly loses `.limit()` answers with no rows at all.
   */
  class Query {
    table: string;
    op: Call["op"] = "select";
    filters: Array<[string, unknown]> = [];
    orExpr: string | null = null;
    rowLimit: number | null = null;
    patch: Row | null = null;
    row: Row | null = null;
    single = false;

    constructor(table: string) {
      this.table = table;
    }

    select() {
      return this;
    }
    eq(column: string, value: unknown) {
      this.filters.push([column, value]);
      return this;
    }
    in(column: string, values: unknown[]) {
      this.filters.push([column, values]);
      return this;
    }
    or(expression: string) {
      this.orExpr = expression;
      return this;
    }
    order() {
      return this;
    }
    limit(n: number) {
      this.rowLimit = n;
      return this;
    }
    update(patch: Row) {
      this.op = "update";
      this.patch = patch;
      return this;
    }
    insert(row: Row) {
      this.op = "insert";
      this.row = row;
      return this;
    }
    maybeSingle() {
      this.single = true;
      return this;
    }
    then(
      resolve: (value: { data: unknown; error: unknown }) => unknown,
      reject?: (reason: unknown) => unknown,
    ) {
      return this.run().then(resolve, reject);
    }
    async run(): Promise<{ data: unknown; error: unknown }> {
      state.calls.push({
        table: this.table,
        op: this.op,
        filters: this.filters,
        or: this.orExpr ?? undefined,
        limit: this.rowLimit ?? undefined,
        patch: this.patch ?? undefined,
        row: this.row ?? undefined,
      });

      const error =
        state.errors[`${this.table}:${this.op}`] ?? state.errors[this.table];
      if (error) return { data: null, error };

      const rows = state.tables[this.table] ?? [];
      const matches = rows.filter((row) =>
        this.filters.every(([column, value]) =>
          Array.isArray(value)
            ? value.includes(row[column])
            : row[column] === value,
        ),
      );

      if (this.op === "select") {
        const data =
          this.rowLimit === null ? matches : matches.slice(0, this.rowLimit);
        return { data: this.single ? (data[0] ?? null) : data, error: null };
      }
      if (this.op === "update") {
        for (const row of matches) Object.assign(row, this.patch);
        return { data: matches, error: null };
      }

      const row = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...this.row,
      };
      state.tables[this.table] = [...rows, row];
      return { data: this.single ? row : [row], error: null };
    }
  }

  function makeDb() {
    return {
      from: (table: string) => new Query(table),
      rpc: async () => ({ data: null, error: null }),
    };
  }

  return { state, makeDb };
});

vi.mock("next/server", () => ({ connection: async () => {}, after: h.state.after }));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: h.state.user }, error: null }),
    },
  }),
}));

// The store is defined with `vi.hoisted`, which runs before this file's
// imports, so the factory may only reference it lazily.
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => h.makeDb(),
}));

vi.mock("@/lib/credits/ledger", () => ({
  grantCredits: h.state.grantCredits,
  adjustCredits: h.state.adjustCredits,
  creditBalance: h.state.creditBalance,
}));

vi.mock("@/lib/storage/r2", () => ({
  deletePrivateObject: h.state.deletePrivateObject,
}));

vi.mock("@/lib/queue/tasks", () => ({ enqueue: h.state.enqueue }));

vi.mock("@/lib/generation/orchestrator", () => ({
  reconcileGeneration: h.state.reconcileGeneration,
}));

vi.mock("@/lib/api/log", () => ({
  logServerError: () => "TEST-REF",
  logServerWarning: () => "TEST-REF",
  newReference: () => "TEST-REF",
}));

const { state } = h;

const ROLES: AdminRole[] = ["owner", "finance", "support", "content", "auditor"];

type Route = {
  name: string;
  permission: string;
  method: "GET" | "POST";
  path: string;
  params?: Record<string, string>;
  body?: unknown;
  load: () => Promise<Record<string, unknown>>;
};

const ROUTES: Route[] = [
  {
    name: "users",
    permission: "users:view_contact",
    method: "GET",
    path: "/api/admin/users?q=ada&limit=5",
    load: () => import("@/app/api/admin/users/route"),
  },
  {
    name: "suspend",
    permission: "users:suspend",
    method: "POST",
    path: `/api/admin/users/${USER_ID}/suspend`,
    params: { userId: USER_ID },
    body: { reason: REASON },
    load: () => import("@/app/api/admin/users/[userId]/suspend/route"),
  },
  {
    name: "reactivate",
    permission: "users:suspend",
    method: "POST",
    path: `/api/admin/users/${USER_ID}/reactivate`,
    params: { userId: USER_ID },
    body: { reason: REASON },
    load: () => import("@/app/api/admin/users/[userId]/reactivate/route"),
  },
  {
    name: "notes",
    permission: "users:note",
    method: "POST",
    path: `/api/admin/users/${USER_ID}/notes`,
    params: { userId: USER_ID },
    body: { body: "Called the customer and confirmed the plan." },
    load: () => import("@/app/api/admin/users/[userId]/notes/route"),
  },
  {
    name: "credits.adjust",
    permission: "credits:adjust",
    method: "POST",
    path: "/api/admin/credits/adjust",
    body: { userId: USER_ID, amount: 25, reason: REASON },
    load: () => import("@/app/api/admin/credits/adjust/route"),
  },
  {
    name: "credits.grant",
    permission: "credits:grant",
    method: "POST",
    path: "/api/admin/credits/grant",
    body: { userId: USER_ID, amount: 100, reason: REASON },
    load: () => import("@/app/api/admin/credits/grant/route"),
  },
  {
    name: "generations.retry",
    permission: "generations:retry",
    method: "POST",
    path: `/api/admin/generations/${GEN_ID}/retry`,
    params: { generationId: GEN_ID },
    body: { reason: REASON },
    load: () => import("@/app/api/admin/generations/[generationId]/retry/route"),
  },
  {
    name: "generations.reconcile",
    permission: "generations:reconcile",
    method: "POST",
    path: `/api/admin/generations/${GEN_ID}/reconcile`,
    params: { generationId: GEN_ID },
    body: { reason: REASON },
    load: () => import("@/app/api/admin/generations/[generationId]/reconcile/route"),
  },
  {
    name: "payments.refund",
    permission: "payments:refund",
    method: "POST",
    path: `/api/admin/payments/${PAYMENT_ID}/refund`,
    params: { paymentId: PAYMENT_ID },
    body: { reason: REASON },
    load: () => import("@/app/api/admin/payments/[paymentId]/refund/route"),
  },
  {
    name: "assets.delete",
    permission: "assets:delete",
    method: "POST",
    path: `/api/admin/assets/${ASSET_ID}`,
    params: { assetId: ASSET_ID },
    body: { reason: REASON },
    load: () => import("@/app/api/admin/assets/[assetId]/route"),
  },
  {
    name: "webhooks.replay",
    permission: "webhooks:replay",
    method: "POST",
    path: `/api/admin/webhooks/${EVENT_ID}/replay`,
    params: { eventId: EVENT_ID },
    body: { reason: REASON },
    load: () => import("@/app/api/admin/webhooks/[eventId]/replay/route"),
  },
];

const routeNamed = (name: string) => ROUTES.find((r) => r.name === name)!;

async function call(
  route: Route,
  overrides: { body?: unknown; path?: string; params?: Record<string, string> } = {},
): Promise<{ status: number; body: { ok: boolean; data?: Record<string, unknown>; error?: { code: string; message: string } } }> {
  const loaded = await route.load();
  const handler = loaded[route.method] as (
    request: Request,
    context: { params: Promise<Record<string, string>> },
  ) => Promise<Response>;

  const request = new Request(`http://localhost${overrides.path ?? route.path}`, {
    method: route.method,
    headers: { "content-type": "application/json" },
    body:
      route.method === "GET"
        ? undefined
        : JSON.stringify(overrides.body ?? route.body ?? {}),
  });

  const response = await handler(request, {
    params: Promise.resolve(overrides.params ?? route.params ?? {}),
  });
  return { status: response.status, body: await response.json() };
}

function signIn(operationalRole: AdminRole, tier: "admin" | "super_admin" = "admin") {
  state.user = {
    id: ACTOR_ID,
    email: ACTOR_EMAIL,
    email_confirmed_at: new Date().toISOString(),
    user_metadata: {},
  };
  state.tables.admin_roles = [
    {
      user_id: ACTOR_ID,
      role: tier,
      operational_role: operationalRole,
      is_active: true,
    },
  ];
}

const audits = () =>
  state.calls.filter((c) => c.table === "admin_audit_logs" && c.op === "insert");

beforeEach(() => {
  state.user = null;
  state.tables = {
    profiles: [
      { id: USER_ID, email: "ada@example.test", full_name: "Ada", status: "active", created_at: "2026-12-01T00:00:00Z" },
    ],
    credit_accounts: [{ user_id: USER_ID, available: 40, reserved: 0 }],
    generations: [{ id: GEN_ID, provider_job_id: "job_1", status: "failed" }],
    checkout_orders: [
      { id: "order-1", user_id: USER_ID, credits: 500, status: "paid", dodo_payment_id: PAYMENT_ID },
    ],
    clip_assets: [
      { id: ASSET_ID, clip_id: GEN_ID, kind: "video", r2_object_key: "clips/x.mp4", copy_status: "copied" },
    ],
    webhook_events: [
      { id: EVENT_ID, provider: "clipsdk", event_type: "job.succeeded", payload: { id: "job_1" }, related_record_id: "job_1" },
    ],
  };
  state.errors = {};
  state.calls = [];
  vi.clearAllMocks();
  state.grantCredits.mockResolvedValue({ ok: true, data: { granted: 100 } });
  state.adjustCredits.mockResolvedValue({ ok: true, data: { newBalance: 65 } });
  state.creditBalance.mockResolvedValue({
    available: 40,
    reserved: 0,
    lifetimePurchased: 500,
    lifetimeSpent: 460,
  });
  state.deletePrivateObject.mockResolvedValue(undefined);
  state.enqueue.mockResolvedValue(undefined);
  state.reconcileGeneration.mockResolvedValue(undefined);
});

/* ------------------------------------------------------------ the gate */

describe.each(ROUTES)("$name", (route) => {
  it("refuses a visitor with no session", async () => {
    const result = await call(route);
    expect(result.status).toBe(401);
    expect(result.body.error?.code).toBe("unauthenticated");
  });

  it("refuses when the role lookup itself fails", async () => {
    signIn("owner");
    state.errors.admin_roles = { message: "connection reset" };
    const result = await call(route);
    expect(result.status).toBe(503);
    expect(result.body.error?.code).toBe("unavailable");
  });

  it("refuses a signed-in customer with no grant", async () => {
    state.user = {
      id: USER_ID,
      email: "ada@example.test",
      email_confirmed_at: new Date().toISOString(),
      user_metadata: {},
    };
    const result = await call(route);
    expect(result.status).toBe(403);
  });

  for (const role of ROLES) {
    it(`${role} ${can(role, route.permission) ? "may" : "may not"} ${route.permission}`, async () => {
      signIn(role);
      const result = await call(route);
      if (can(role, route.permission)) {
        expect(result.status).not.toBe(401);
        expect(result.status).not.toBe(403);
      } else {
        expect(result.status).toBe(403);
        expect(result.body.error?.code).toBe("forbidden");
      }
    });
  }
});

describe("the role a grant resolves to", () => {
  it("takes the highest tier when a person holds two grants", async () => {
    signIn("support");
    state.tables.admin_roles.push({
      user_id: ACTOR_ID,
      role: "super_admin",
      operational_role: "support",
      is_active: true,
    });
    const result = await call(routeNamed("credits.grant"));
    expect(result.status).toBe(200);
    expect(state.grantCredits).toHaveBeenCalledWith(
      expect.objectContaining({ actorRole: "owner" }),
    );
  });

  it("treats a value outside the five roles as the least-privileged one", async () => {
    signIn("owner");
    state.tables.admin_roles[0].operational_role = "root";
    const result = await call(routeNamed("credits.adjust"));
    expect(result.status).toBe(403);
  });

  it("ignores a grant that is not active", async () => {
    signIn("owner");
    state.tables.admin_roles[0].is_active = false;
    const result = await call(routeNamed("credits.adjust"));
    expect(result.status).toBe(403);
  });
});

/* ---------------------------------------------------------- suspend etc. */

describe("suspend and reactivate", () => {
  it("refuses to change the administrator's own account", async () => {
    signIn("owner");
    for (const name of ["suspend", "reactivate"]) {
      const result = await call(routeNamed(name), { params: { userId: ACTOR_ID } });
      expect(result.status).toBe(409);
      expect(result.body.error?.code).toBe("self_target");
    }
    expect(audits()).toHaveLength(0);
  });

  it("records the attempt before it changes anything", async () => {
    signIn("owner");
    const result = await call(routeNamed("suspend"));
    expect(result.status).toBe(200);
    expect(audits()[0].row).toMatchObject({
      action: "suspend_user",
      actor_id: ACTOR_ID,
      actor_role: "owner",
      resource_id: USER_ID,
      reason: REASON,
    });
    const order = state.calls.map((c) => `${c.table}:${c.op}`);
    expect(order.indexOf("admin_audit_logs:insert")).toBeLessThan(
      order.indexOf("profiles:update"),
    );
    expect(state.tables.profiles[0].status).toBe("suspended");
  });

  it("records a failed change as failed", async () => {
    signIn("owner");
    state.errors["profiles:update"] = { message: "deadlock" };
    const result = await call(routeNamed("suspend"));
    expect(result.status).toBe(500);
    expect(audits().map((a) => a.row?.action)).toEqual([
      "suspend_user",
      "suspend_user_failed",
    ]);
    expect(state.tables.profiles[0].status).toBe("active");
  });

  it("does nothing when the audit entry cannot be written", async () => {
    signIn("owner");
    state.errors.admin_audit_logs = { message: "read only" };
    const result = await call(routeNamed("suspend"));
    expect(result.status).toBe(500);
    expect(result.body.error?.code).toBe("audit_failed");
    expect(state.tables.profiles[0].status).toBe("active");
  });

  it("refuses an account that does not exist", async () => {
    signIn("owner");
    const result = await call(routeNamed("reactivate"), {
      params: { userId: "ffffffff-ffff-4fff-8fff-ffffffffffff" },
    });
    expect(result.status).toBe(404);
    expect(audits()).toHaveLength(0);
  });
});

/* ----------------------------------------------------------------- notes */

describe("notes", () => {
  it("stores the note against the author and their role", async () => {
    signIn("support");
    const result = await call(routeNamed("notes"));
    expect(result.status).toBe(200);
    const note = state.tables.admin_notes[0];
    expect(note).toMatchObject({
      user_id: USER_ID,
      author_id: ACTOR_ID,
      author_name: ACTOR_EMAIL,
      author_role: "support",
      body: "Called the customer and confirmed the plan.",
    });
  });

  it("refuses a body with anything but the note", async () => {
    signIn("support");
    const result = await call(routeNamed("notes"), {
      body: { body: "A perfectly good note", authorRole: "owner" },
    });
    expect(result.status).toBe(400);
    expect(state.tables.admin_notes).toBeUndefined();
  });

  it("refuses a note about an account that does not exist", async () => {
    signIn("support");
    const result = await call(routeNamed("notes"), {
      params: { userId: "ffffffff-ffff-4fff-8fff-ffffffffffff" },
    });
    expect(result.status).toBe(404);
    expect(audits()).toHaveLength(0);
  });
});

/* --------------------------------------------------------------- credits */

describe("credits", () => {
  it("a grant names the administrator and the reason", async () => {
    signIn("owner");
    const result = await call(routeNamed("credits.grant"));
    expect(result.status).toBe(200);
    expect(state.grantCredits).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: USER_ID,
        amount: 100,
        kind: "promotional_grant",
        reason: REASON,
        actorId: ACTOR_ID,
        actorRole: "owner",
      }),
    );
  });

  it("reports a refused grant without pretending it worked", async () => {
    signIn("owner");
    state.grantCredits.mockResolvedValue({
      ok: false,
      reason: "A written reason of at least 12 characters is required.",
    });
    const result = await call(routeNamed("credits.grant"));
    expect(result.status).toBe(400);
    expect(result.body.error?.message).toContain("12 characters");
    // The attempt is in the log, and so is the refusal: an entry that says
    // only "grant_credits" reads as credits that were granted.
    expect(audits().map((a) => a.row?.action)).toEqual([
      "grant_credits",
      "grant_credits_failed",
    ]);
  });

  it("an adjustment records the balance it started from", async () => {
    signIn("finance");
    const result = await call(routeNamed("credits.adjust"));
    expect(result.status).toBe(200);
    expect(audits()[0].row).toMatchObject({
      action: "adjust_credits",
      previous_value: "40 available",
      new_value: "+25 credits",
      actor_role: "finance",
    });
    expect(state.adjustCredits).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 25, actorId: ACTOR_ID, actorRole: "finance" }),
    );
  });

  it("records an adjustment the ledger refused as failed", async () => {
    signIn("finance");
    state.adjustCredits.mockResolvedValue({
      ok: false,
      reason: "The customer has already spent these credits.",
    });
    const result = await call(routeNamed("credits.adjust"));
    expect(result.status).toBe(400);
    const [attempt, failure] = audits();
    expect(attempt.row?.action).toBe("adjust_credits");
    expect(failure.row).toMatchObject({
      action: "adjust_credits_failed",
      previous_value: "40 available",
      new_value: "40 available",
    });
  });

  it("refuses an adjustment of zero", async () => {
    signIn("finance");
    const result = await call(routeNamed("credits.adjust"), {
      body: { userId: USER_ID, amount: 0, reason: REASON },
    });
    expect(result.status).toBe(400);
    expect(state.adjustCredits).not.toHaveBeenCalled();
  });
});

/* ----------------------------------------------------------- generations */

describe("generations", () => {
  it("retries only a job that failed", async () => {
    signIn("support");
    const result = await call(routeNamed("generations.retry"));
    expect(result.status).toBe(200);
    expect(state.enqueue).toHaveBeenCalledWith(
      expect.objectContaining({ type: "generation.submit", payload: { generationId: GEN_ID } }),
    );
  });

  it.each(["queued", "processing", "succeeded"])(
    "refuses to retry a job that is %s, and records no attempt",
    async (status) => {
      signIn("support");
      state.tables.generations[0].status = status;
      const result = await call(routeNamed("generations.retry"));
      expect(result.status).toBe(409);
      expect(result.body.error?.code).toBe("not_retryable");
      expect(state.enqueue).not.toHaveBeenCalled();
      // A refusal is not an attempt. An entry here would read as a job that
      // was sent to the provider a second time.
      expect(audits()).toHaveLength(0);
    },
  );

  it("records no attempt for a job that does not exist", async () => {
    signIn("support");
    const result = await call(routeNamed("generations.retry"), {
      params: { generationId: "ffffffff-ffff-4fff-8fff-ffffffffffff" },
    });
    expect(result.status).toBe(404);
    expect(audits()).toHaveLength(0);
  });

  it("records a retry the queue refused as failed", async () => {
    signIn("support");
    state.enqueue.mockRejectedValue(new Error("queue unavailable"));
    const result = await call(routeNamed("generations.retry"));
    expect(result.status).toBe(500);
    expect(audits().map((a) => a.row?.action)).toEqual([
      "retry_generation",
      "retry_generation_failed",
    ]);
  });

  it("reconciles through the orchestrator", async () => {
    signIn("finance");
    const result = await call(routeNamed("generations.reconcile"));
    expect(result.status).toBe(200);
    expect(state.reconcileGeneration).toHaveBeenCalledWith(GEN_ID);
  });

  it("refuses to reconcile a job that does not exist, and records no attempt", async () => {
    signIn("finance");
    const result = await call(routeNamed("generations.reconcile"), {
      params: { generationId: "ffffffff-ffff-4fff-8fff-ffffffffffff" },
    });
    expect(result.status).toBe(404);
    expect(state.reconcileGeneration).not.toHaveBeenCalled();
    expect(audits()).toHaveLength(0);
  });

  it("records a reconciliation that failed as failed", async () => {
    signIn("finance");
    state.reconcileGeneration.mockRejectedValue(new Error("provider unavailable"));
    const result = await call(routeNamed("generations.reconcile"));
    expect(result.status).toBe(500);
    expect(audits().map((a) => a.row?.action)).toEqual([
      "reconcile_generation",
      "reconcile_generation_failed",
    ]);
  });
});

/* --------------------------------------------------------------- refunds */

describe("refunds", () => {
  const orderUpdates = () =>
    state.calls.filter((c) => c.table === "checkout_orders" && c.op === "update");

  it("takes the credits back and then marks the order", async () => {
    signIn("finance");
    const result = await call(routeNamed("payments.refund"));
    expect(result.status).toBe(200);
    expect(result.body.data).toMatchObject({ status: "refunded", creditsReversed: 500 });
    expect(state.grantCredits).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: USER_ID,
        amount: -500,
        kind: "refund",
        idempotencyKey: `refund:${PAYMENT_ID}`,
        checkoutOrderId: "order-1",
        reason: REASON,
        actorId: ACTOR_ID,
        actorRole: "finance",
      }),
    );
    expect(state.tables.checkout_orders[0].status).toBe("refunded");
  });

  it("does not mark the order when the reversal is refused", async () => {
    signIn("finance");
    state.grantCredits.mockResolvedValue({
      ok: false,
      reason: "The customer has already spent these credits.",
    });
    const result = await call(routeNamed("payments.refund"));
    expect(result.status).toBe(409);
    expect(result.body.error?.code).toBe("refused");
    expect(orderUpdates()).toHaveLength(0);
    expect(state.tables.checkout_orders[0].status).toBe("paid");
    // The first entry says the order was marked refunded. The second is what
    // stops the log from reading as a refund that happened.
    expect(audits().map((a) => a.row?.action)).toEqual([
      "record_refund",
      "record_refund_failed",
    ]);
    expect(audits()[1].row).toMatchObject({ previous_value: "paid", new_value: "paid" });
  });

  it("refuses a payment that is already refunded", async () => {
    signIn("finance");
    state.tables.checkout_orders[0].status = "refunded";
    const result = await call(routeNamed("payments.refund"));
    expect(result.status).toBe(409);
    expect(result.body.error?.code).toBe("already_refunded");
    expect(state.grantCredits).not.toHaveBeenCalled();
    expect(audits()).toHaveLength(0);
  });

  it.each(["pending", "failed"])("refuses a payment that is %s", async (status) => {
    signIn("finance");
    state.tables.checkout_orders[0].status = status;
    const result = await call(routeNamed("payments.refund"));
    expect(result.status).toBe(409);
    expect(result.body.error?.code).toBe("not_refundable");
    expect(state.grantCredits).not.toHaveBeenCalled();
    expect(audits()).toHaveLength(0);
  });

  it("says the credits are gone when only the marking fails", async () => {
    signIn("finance");
    state.errors["checkout_orders:update"] = { message: "timeout" };
    const result = await call(routeNamed("payments.refund"));
    expect(result.status).toBe(500);
    expect(result.body.error?.message).toContain("Retry to finish");
    expect(state.grantCredits).toHaveBeenCalledTimes(1);
    expect(audits().map((a) => a.row?.action)).toEqual([
      "record_refund",
      "record_refund_incomplete",
    ]);
  });

  it("refuses a payment that does not exist", async () => {
    signIn("finance");
    const result = await call(routeNamed("payments.refund"), {
      params: { paymentId: "pay_missing" },
    });
    expect(result.status).toBe(404);
  });
});

/* ---------------------------------------------------------------- assets */

describe("asset deletion", () => {
  const assetUpdates = () =>
    state.calls.filter((c) => c.table === "clip_assets" && c.op === "update");

  it("deletes the file and then marks the record", async () => {
    signIn("owner");
    const result = await call(routeNamed("assets.delete"));
    expect(result.status).toBe(200);
    expect(state.deletePrivateObject).toHaveBeenCalledWith("clips/x.mp4");
    expect(state.tables.clip_assets[0].copy_status).toBe("failed");
  });

  it("changes nothing when storage refuses", async () => {
    signIn("owner");
    state.deletePrivateObject.mockRejectedValue(new Error("R2 unavailable"));
    const result = await call(routeNamed("assets.delete"));
    expect(result.status).toBe(502);
    expect(result.body.error?.code).toBe("storage_unavailable");
    expect(assetUpdates()).toHaveLength(0);
    expect(state.tables.clip_assets[0].copy_status).toBe("copied");
  });

  it("reports a record that could not be updated", async () => {
    signIn("owner");
    state.errors["clip_assets:update"] = { message: "timeout" };
    const result = await call(routeNamed("assets.delete"));
    expect(result.status).toBe(500);
    expect(state.deletePrivateObject).toHaveBeenCalledTimes(1);
  });
});

/* -------------------------------------------------------------- webhooks */

describe("webhook replay", () => {
  it("queues the event again under a new idempotency key", async () => {
    signIn("owner");
    const result = await call(routeNamed("webhooks.replay"));
    expect(result.status).toBe(200);
    const queued = state.enqueue.mock.calls[0][0];
    expect(queued.type).toBe("generation.processed");
    expect(queued.payload).toMatchObject({ jobId: "job_1", event: "succeeded" });
    expect(queued.idempotencyKey).toMatch(new RegExp(`^replay:${EVENT_ID}:`));
  });

  it("is held by the owner alone", async () => {
    for (const role of ROLES.filter((r) => r !== "owner")) {
      signIn(role);
      const result = await call(routeNamed("webhooks.replay"));
      expect(result.status).toBe(403);
    }
    expect(state.enqueue).not.toHaveBeenCalled();
  });

  it("is open to a super administrator whatever the role column says", async () => {
    signIn("auditor", "super_admin");
    const result = await call(routeNamed("webhooks.replay"));
    expect(result.status).toBe(200);
    expect(audits()[0].row).toMatchObject({ actor_role: "owner" });
  });
});

/* ----------------------------------------------------------------- users */

describe("user search", () => {
  const search = (query: string) =>
    call(routeNamed("users"), { path: `/api/admin/users${query}` });

  it("returns the directory with balances", async () => {
    signIn("support");
    const result = await search("?q=ada");
    expect(result.status).toBe(200);
    expect(result.body.data?.users).toEqual([
      expect.objectContaining({
        id: USER_ID,
        email: "ada@example.test",
        availableCredits: 40,
        reservedCredits: 0,
      }),
    ]);
  });

  it("reports a customer with no credit account as unknown, not as zero", async () => {
    signIn("support");
    state.tables.credit_accounts = [];
    const result = await search("?q=ada");
    expect(result.body.data?.users).toEqual([
      expect.objectContaining({ availableCredits: null, reservedCredits: null }),
    ]);
  });

  it("fails rather than showing every balance as zero when the balances cannot be read", async () => {
    signIn("support");
    state.errors.credit_accounts = { message: "connection reset" };
    const result = await search("?q=ada");
    expect(result.status).toBe(500);
    expect(result.body.error?.code).toBe("internal_error");
  });

  it("fails when the directory itself cannot be read", async () => {
    signIn("support");
    state.errors.profiles = { message: "connection reset" };
    const result = await search("?q=ada");
    expect(result.status).toBe(500);
  });

  it("strips characters that PostgREST would read as filter syntax", async () => {
    signIn("support");
    await search("?q=a,id.eq.11111111-1111-4111-8111-111111111111)");
    const profiles = state.calls.find((c) => c.table === "profiles");
    // The comma, the dots and the parenthesis are gone, so PostgREST sees
    // one `ilike` per column and nothing else.
    expect(profiles?.or).toBe(
      "email.ilike.%a id.eq.11111111-1111-4111-8111-111111111111%,full_name.ilike.%a id.eq.11111111-1111-4111-8111-111111111111%",
    );
  });

  it("sends no filter for a term that is only punctuation", async () => {
    signIn("support");
    await search("?q=%2C%28%29");
    expect(state.calls.find((c) => c.table === "profiles")?.or).toBeUndefined();
  });

  it.each([
    ["?limit=999", 50],
    ["?limit=0", 1],
    ["?limit=-4", 1],
    ["?limit=12.9", 12],
    ["?limit=lots", 20],
    ["", 20],
  ])("clamps %s to %i rows", async (query, expected) => {
    signIn("support");
    await search(query);
    expect(state.calls.find((c) => c.table === "profiles")?.limit).toBe(expected);
  });
});

/* ------------------------------------------------- a failed lookup */

describe("a lookup that fails", () => {
  const LOOKUPS: Array<[string, string]> = [
    ["suspend", "profiles"],
    ["reactivate", "profiles"],
    ["notes", "profiles"],
    ["generations.retry", "generations"],
    ["generations.reconcile", "generations"],
    ["payments.refund", "checkout_orders"],
    ["assets.delete", "clip_assets"],
    ["webhooks.replay", "webhook_events"],
  ];

  it.each(LOOKUPS)(
    "%s reports the database as unavailable, not the record as missing",
    async (name, table) => {
      signIn("owner");
      state.errors[table] = { message: "connection reset" };

      const result = await call(routeNamed(name));

      expect(result.status).toBe(503);
      expect(result.body.error?.code).toBe("unavailable");
      // Nothing was written, queued, deleted or posted on the strength of a
      // read that did not happen.
      expect(audits()).toHaveLength(0);
      expect(state.enqueue).not.toHaveBeenCalled();
      expect(state.grantCredits).not.toHaveBeenCalled();
      expect(state.adjustCredits).not.toHaveBeenCalled();
      expect(state.deletePrivateObject).not.toHaveBeenCalled();
      expect(state.reconcileGeneration).not.toHaveBeenCalled();
    },
  );
});
