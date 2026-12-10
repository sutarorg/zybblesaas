import { afterEach, describe, expect, it } from "vitest";
import {
  appBaseUrl,
  cronSecret,
  databaseEnv,
  dodoEnv,
  mailEnv,
  paymentEnv,
  processingEnv,
  serverEnv,
  storageEnv,
} from "@/lib/env";

/**
 * What each service's configuration accessor requires.
 *
 * The bug these tests were written around: every module read the whole
 * environment, so one variable missing for one integration — a contact
 * inbox, a product id not set up yet — took down payments, uploads and the
 * worker with it. A module that needs storage must not care whether email
 * is configured, and a purchase must not fail because an R2 bucket name is
 * missing.
 */

const PUBLIC = [
  "NEXT_PUBLIC_APP_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
];

const SERVER = [
  "APP_BASE_URL",
  "SUPABASE_SECRET_KEY",
  "CLIPSDK_API_KEY",
  "CLIPSDK_WEBHOOK_SECRET",
  "R2_ACCOUNT_ID",
  "R2_ENDPOINT",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_PRIVATE_BUCKET",
  "R2_PUBLIC_BUCKET",
  "R2_PUBLIC_BASE_URL",
  "DODO_PAYMENTS_API_KEY",
  "DODO_PAYMENTS_WEBHOOK_KEY",
  "DODO_PAYMENTS_ENVIRONMENT",
  "DODO_PRODUCT_STARTER",
  "DODO_PRODUCT_CREATOR",
  "DODO_PRODUCT_STUDIO",
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
  "CONTACT_INBOX_EMAIL",
  "CRON_SECRET",
];

const saved = { ...process.env };

/** Leaves only `keep` set. Everything else is made missing. */
function leaveOnly(keep: string[]) {
  for (const name of [...PUBLIC, ...SERVER]) {
    if (keep.includes(name)) continue;
    // The three public names are also read from the values the bundler
    // inlined when this module was imported, so deleting one from the
    // environment is not enough to make it missing. A blank value is.
    if (PUBLIC.includes(name)) process.env[name] = "  ";
    else delete process.env[name];
  }
}

afterEach(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in saved)) delete process.env[key];
  }
  Object.assign(process.env, saved);
});

describe("each service reads only its own configuration", () => {
  it("storage", () => {
    leaveOnly([
      "R2_ACCOUNT_ID",
      "R2_ACCESS_KEY_ID",
      "R2_SECRET_ACCESS_KEY",
      "R2_PRIVATE_BUCKET",
      "R2_PUBLIC_BUCKET",
      "R2_PUBLIC_BASE_URL",
    ]);

    expect(storageEnv().R2_PRIVATE_BUCKET).toBe("zybble-private-test");
    expect(() => mailEnv()).toThrow(/RESEND_API_KEY/);
    expect(() => dodoEnv()).toThrow(/DODO_PAYMENTS_API_KEY/);
  });

  it("the database", () => {
    leaveOnly(["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"]);

    expect(databaseEnv()).toEqual({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_SECRET_KEY: "sb_secret_test",
    });
    expect(() => storageEnv()).toThrow(/R2_ACCOUNT_ID/);
  });

  it("the processing provider", () => {
    leaveOnly(["CLIPSDK_API_KEY", "CLIPSDK_WEBHOOK_SECRET"]);

    expect(processingEnv().CLIPSDK_API_KEY).toBe("clipsdk_test");
    expect(processingEnv().CLIPSDK_WEBHOOK_SECRET).toBe("whsec_test");
    expect(() => databaseEnv()).toThrow(
      /Missing required environment variable/,
    );
  });

  it("the payment provider", () => {
    leaveOnly([
      "DODO_PAYMENTS_API_KEY",
      "DODO_PAYMENTS_WEBHOOK_KEY",
      "DODO_PAYMENTS_ENVIRONMENT",
    ]);

    expect(dodoEnv()).toEqual({
      DODO_PAYMENTS_API_KEY: "dodo_test",
      DODO_PAYMENTS_WEBHOOK_KEY: "whsec_dodo_test",
      DODO_PAYMENTS_ENVIRONMENT: "test_mode",
    });
    expect(() => processingEnv()).toThrow(/CLIPSDK_API_KEY/);
  });

  it("the payment catalogue, which does not throw when a product is not set up", () => {
    leaveOnly([]);

    expect(paymentEnv()).toEqual({
      DODO_PRODUCT_STARTER: "",
      DODO_PRODUCT_CREATOR: "",
      DODO_PRODUCT_STUDIO: "",
    });
  });

  it("email", () => {
    leaveOnly(["RESEND_API_KEY", "RESEND_FROM_EMAIL", "CONTACT_INBOX_EMAIL"]);

    expect(mailEnv().CONTACT_INBOX_EMAIL).toBe("owner@example.test");
    expect(() => dodoEnv()).toThrow(/DODO_PAYMENTS_API_KEY/);
  });

  it("the site itself", () => {
    leaveOnly(["APP_BASE_URL", "CRON_SECRET"]);

    expect(appBaseUrl()).toBe("http://localhost:3000");
    expect(cronSecret()).toBe("test-cron-secret");
    expect(() => databaseEnv()).toThrow(
      /Missing required environment variable/,
    );
  });
});

describe("a missing variable", () => {
  it("is named in the error", () => {
    delete process.env.R2_PRIVATE_BUCKET;

    expect(() => storageEnv()).toThrow(
      "[env] Missing required environment variable R2_PRIVATE_BUCKET",
    );
  });

  it("counts as missing when it is blank", () => {
    process.env.RESEND_API_KEY = "   ";

    expect(() => mailEnv()).toThrow(/RESEND_API_KEY/);
  });

  it("counts as missing when a public name is blank", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = " ";

    expect(() => databaseEnv()).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });
});

describe("the whole environment", () => {
  it("is still required in full by serverEnv", () => {
    delete process.env.CONTACT_INBOX_EMAIL;

    expect(() => serverEnv()).toThrow(/CONTACT_INBOX_EMAIL/);
  });

  it("is what the individual accessors add up to", () => {
    expect(serverEnv()).toMatchObject({
      ...databaseEnv(),
      ...storageEnv(),
      ...processingEnv(),
      ...dodoEnv(),
      ...mailEnv(),
      ...paymentEnv(),
      APP_BASE_URL: appBaseUrl(),
      CRON_SECRET: cronSecret(),
    });
  });
});

describe("storage's endpoint", () => {
  it("defaults to the account's own", () => {
    expect(storageEnv().R2_ENDPOINT).toBe(
      "https://test-account.r2.cloudflarestorage.com",
    );
  });

  it("is the configured one when there is one", () => {
    process.env.R2_ENDPOINT = "https://custom.example.test";

    expect(storageEnv().R2_ENDPOINT).toBe("https://custom.example.test");
  });
});

describe("the site's origin", () => {
  it("has no trailing slash, so callers can join paths to it", () => {
    process.env.APP_BASE_URL = "https://zybble.com/";

    expect(appBaseUrl()).toBe("https://zybble.com");
  });
});
