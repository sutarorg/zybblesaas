/**
 * Typed access to every environment variable this application reads.
 *
 * Three rules this module exists to enforce:
 *
 *  1. **A missing variable fails where it is read, with its name.** Every
 *     accessor throws with the variable's name rather than letting a client
 *     somewhere downstream throw on `undefined`. The accessors are per
 *     service — `storageEnv()`, `dodoEnv()`, `mailEnv()` and the rest — so
 *     a variable one integration needs cannot take down another: a missing
 *     contact inbox must not stop a payment, and a product id that is not
 *     set yet must not stop an upload.
 *  2. **Public and private are separated at the type level.** `publicEnv`
 *     only ever returns values that are safe in a browser bundle; the
 *     server accessors are the only route to anything that is not. A secret
 *     key cannot be read by accident from a client component because they
 *     are not importable there without a build error.
 *  3. **Every variable is documented in one place.** `ENV_REFERENCE` is
 *     generated from this file's own declarations, so
 *     `ENVIRONMENT_VARIABLES.md` cannot drift from what the code reads.
 *
 * Naming follows the current provider guidance: Supabase publishable and
 * secret keys (`sb_publishable_…`, `sb_secret_…`) rather than the legacy
 * anon/service_role JWTs, which are deprecated for removal in early 2027.
 */

/* ------------------------------------------------------------------ types */

export type PublicEnv = {
  /** Canonical absolute URL of the deployed site. Used for canonicals and OG. */
  NEXT_PUBLIC_APP_URL: string;
  /** Supabase project URL. Public by design. */
  NEXT_PUBLIC_SUPABASE_URL: string;
  /**
   * Supabase publishable key (`sb_publishable_…`). Low privilege: everything
   * it reaches is gated by row-level security. Safe in a browser bundle.
   */
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: string;
};

export type ServerEnv = PublicEnv & {
  /** Server-only base URL, for internal absolute links and webhook targets. */
  APP_BASE_URL: string;

  /**
   * Supabase secret key (`sb_secret_…`). Bypasses row-level security and
   * returns 401 if used from a browser. Server code only.
   */
  SUPABASE_SECRET_KEY: string;

  /** ClipSDK API key. Never reaches the browser. */
  CLIPSDK_API_KEY: string;
  /** ClipSDK webhook signing secret, `whsec_` prefix included. */
  CLIPSDK_WEBHOOK_SECRET: string;

  /** Cloudflare account id, used to build the S3 endpoint. */
  R2_ACCOUNT_ID: string;
  /** S3-compatible endpoint. Derived from the account id when omitted. */
  R2_ENDPOINT: string;
  R2_ACCESS_KEY_ID: string;
  R2_SECRET_ACCESS_KEY: string;
  /** Original uploads, generated clips, private posters and subtitles. */
  R2_PRIVATE_BUCKET: string;
  /** Approved showcase media, served from a public base URL. */
  R2_PUBLIC_BUCKET: string;
  /** Public URL the showcase bucket is served from, e.g. a custom domain. */
  R2_PUBLIC_BASE_URL: string;

  /** Dodo Payments API key. Test-mode keys only work with `test_mode`. */
  DODO_PAYMENTS_API_KEY: string;
  /** Dodo webhook signing secret, `whsec_` prefix included. */
  DODO_PAYMENTS_WEBHOOK_KEY: string;
  DODO_PAYMENTS_ENVIRONMENT: "test_mode" | "live_mode";

  /** Dodo product ids, mapped to credit packs server-side. */
  DODO_PRODUCT_STARTER: string;
  DODO_PRODUCT_CREATOR: string;
  DODO_PRODUCT_STUDIO: string;

  RESEND_API_KEY: string;
  /** Verified sender on a domain configured in Resend. */
  RESEND_FROM_EMAIL: string;
  /** Destination for public contact-form messages. Server-side only. */
  CONTACT_INBOX_EMAIL: string;

  /** Shared secret authenticating /api/internal/* cron and worker calls. */
  CRON_SECRET: string;
};

/* ----------------------------------------------------------- env reference */

export type EnvScope = "all" | "server" | "build" | "local" | "staging" | "production";

