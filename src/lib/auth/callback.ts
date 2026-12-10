/**
 * The pure parts of `/auth/callback`: where the visitor goes next, what the
 * link was for, and what a provider error in the URL means.
 *
 * They live apart from `client.ts` so the callback page and the tests can
 * use them without constructing a Supabase client.
 */
import { safeNext } from "./safe-next";
import {
  safeNextPath,
  type AuthErrorCode,
  type CallbackInput,
  type CallbackResult,
} from "./types";

/**
 * Where to continue after the link is verified.
 *
 * Two guards, because the value comes from the address bar. `safeNextPath`
 * rejects anything that is not a path inside this application; `safeNext`
 * additionally refuses to send a signed-in visitor back to the sign-in or
 * sign-up page. With nothing asked for, a recovery link goes to the password
 * form and everything else — including a new Google sign-up — goes to the
 * dashboard.
 */
export function resolveCallbackNext(
  raw: string | null,
  type: string | null,
): string {
  const requested = safeNextPath(raw, "/");
  if (requested === "/") return type === "recovery" ? "/reset-password" : "/dashboard";
  return safeNext(requested);
}

export function callbackIntent(type: string | null): CallbackResult["intent"] {
  if (type === "recovery") return "recovery";
  if (type === "email_change") return "email_change";
  if (type === "signup" || type === "invite") return "signup";
  return "signin";
}

/**
 * The `error` values the OAuth specification defines. Supabase uses the same
 * names for its own refusals, chosen by HTTP status.
 */
const OAUTH_ERRORS = new Set([
  "server_error",
  "temporarily_unavailable",
  "invalid_request",
  "unauthorized_client",
  "invalid_grant",
]);

/** Words that only an email-link failure uses. */
const EMAIL_LINK_WORDS = /\b(link|token|verification|verify)\b/;

/**
 * Turns the `error`, `error_code` and `error_description` Supabase puts in
 * the URL into one of our codes, or null when the URL carries no error.
 *
 * The order matters, because Supabase reuses the same `error` values for
 * different situations:
 *
 *  - **PKCE and OAuth state.** A flow state can fail before the visitor
 *    returns — not found, expired, already used — and arrives as
 *    `error=invalid_request` with a `flow_state_*` or `bad_oauth_state` code.
 *  - **Email links.** Supabase answers a dead link with `otp_expired`, and
 *    its redirect turns that 403 into `error=access_denied` — the very value
 *    Google sends for a closed consent screen. The code is what tells them
 *    apart, so it is read first.
 *  - **OAuth.** Google reports a closed or refused consent screen as
 *    `error=access_denied` with no `error_code`. Supabase reuses
 *    `access_denied` for its own refusals (sign-ups disabled, a banned
 *    account, an address that already belongs to someone else) and always
 *    adds an `error_code` to those, so "cancelled" is only ever said when
 *    there is no code.
 *
 * The raw description is never shown: it can name the provider's internals
 * or say whether an address is registered.
 */
export function classifyCallbackError(
  input: Pick<CallbackInput, "error" | "errorCode" | "errorDescription">,
): AuthErrorCode | null {
  const error = (input.error ?? "").toLowerCase();
  const code = (input.errorCode ?? "").toLowerCase();
  const description = (input.errorDescription ?? "").toLowerCase();
  if (!error && !code && !description) return null;

  if (code.includes("flow_state") || code.includes("code_verifier")) {
    if (code.includes("expired")) return "code_expired";
    // The verifier lives in the browser that started the flow, so a missing
    // or wrong one means the link was opened somewhere else.
    if (code.includes("code_verifier")) return "link_other_browser";
    return "code_invalid";
  }
  // The state that ties Google's answer back to the attempt that began here.
  if (code.includes("oauth_state") || code.includes("oauth_client_state")) {
    return code.includes("expired") ? "code_expired" : "code_invalid";
  }

  // Email links, by their own code.
  if (code.startsWith("otp_")) {
    return code.includes("expired") ? "link_expired" : "link_invalid";
  }

  if (error === "access_denied") return code ? "oauth_failed" : "oauth_cancelled";
  if (OAUTH_ERRORS.has(error)) {
    // A 400 can be either flow. Supabase's wording for a malformed email
    // link names the link, the token or the verification; an OAuth refusal
    // does not.
    if (code && EMAIL_LINK_WORDS.test(description)) {
      if (description.includes("expired")) return "link_expired";
      if (description.includes("already")) return "link_already_used";
      return "link_invalid";
    }
    return "oauth_failed";
  }

  if (code.includes("expired") || description.includes("expired")) {
    return "link_expired";
  }
  if (
    code.includes("already") ||
    description.includes("already been used") ||
    description.includes("already used")
  ) {
    return "link_already_used";
  }
  if (description.includes("invalid") || description.includes("denied")) {
    return "link_invalid";
  }
  return "unknown";
}
