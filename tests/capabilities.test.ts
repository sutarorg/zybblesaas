import { afterEach, describe, expect, it } from "vitest";
import { backendStatus, SUPABASE_CONFIGURED } from "@/lib/dashboard/capabilities";
import {
  adminBackendStatus,
  dashboardBackendStatus,
} from "@/lib/dashboard/capabilities.server";
import { safeNext } from "@/lib/auth/safe-next";

/**
 * What the interface is allowed to claim about the backends, and where a
 * sign-in is allowed to send the visitor afterwards.
 */

describe("backend status", () => {
  const saved = { ...process.env };
  afterEach(() => {
    for (const key of Object.keys(process.env)) {
      if (!(key in saved)) delete process.env[key];
    }
    Object.assign(process.env, saved);
  });

  it("judges each service by its own configuration", () => {
    const status = backendStatus(
      { database: true, storage: false, processing: true, payments: false },
      "dashboard",
    );
    expect(status.ready).toBe(true);
    expect(status.services.database.connected).toBe(true);
    expect(status.services.storage.connected).toBe(false);
    expect(status.services.processing.connected).toBe(true);
    expect(status.services.payments.connected).toBe(false);
  });

  it("is not ready when the database is missing, whatever else is set", () => {
    const status = backendStatus(
      { database: false, storage: true, processing: true, payments: true },
      "dashboard",
    );
    expect(status.ready).toBe(false);
  });

  it("adds the worker, webhooks and content inventory for the admin panel", () => {
    const status = backendStatus(
      {
        database: true,
        storage: true,
        processing: true,
        payments: true,
        queue: false,
        webhooks: true,
      },
      "admin",
    );
    expect(status.services.queue).toEqual({ name: "Background worker", connected: false });
    expect(status.services.webhooks.connected).toBe(true);
    expect(status.services.content).toMatchObject({ connected: true, readOnly: false });
  });

  it("reads the real environment on the server", () => {
    // tests/setup.ts supplies every variable.
    expect(adminBackendStatus().services.storage.connected).toBe(true);
    expect(dashboardBackendStatus().services.payments.connected).toBe(true);
  });

  it("reports storage as unconnected when only the database is configured", () => {
    delete process.env.R2_ACCESS_KEY_ID;
    expect(adminBackendStatus().services.database.connected).toBe(true);
    expect(adminBackendStatus().services.storage.connected).toBe(false);
    expect(SUPABASE_CONFIGURED).toBe(true);
  });

  it("treats a blank variable as missing", () => {
    process.env.CLIPSDK_API_KEY = "   ";
    expect(dashboardBackendStatus().services.processing.connected).toBe(false);
  });
});

describe("safeNext", () => {
  it("returns the visitor to the page they asked for", () => {
    expect(safeNext("/admin")).toBe("/admin");
    expect(safeNext("/admin/users?page=2")).toBe("/admin/users?page=2");
  });

  it("falls back to the dashboard when there is nothing to return to", () => {
    expect(safeNext(null)).toBe("/dashboard");
    expect(safeNext("")).toBe("/dashboard");
  });

  it.each([
    "https://evil.example/steal",
    "//evil.example/steal",
    "/\\evil.example/steal",
    "javascript:alert(1)",
    "admin",
    " /admin",
  ])("refuses %s", (value) => {
    expect(safeNext(value)).toBe("/dashboard");
  });

  it.each(["/login", "/signup", "/login?next=/admin", "/signup#top"])(
    "refuses to bounce back to %s",
    (value) => {
      expect(safeNext(value)).toBe("/dashboard");
    },
  );
});
