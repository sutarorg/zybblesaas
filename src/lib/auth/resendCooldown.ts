/**
 * Persisted cooldown for "resend verification email".
 *
 * Supabase enforces a per-user email window of roughly 60 seconds and returns
 * `over_email_send_rate_limit` past it. Mirroring that in the UI means the
 * user is told to wait instead of being refused, and persisting it means a
 * page refresh cannot be used to skip the wait.
 *
 * Implemented as a small external store so components can read it with
 * `useSyncExternalStore` — the correct React primitive for a value that lives
 * outside React, and one that hydrates cleanly because the server snapshot is
 * always 0.
 */

export const COOLDOWN_SECONDS = 60;

const STORAGE_PREFIX = "zybble.resend-after.";
const listeners = new Set<() => void>();

function key(email: string): string {
  return `${STORAGE_PREFIX}${email.trim().toLowerCase()}`;
}

function emit() {
  for (const listener of listeners) listener();
}

/** Subscribes to changes, including writes from another tab. */
export function subscribeToCooldown(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key.startsWith(STORAGE_PREFIX)) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * The timestamp after which another email may be requested, or 0.
 *
 * Returns a stable 0 when there is nothing stored so `useSyncExternalStore`
 * does not see a new value on every read.
 */
export function readCooldownUntil(email: string): number {
  if (!email) return 0;
  try {
    const raw = window.localStorage.getItem(key(email));
    if (!raw) return 0;
    const until = Number(raw);
    if (!Number.isFinite(until) || until <= Date.now()) return 0;
    return until;
  } catch {
    // Private browsing or storage disabled — treat as no cooldown.
    return 0;
  }
}

export function startCooldown(email: string): number {
  const until = Date.now() + COOLDOWN_SECONDS * 1000;
  try {
    window.localStorage.setItem(key(email), String(until));
  } catch {
    // Non-fatal: the in-memory countdown still runs for this page view.
  }
  emit();
  return until;
}

/** Server snapshot: there is no storage on the server. */
export function cooldownServerSnapshot(): number {
  return 0;
}
