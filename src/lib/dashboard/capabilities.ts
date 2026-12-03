/**
 * Which backends are connected.
 *
 * Separated from `data.ts` because that module imports `next/headers` — via
 * the Supabase server client — and is therefore server-only. The application
 * shells are client components and need this constant to decide whether to
 * render the "nothing is connected" notice, so it lives in a module with no
 * server dependencies and can be imported from either side.
 *
 * Flipping `ready` to true is the Phase 6 change that makes the notices
 * disappear; the components already read it rather than hard-coding.
 */
/**
 * True when the Supabase configuration is present.
 *
 * The code is wired either way; what this reports is whether a request can
 * actually be made. An unconfigured deployment should say "not configured"
 * rather than sending requests that fail — the honest answer, and it stops
 * the interface making calls it knows will not work.
 */
const configured = Boolean(
  typeof process !== "undefined"
    ? process.env.NEXT_PUBLIC_SUPABASE_URL
    : (globalThis as { __ZYBBLE_CONFIGURED__?: boolean }).__ZYBBLE_CONFIGURED__,
);

export const DASHBOARD_BACKEND = {
  ready: configured,
  services: {
    database: { name: "Supabase", connected: configured },
    storage: { name: "Cloudflare R2", connected: configured },
    processing: { name: "ClipSDK", connected: configured },
    payments: { name: "Dodo Payments", connected: configured },
  },
} as const;

export const ADMIN_BACKEND = {
  ready: configured,
  services: {
    database: { name: "Supabase", connected: configured },
    storage: { name: "Cloudflare R2", connected: configured },
    processing: { name: "ClipSDK", connected: configured },
    payments: { name: "Dodo Payments", connected: configured },
    queue: { name: "Background worker", connected: configured },
    webhooks: { name: "Provider webhooks", connected: configured },
    content: {
      name: "Content inventory",
      connected: true,
      /** Reads work from the content modules; writes go through the audited admin API. */
      readOnly: !configured,
    },
  },
} as const;
