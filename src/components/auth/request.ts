import { AUTH_BACKEND, type AuthOutcome } from "@/lib/auth/types";

/**
 * Runs an authentication request — or says plainly why it could not be sent.
 *
 * `AUTH_BACKEND.ready` reports whether this deployment has an authentication
 * provider configured, which is not the same thing as the client being
 * written: the code is complete either way. Without the check, an
 * unconfigured deployment throws while building the provider client and the
 * form reports "we couldn't reach the server", which reads like an outage
 * rather than a missing setting.
 *
 * The outcome is the contract's `not-implemented` status, so every form
 * already has a state for it: a warning notice, never a success.
 */
export function authRequest<T>(
  send: () => Promise<AuthOutcome<T>>,
): Promise<AuthOutcome<T>> {
  if (AUTH_BACKEND.ready) return send();

  return Promise.resolve({
    status: "not-implemented",
    message: `${AUTH_BACKEND.provider} is not configured on this deployment yet, so the request was not sent. Add the project URL and publishable key to enable it.`,
  });
}
