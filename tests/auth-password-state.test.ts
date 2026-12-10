import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * `POST /api/auth/password-state`, end to end.
 *
 * The route is the only thing that can write the marker the security page
 * reads, so what is tested is who it will write for, what it accepts, and
 * what it does when the write does not stick. The Supabase clients are
 * replaced; the session check, the schema and the response shapes are real.
 */

const USER_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

const h = vi.hoisted(() => ({
  state: {
    user: null as null | {
      id: string;
      app_metadata: Record<string, unknown>;
      identities: Array<{ provider: string }>;
    },
    getUserError: null as null | { message: string },
    /** The `app_metadata` the admin write leaves on the account. */
    merged: null as null | Record<string, unknown>,
    writeError: null as null | { message: string },
    /** The write reports success but the marker is not on the account. */
    swallowMarker: false,
    updates: [] as Array<{ id: string; attributes: Record<string, unknown> }>,
    warnings: [] as Array<{ scope: string; context: unknown }>,
  },
}));

vi.mock("next/server", () => ({ connection: async () => {} }));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: async () =>
        h.state.getUserError
          ? { data: { user: null }, error: h.state.getUserError }
          : { data: { user: h.state.user }, error: null },
    },
  }),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    auth: {
      admin: {
        updateUserById: async (
          id: string,
          attributes: Record<string, unknown>,
        ) => {
          h.state.updates.push({ id, attributes });
          if (h.state.writeError) {
            return { data: { user: null }, error: h.state.writeError };
          }
          if (h.state.swallowMarker) {
            return {
              data: {
                user: {
                  id,
                  app_metadata: { ...(h.state.user?.app_metadata ?? {}) },
                  identities: [],
                },
              },
              error: null,
            };
          }
          // Supabase merges `app_metadata` into what is already there.
          const merged = {
            ...(h.state.user?.app_metadata ?? {}),
            ...((attributes.app_metadata as Record<string, unknown>) ?? {}),
          };
          h.state.merged = merged;
          return {
            data: { user: { id, app_metadata: merged, identities: [] } },
            error: null,
          };
        },
      },
    },
  }),
}));

vi.mock("@/lib/api/log", () => ({
  logServerWarning: (scope: string, _error: unknown, context: unknown) => {
    h.state.warnings.push({ scope, context });
    return "TEST-REF";
  },
  logServerError: () => "TEST-REF",
  newReference: () => "TEST-REF",
}));

const { POST } = await import("@/app/api/auth/password-state/route");

const googleOnly = () => ({
  id: USER_ID,
  app_metadata: { provider: "google", providers: ["google"] },
  identities: [{ provider: "google" }],
});

const post = (body: unknown = { hasPassword: true }) =>
  POST(
    new Request("https://zybble.test/api/auth/password-state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  h.state.user = googleOnly();
  h.state.getUserError = null;
  h.state.merged = null;
  h.state.writeError = null;
  h.state.swallowMarker = false;
  h.state.updates = [];
  h.state.warnings = [];
});

describe("POST /api/auth/password-state", () => {
  it("records the marker for the signed-in account", async () => {
    const response = await post();
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      data: { recorded: true, hasPassword: true },
    });
    expect(h.state.updates).toEqual([
      {
        id: USER_ID,
        attributes: { app_metadata: { zybble_has_password: true } },
      },
    ]);
  });

  it("takes the account from the session, never from the request", async () => {
    // A body that tries to name a different account is not a valid body.
    const response = await post({ hasPassword: true, userId: "someone-else" });
    expect(response.status).toBe(400);
    expect(h.state.updates).toEqual([]);

    // And a valid body still writes only for the session's own account.
    await post();
    expect(h.state.updates[0].id).toBe(USER_ID);
  });

  it("never receives or stores a password", async () => {
    const response = await post({ hasPassword: true, password: "hunter2" });
    expect(response.status).toBe(400);
    expect(h.state.updates).toEqual([]);
    await post();
    // The only thing written is the marker. No password, and nothing from
    // the rejected request.
    expect(h.state.updates).toHaveLength(1);
    expect(Object.keys(h.state.updates[0].attributes)).toEqual(["app_metadata"]);
    expect(h.state.updates[0].attributes.app_metadata).toEqual({
      zybble_has_password: true,
    });
    expect(JSON.stringify(h.state.updates)).not.toContain("hunter2");
  });

  it("rejects a body that does not say exactly what it means", async () => {
    for (const body of [{}, { hasPassword: false }, { hasPassword: "true" }, [], null, "yes"]) {
      const response = await post(body);
      expect(response.status, JSON.stringify(body)).toBe(400);
    }
    expect(h.state.updates).toEqual([]);
  });

  it("refuses a request with no session", async () => {
    h.state.user = null;
    const response = await post();
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      error: { code: "not_signed_in" },
    });
    expect(h.state.updates).toEqual([]);
  });

  it("refuses when the session could not be verified", async () => {
    h.state.getUserError = { message: "invalid JWT" };
    const response = await post();
    expect(response.status).toBe(401);
    expect(h.state.updates).toEqual([]);
  });

  it("writes nothing when the account already has a password on record", async () => {
    h.state.user = {
      id: USER_ID,
      app_metadata: { provider: "email", providers: ["email"] },
      identities: [{ provider: "email" }],
    };
    const response = await post();
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      data: { recorded: false, hasPassword: true },
    });
    expect(h.state.updates).toEqual([]);
  });

  it("is idempotent", async () => {
    await post();
    h.state.user = {
      ...googleOnly(),
      app_metadata: { ...(h.state.merged ?? {}) },
    };
    const second = await post();
    await expect(second.json()).resolves.toMatchObject({
      data: { recorded: false },
    });
    expect(h.state.updates).toHaveLength(1);
  });

  it("leaves the rest of the account's metadata alone", async () => {
    h.state.user = {
      id: USER_ID,
      app_metadata: {
        provider: "google",
        providers: ["google"],
        zybble_plan: "creator",
      },
      identities: [{ provider: "google" }],
    };
    await post();
    expect(h.state.merged).toEqual({
      provider: "google",
      providers: ["google"],
      zybble_plan: "creator",
      zybble_has_password: true,
    });
  });

  it("says the password was not recorded, not that it failed", async () => {
    // The password already exists by the time this is called. Reporting a
    // failed password would send the customer round the same form again.
    h.state.writeError = { message: "service unavailable" };
    const response = await post();
    expect(response.status).toBe(503);
    const payload = await response.json();
    expect(payload).toMatchObject({ ok: false, error: { code: "not_recorded" } });
    expect(payload.error.message).toContain("You can sign in with it now");
    // The provider's own message is logged, not returned.
    expect(JSON.stringify(payload)).not.toContain("service unavailable");
    expect(h.state.warnings).toEqual([
      {
        scope: "api/auth/password-state",
        context: { userId: USER_ID, stage: "app_metadata" },
      },
    ]);
  });

  it("does not claim success when the marker is missing after the write", async () => {
    // A write that reports no error but does not stick — a proxy that
    // swallowed it, a read replica — must not be reported as recorded.
    h.state.swallowMarker = true;
    const response = await post();
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      ok: false,
      error: { code: "not_recorded" },
    });
    expect(h.state.warnings).toHaveLength(1);
  });
});
