/**
 * Typed integration boundary for authentication.
 *
 * Phase 3 builds the complete frontend. No authentication backend is wired:
 * every method below resolves to `not-implemented`, and the UI renders an
 * honest notice for that outcome rather than a fabricated success.
 *
 * Phase 6 implements `lib/auth/client.ts` against Supabase Auth and flips
 * `AUTH_BACKEND.ready`. Nothing in the UI needs to change when that happens —
 * the components already handle every outcome in `AuthOutcome`.
 *
 * Design constraints that must survive the Supabase implementation:
 *
 *  - **Never surface a raw provider error.** Supabase error strings leak
 *    internals and, in the case of sign-in, leak whether an account exists.
 *    Map them to an `AuthErrorCode` and use the message from
 *    `AUTH_ERROR_MESSAGES`.
 *  - **Never confirm or deny that an email is registered.** Password reset
 *    and resend-verification must return the same outcome either way.
 *  - **Never place a secret in client code.** Only the Supabase URL and the
 *    publishable/anon key belong in the browser bundle.
 */

/* ------------------------------------------------------------------ inputs */

export type SignInInput = {
  email: string;
  password: string;
};

export type SignUpInput = {
  fullName: string;
  email: string;
  password: string;
};

export type PasswordResetRequestInput = {
  email: string;
};

export type PasswordUpdateInput = {
  password: string;
};

export type ResendVerificationInput = {
  email: string;
};

/** Everything the callback page can receive from Supabase. */
export type CallbackInput = {
  /** PKCE authorisation code — only valid in the browser that began the flow. */
  code: string | null;
  /** Hashed email token — stateless, works from any device. Preferred. */
  tokenHash: string | null;
  /**
   * Implicit-flow session, delivered in the URL fragment rather than the
   * query string. The fragment never reaches a server, so the page has to
   * read it itself.
   */
  accessToken: string | null;
  refreshToken: string | null;
  /** Supabase `EmailOtpType`: signup, email, recovery, invite, email_change. */
  type: string | null;
  /** Provider error passed back on the query string. */
  error: string | null;
  errorCode: string | null;
  errorDescription: string | null;
  /** Internal path to continue to. Validated before use. */
  next: string | null;
};

/* ----------------------------------------------------------------- outcomes */

export type AuthErrorCode =
  | "invalid_credentials"
  | "email_not_confirmed"
  | "rate_limited"
  | "weak_password"
  | "link_expired"
  | "link_invalid"
  | "link_already_used"
  /** A PKCE link opened somewhere other than the browser that began the flow. */
  | "link_other_browser"
  | "missing_code"
  | "session_missing"
  | "network"
  | "unknown";

export type AuthOutcome<TData = undefined> =
  | { status: "ok"; data: TData }
  | { status: "error"; code: AuthErrorCode; message: string }
  /** Phase 3 only. Removed from the union's practical reach in Phase 6. */
  | { status: "not-implemented"; message: string };

export type SignUpResult = {
  /**
   * True when Supabase created the user but withheld a session pending email
   * confirmation — i.e. `data.user && !data.session`. The UI routes to
   * /verify-email in that case and to the app otherwise.
   */
  requiresEmailVerification: boolean;
  email: string;
};

export type CallbackResult = {
  /** What the link was for, once verified. Drives the success copy. */
  intent: "signup" | "recovery" | "email_change" | "signin";
  /** Where to send the user next. Already validated as an internal path. */
  next: string;
};

/* --------------------------------------------------- user-facing messages */

/**
 * The only authentication error copy the user ever sees.
 *
 * `invalid_credentials` is deliberately vague: it must read identically
 * whether the email is unknown or the password is wrong, or it becomes an
 * account-enumeration oracle.
 */
export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  invalid_credentials:
    "That email and password combination doesn't match an account. Check both and try again.",
  email_not_confirmed:
    "This account hasn't been verified yet. Check your inbox for the verification link.",
  rate_limited:
    "Too many attempts. Wait a minute before trying again.",
  weak_password:
    "That password doesn't meet the requirements. Try a longer one.",
  link_expired:
    "This link has expired. Request a new one and it will arrive within a few minutes.",
  link_invalid:
    "This link isn't valid. It may have been altered in transit — request a new one.",
  link_already_used:
    "This link has already been used. If it worked, you can sign in now.",
  link_other_browser:
    "This link only works in the browser you started in. Open it there, or request a new one.",
  missing_code:
    "This page was opened without a valid authentication link.",
  session_missing:
    "We couldn't start a session from this link. Try signing in instead.",
  network:
    "We couldn't reach the server. Check your connection and try again.",
  unknown:
    "Something went wrong on our side. Try again in a moment.",
};

export function authError(code: AuthErrorCode): Extract<
  AuthOutcome<never>,
  { status: "error" }
> {
  return { status: "error", code, message: AUTH_ERROR_MESSAGES[code] };
}

/* ------------------------------------------------------------- the contract */

export function markAuthBackendReady(ready: boolean): void {
  AUTH_BACKEND.ready = ready;
}

export interface AuthClient {
  signIn(input: SignInInput): Promise<AuthOutcome>;
  signUp(input: SignUpInput): Promise<AuthOutcome<SignUpResult>>;
  requestPasswordReset(
    input: PasswordResetRequestInput,
  ): Promise<AuthOutcome>;
  updatePassword(input: PasswordUpdateInput): Promise<AuthOutcome>;
  resendVerification(input: ResendVerificationInput): Promise<AuthOutcome>;
  completeCallback(input: CallbackInput): Promise<AuthOutcome<CallbackResult>>;
  /** The signed-in user, or null. Revalidated against Supabase, not read
   *  from the cookie. */
  signedInUser(): Promise<{ id: string; email: string } | null>;
}

/* ------------------------------------------------------------- capabilities */

export const AUTH_BACKEND: {
  ready: boolean;
  provider: string;
  rememberMe: boolean;
  socialProviders: string[];
} = {
  /**
   * True once the Supabase client is wired *and* its configuration is
   * present. The code is implemented either way; what this reports is
   * whether an authentication request can actually be made — so an operator
   * sees "not configured" rather than an unexplained failure.
   */
  ready: false,
  provider: "Supabase Auth",
  /**
   * "Remember me" is NOT offered.
   *
   * Supabase's `signInWithPassword` has no per-call session-duration option.
   * Implementing it honestly means the server client varying the auth cookie's
   * `maxAge` between a session cookie and a persistent one, which is a
   * deliberate backend decision that has not been made. Rendering a checkbox
   * that controls nothing would be a lie about how the session behaves, so
   * the control is omitted until the session design supports it.
   */
  rememberMe: false,
  /**
   * Social sign-in is NOT offered. No OAuth provider has been configured, and
   * buttons that cannot complete a flow are worse than no buttons.
   */
  socialProviders: [] as string[],
} as const;

/* ------------------------------------------------------------ redirect guard */

/**
 * Only ever follow an internal path.
 *
 * `//evil.com` and `/\evil.com` are both treated as protocol-relative URLs by
 * browsers, so a naive `startsWith("/")` check is an open redirect.
 */
export function safeNextPath(raw: string | null, fallback = "/"): string {
  if (!raw) return fallback;
  if (!raw.startsWith("/")) return fallback;
  if (raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  return raw;
}
