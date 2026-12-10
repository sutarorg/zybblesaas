import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The three settings the application reads on every request that starts a
 * job, a payment or an upload.
 *
 * What matters here is what happens when the table cannot be read: the
 * product must keep working on the shipped defaults rather than stopping,
 * and a stored value that would not validate must never become `NaN` bytes
 * or a status nobody chose.
 */

const h = vi.hoisted(() => ({
  /** What the `app_settings` query resolves to. */
  result: { data: [] as unknown, error: null as unknown },
  /** When set, building the client throws — no credentials, say. */
  throws: false,
  keys: [] as string[],
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => {
    if (h.throws) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
    return {
      from: () => ({
        select: () => ({
          in: (_column: string, keys: string[]) => {
            h.keys = keys;
            return Promise.resolve(h.result);
          },
        }),
      }),
    };
  },
}));

vi.mock("@/lib/api/log", () => ({
  logServerError: () => "TEST-REF",
  logServerWarning: () => "TEST-REF",
  newReference: () => "TEST-REF",
}));

import { readLiveSettings } from "@/lib/settings/live";

const PROVIDER_MAX_BYTES = 5 * 1024 * 1024 * 1024;

beforeEach(() => {
  h.result = { data: [], error: null };
  h.throws = false;
  h.keys = [];
  vi.clearAllMocks();
});

describe("the live settings", () => {
  it("reads the three keys the application uses and nothing else", async () => {
    await readLiveSettings();
    expect([...h.keys].sort()).toEqual([
      "status.checkout",
      "status.processing",
      "upload.max_bytes",
    ]);
  });

  it("returns the stored values", async () => {
    h.result = {
      data: [
        { key: "status.processing", value: "off" },
        { key: "status.checkout", value: "on" },
        { key: "upload.max_bytes", value: "2147483648" },
      ],
      error: null,
    };
    await expect(readLiveSettings()).resolves.toEqual({
      processing: false,
      checkout: true,
      uploadMaxBytes: 2147483648,
      stored: true,
    });
  });

  it("uses the shipped defaults for a key the table does not hold", async () => {
    h.result = { data: [{ key: "status.processing", value: "off" }], error: null };
    await expect(readLiveSettings()).resolves.toEqual({
      processing: false,
      checkout: true,
      uploadMaxBytes: PROVIDER_MAX_BYTES,
      stored: true,
    });
  });

  it("uses the shipped defaults, and says so, when the table cannot be read", async () => {
    h.result = { data: null, error: { message: "relation does not exist" } };
    await expect(readLiveSettings()).resolves.toEqual({
      processing: true,
      checkout: true,
      uploadMaxBytes: PROVIDER_MAX_BYTES,
      stored: false,
    });
  });

  it("uses the shipped defaults when there is no database client at all", async () => {
    h.throws = true;
    await expect(readLiveSettings()).resolves.toMatchObject({
      processing: true,
      checkout: true,
      stored: false,
    });
  });

  it("ignores a stored value that would not validate", async () => {
    h.result = {
      data: [
        { key: "status.processing", value: "maybe" },
        { key: "status.checkout", value: "off" },
        { key: "upload.max_bytes", value: "999999999999" },
      ],
      error: null,
    };
    await expect(readLiveSettings()).resolves.toEqual({
      processing: true,
      checkout: false,
      uploadMaxBytes: PROVIDER_MAX_BYTES,
      stored: true,
    });
  });

  it("ignores a key it does not know", async () => {
    h.result = {
      data: [
        { key: "retention.source_days", value: "30" },
        { key: "status.processing", value: "off" },
      ],
      error: null,
    };
    await expect(readLiveSettings()).resolves.toMatchObject({ processing: false });
  });
});