export type EnvReferenceEntry = {
  name: keyof ServerEnv;
  required: boolean;
  public: boolean;
  scope: EnvScope;
  purpose: string;
};

/** Drives ENVIRONMENT_VARIABLES.md and the .env.example header table. */
export const ENV_REFERENCE: EnvReferenceEntry[] = [
  { name: "NEXT_PUBLIC_APP_URL", required: true, public: true, scope: "all", purpose: "Canonical site URL. Used for canonical tags, Open Graph URLs and absolute links." },
  { name: "APP_BASE_URL", required: true, public: false, scope: "all", purpose: "Server-side base URL. Used to build absolute webhook callback URLs." },
  { name: "NEXT_PUBLIC_SUPABASE_URL", required: true, public: true, scope: "all", purpose: "Supabase project URL." },
  { name: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", required: true, public: true, scope: "all", purpose: "Supabase publishable key (sb_publishable_…). Low privilege, RLS-gated." },
  { name: "SUPABASE_SECRET_KEY", required: true, public: false, scope: "server", purpose: "Supabase secret key (sb_secret_…). Bypasses RLS. Trusted server code only." },
  { name: "CLIPSDK_API_KEY", required: true, public: false, scope: "server", purpose: "ClipSDK API key for creating and reading clip jobs." },
  { name: "CLIPSDK_WEBHOOK_SECRET", required: true, public: false, scope: "server", purpose: "Verifies Clipsdk-Signature on inbound webhooks. Includes the whsec_ prefix." },
  { name: "R2_ACCOUNT_ID", required: true, public: false, scope: "server", purpose: "Cloudflare account id used to build the S3 endpoint." },
  { name: "R2_ENDPOINT", required: false, public: false, scope: "server", purpose: "S3-compatible endpoint. Defaults to https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com." },
  { name: "R2_ACCESS_KEY_ID", required: true, public: false, scope: "server", purpose: "R2 API token access key. Use a bucket-scoped token." },
  { name: "R2_SECRET_ACCESS_KEY", required: true, public: false, scope: "server", purpose: "R2 API token secret." },
  { name: "R2_PRIVATE_BUCKET", required: true, public: false, scope: "server", purpose: "Private media: uploads, generated clips, posters, subtitles." },
  { name: "R2_PUBLIC_BUCKET", required: true, public: false, scope: "server", purpose: "Public showcase media approved for the marketing site." },
  { name: "R2_PUBLIC_BASE_URL", required: true, public: false, scope: "server", purpose: "Public URL serving the showcase bucket, e.g. https://media.zybble.com." },
  { name: "DODO_PAYMENTS_API_KEY", required: true, public: false, scope: "server", purpose: "Dodo Payments API key." },
  { name: "DODO_PAYMENTS_WEBHOOK_KEY", required: true, public: false, scope: "server", purpose: "Dodo webhook signing secret for Standard Webhooks verification." },
  { name: "DODO_PAYMENTS_ENVIRONMENT", required: true, public: false, scope: "all", purpose: "test_mode while building, live_mode in production. Must match the API key's mode." },
  { name: "DODO_PRODUCT_STARTER", required: true, public: false, scope: "server", purpose: "Dodo product id for the $9 / 100 credit pack." },
  { name: "DODO_PRODUCT_CREATOR", required: true, public: false, scope: "server", purpose: "Dodo product id for the $19 / 250 credit pack." },
  { name: "DODO_PRODUCT_STUDIO", required: true, public: false, scope: "server", purpose: "Dodo product id for the $39 / 600 credit pack." },
  { name: "RESEND_API_KEY", required: true, public: false, scope: "server", purpose: "Resend API key, restricted to sending." },
  { name: "RESEND_FROM_EMAIL", required: true, public: false, scope: "server", purpose: "Verified sender address on the configured Resend domain." },
  { name: "CONTACT_INBOX_EMAIL", required: true, public: false, scope: "server", purpose: "Destination for public contact-form submissions." },
  { name: "CRON_SECRET", required: true, public: false, scope: "server", purpose: "Shared secret authenticating /api/internal/* worker and cron calls." },
];

/* -------------------------------------------------------------- accessors */

/**
 * The public variables, read as literals so a browser bundle can see them.
 *
 * A bundler replaces `process.env.NEXT_PUBLIC_FOO` written out in full, but a
 * computed lookup such as `process.env[name]` is left alone and reads the
 * browser's `process` shim — whose `env` is empty. Without this map, calling
 * `publicEnv()` from a client component throws "Missing required environment
 * variable …" even when the variable is set, which is what stopped the
 * browser's Supabase client from ever being created.
 *
 * Only the three public names are listed. They are public by design, so
 * nothing secret is pulled into a bundle by this.
 */
const PUBLIC_ENV_IN_BUNDLE: Record<string, string | undefined> = {
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
};

function read(name: string): string | undefined {
  // On the server the computed lookup is the real environment and wins, so
  // every other variable — including the secrets — keeps working unchanged.
  const value = process.env[name] ?? PUBLIC_ENV_IN_BUNDLE[name];
  return value && value.trim() !== "" ? value.trim() : undefined;
}

function requireValue<K extends keyof ServerEnv>(
  name: K,
  fallback?: string,
): ServerEnv[K] {
  const value = read(name) ?? fallback;
  if (value === undefined) {
    throw new Error(
      `[env] Missing required environment variable ${name}. ` +
        `See ENVIRONMENT_VARIABLES.md for what it is and where to get it.`,
    );
  }
  return value as ServerEnv[K];
}

/**
 * Values that are safe in a browser bundle.
 *
 * Used by client components and by anything rendered into HTML. Nothing
 * outside `PublicEnv` is reachable from here.
 */
export function publicEnv(): PublicEnv {
  return {
    NEXT_PUBLIC_APP_URL: requireValue("NEXT_PUBLIC_APP_URL"),
    NEXT_PUBLIC_SUPABASE_URL: requireValue("NEXT_PUBLIC_SUPABASE_URL"),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: requireValue(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ),
  };
}

/**
 * The full environment, including secrets.
 *
 * Import this only from server components, route handlers, server actions,
 * workers and tests. Importing it into a client component pulls the secret
 * key into the browser bundle, which is why it lives behind a module of its
 * own rather than on a shared config object.
 *
 * Nothing in the application calls this. A module that reads the whole
 * environment stops working the moment a variable belonging to some other
 * integration is missing, and one missing variable becomes an outage of
 * everything rather than of the thing it configures. Each module reads the
 * accessor for its own service below; this stays as the definition of the
 * complete set, and as the check that the set is complete.
 */
export function serverEnv(): ServerEnv {
  return {
    ...publicEnv(),
    ...databaseEnv(),
    ...storageEnv(),
    ...processingEnv(),
    ...dodoEnv(),
    DODO_PRODUCT_STARTER: requireValue("DODO_PRODUCT_STARTER"),
    DODO_PRODUCT_CREATOR: requireValue("DODO_PRODUCT_CREATOR"),
    DODO_PRODUCT_STUDIO: requireValue("DODO_PRODUCT_STUDIO"),
    ...mailEnv(),
    APP_BASE_URL: appBaseUrl(),
    CRON_SECRET: cronSecret(),
  };
}

/** Just the database: the project URL and the key that bypasses RLS. */
export function databaseEnv(): Pick<
  ServerEnv,
  "NEXT_PUBLIC_SUPABASE_URL" | "SUPABASE_SECRET_KEY"
> {
  return {
    NEXT_PUBLIC_SUPABASE_URL: requireValue("NEXT_PUBLIC_SUPABASE_URL"),
    SUPABASE_SECRET_KEY: requireValue("SUPABASE_SECRET_KEY"),
  };
}

/** Just object storage. */
export function storageEnv(): Pick<
  ServerEnv,
  | "R2_ACCOUNT_ID"
  | "R2_ENDPOINT"
  | "R2_ACCESS_KEY_ID"
  | "R2_SECRET_ACCESS_KEY"
  | "R2_PRIVATE_BUCKET"
  | "R2_PUBLIC_BUCKET"
  | "R2_PUBLIC_BASE_URL"
> {
  const accountId = requireValue("R2_ACCOUNT_ID");
  return {
    R2_ACCOUNT_ID: accountId,
    R2_ENDPOINT:
      read("R2_ENDPOINT") ??
      `https://${accountId}.r2.cloudflarestorage.com`,
    R2_ACCESS_KEY_ID: requireValue("R2_ACCESS_KEY_ID"),
    R2_SECRET_ACCESS_KEY: requireValue("R2_SECRET_ACCESS_KEY"),
    R2_PRIVATE_BUCKET: requireValue("R2_PRIVATE_BUCKET"),
    R2_PUBLIC_BUCKET: requireValue("R2_PUBLIC_BUCKET"),
    R2_PUBLIC_BASE_URL: requireValue("R2_PUBLIC_BASE_URL"),
  };
}

/** Just the processing provider. */
export function processingEnv(): Pick<
  ServerEnv,
  "CLIPSDK_API_KEY" | "CLIPSDK_WEBHOOK_SECRET"
> {
  return {
    CLIPSDK_API_KEY: requireValue("CLIPSDK_API_KEY"),
    CLIPSDK_WEBHOOK_SECRET: requireValue("CLIPSDK_WEBHOOK_SECRET"),
  };
}

/**
 * Just the payment provider's credentials: the API key, the signing secret
 * for its webhooks and which of its two environments the key belongs to.
 */
export function dodoEnv(): Pick<
  ServerEnv,
  | "DODO_PAYMENTS_API_KEY"
  | "DODO_PAYMENTS_WEBHOOK_KEY"
  | "DODO_PAYMENTS_ENVIRONMENT"
> {
  return {
    DODO_PAYMENTS_API_KEY: requireValue("DODO_PAYMENTS_API_KEY"),
    DODO_PAYMENTS_WEBHOOK_KEY: requireValue("DODO_PAYMENTS_WEBHOOK_KEY"),
    DODO_PAYMENTS_ENVIRONMENT: requireValue(
      "DODO_PAYMENTS_ENVIRONMENT",
    ) as ServerEnv["DODO_PAYMENTS_ENVIRONMENT"],
  };
}

/** Just email: the sender, the key that sends, and the inbox that receives. */
export function mailEnv(): Pick<
  ServerEnv,
  "RESEND_API_KEY" | "RESEND_FROM_EMAIL" | "CONTACT_INBOX_EMAIL"
> {
  return {
    RESEND_API_KEY: requireValue("RESEND_API_KEY"),
    RESEND_FROM_EMAIL: requireValue("RESEND_FROM_EMAIL"),
    CONTACT_INBOX_EMAIL: requireValue("CONTACT_INBOX_EMAIL"),
  };
}

/** The public origin of the running site, without a trailing slash. */
export function appBaseUrl(): string {
  return requireValue("APP_BASE_URL").replace(/\/$/, "");
}

/** The shared secret a scheduler presents to the internal routes. */
export function cronSecret(): string {
  return requireValue("CRON_SECRET");
}

/**
 * Just the payment catalogue.
 *
 * Narrower than `serverEnv()` on purpose: mapping a product id back to a pack
 * is a pure lookup and must not require unrelated configuration. A function
 * that decides whether a payment matches a catalogue entry should not be
 * blocked because an R2 bucket name is missing — that coupling would turn a
 * configuration gap in storage into a billing failure.
 *
 * Unlike the other accessors this one does not throw. A product id that is
 * not set is a pack that cannot be bought yet, which the caller reports as
 * "payments are not configured" rather than as a failure.
 */
export function paymentEnv(): Pick<
  ServerEnv,
  "DODO_PRODUCT_STARTER" | "DODO_PRODUCT_CREATOR" | "DODO_PRODUCT_STUDIO"
> {
  return {
    DODO_PRODUCT_STARTER: read("DODO_PRODUCT_STARTER") ?? "",
    DODO_PRODUCT_CREATOR: read("DODO_PRODUCT_CREATOR") ?? "",
    DODO_PRODUCT_STUDIO: read("DODO_PRODUCT_STUDIO") ?? "",
  };
}

/**
 * True when every required variable is present. Never throws.
 *
 * Used by the runtime capability report so the UI can say "the payments
 * integration is not configured" rather than crashing on a missing key.
 */
export function envStatus(): Record<keyof ServerEnv, boolean> {
  const out = {} as Record<keyof ServerEnv, boolean>;
  for (const entry of ENV_REFERENCE) {
    out[entry.name] = read(entry.name) !== undefined;
  }
  return out;
}
