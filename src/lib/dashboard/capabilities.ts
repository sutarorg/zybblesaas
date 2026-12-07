/**
 * Which backends are connected — the shape of the answer, not the answer.
 *
 * A client component cannot know whether Cloudflare R2 or ClipSDK is
 * configured: their variables are server-only and are not in the browser
 * bundle. The old constants here inferred every service from the one public
 * variable, so a deployment with Supabase and nothing else reported storage,
 * processing and payments as connected, and the notices built from it were
 * wrong in both directions.
 *
 * So the server reads its own environment (`capabilities.server.ts`) and
 * passes the result down as a prop. This module stays free of server
 * dependencies so both sides can import the types.
 */

export type BackendService = {
  name: string;
  connected: boolean;
  /** Present on the content inventory: reads work, writes do not. */
  readOnly?: boolean;
};

export type BackendStatus = {
  /**
   * True when the database is configured. It is the one service everything
   * else is built on, so it is what decides whether the application can
   * work at all.
   */
  ready: boolean;
  services: Record<string, BackendService>;
};

export type BackendFlags = {
  database: boolean;
  storage: boolean;
  processing: boolean;
  payments: boolean;
  /** Admin only: the shared secret that authenticates the worker. */
  queue?: boolean;
  /** Admin only: the signing secrets for inbound provider webhooks. */
  webhooks?: boolean;
};

export function backendStatus(
  flags: BackendFlags,
  surface: "dashboard" | "admin",
): BackendStatus {
  const services: Record<string, BackendService> = {
    database: { name: "Supabase", connected: flags.database },
    storage: { name: "Cloudflare R2", connected: flags.storage },
    processing: { name: "ClipSDK", connected: flags.processing },
    payments: { name: "Dodo Payments", connected: flags.payments },
  };

  if (surface === "admin") {
    services.queue = {
      name: "Background worker",
      connected: flags.queue ?? false,
    };
    services.webhooks = {
      name: "Provider webhooks",
      connected: flags.webhooks ?? false,
    };
    services.content = {
      name: "Content inventory",
      connected: true,
      /** Reads work from the content modules; writes go through the audited admin API. */
      readOnly: !flags.database,
    };
  }

  return { ready: flags.database, services };
}

/**
 * True when the public Supabase configuration is present in this bundle.
 *
 * The one thing a browser can know truthfully, because the variable is
 * public by definition. Client components use it to avoid sending a request
 * that is certain to fail; they do not use it to claim anything about the
 * other services.
 */
export const SUPABASE_CONFIGURED = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
);
