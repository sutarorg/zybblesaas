import { backendStatus, type BackendStatus } from "./capabilities";

/**
 * The real connection state, read from the server's own environment.
 *
 * Each service is judged by its own variables. "Configured" means the
 * credentials are present, nothing more: this is not a health check and does
 * not prove the credentials work. It is enough to stop the interface
 * claiming a service is connected because an unrelated variable is set.
 *
 * Import this only from server components, route handlers and server
 * actions. The client receives the result as a prop.
 */

const has = (...names: string[]): boolean =>
  names.every((name) => Boolean(process.env[name]?.trim()));

const flags = () => ({
  database: has(
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_SECRET_KEY",
  ),
  storage: has(
    "R2_ACCOUNT_ID",
    "R2_ACCESS_KEY_ID",
    "R2_SECRET_ACCESS_KEY",
    "R2_PRIVATE_BUCKET",
  ),
  processing: has("CLIPSDK_API_KEY", "CLIPSDK_WEBHOOK_SECRET"),
  payments: has(
    "DODO_PAYMENTS_API_KEY",
    "DODO_PAYMENTS_WEBHOOK_KEY",
    "DODO_PAYMENTS_ENVIRONMENT",
  ),
});

export function dashboardBackendStatus(): BackendStatus {
  return backendStatus(flags(), "dashboard");
}

export function adminBackendStatus(): BackendStatus {
  const f = flags();
  return backendStatus(
    {
      ...f,
      queue: has("CRON_SECRET"),
      webhooks: f.processing && f.payments,
    },
    "admin",
  );
}
