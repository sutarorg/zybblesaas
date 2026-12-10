/**
 * Typed integration boundary for authentication.
 *
 * `lib/auth/client.ts` implements this against Supabase Auth. The
 * `not-implemented` outcome is not a placeholder any more: it is what a
 * deployment with no Supabase URL and publishable key gets, so the UI says
 * "not connected" rather than showing a fabricated success. The components
 * handle every outcome in `AuthOutcome`, so nothing in the UI changes when
 * the configuration arrives or goes away.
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
  /**
   * The password the account has today.
   *
   * Sent as `current_password` on `updateUser`. Supabase checks it only when
   * the project has "Require current password when updating" switched on;
   * with that setting off the field is ignored. The password-reset form does
   * not send it — a recovery session is exempt from the check.
   */
  currentPassword?: string;
  /**
   * The one-time code from `reauthenticate()`, when the project requires
   * reauthentication for a session older than 24 hours.
   */
  nonce?: string;
};
export type ResendVerificationInput = {
  email: string;
};
/** Starts the Google OAuth flow. No credentials and no scopes travel with it. */
export type GoogleSignInInput = {
  /** Internal path to return to. Validated before it is used. */
  next?: string | null;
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
  /** The new password is the one the account already has. */
  | "same_password"
  | "current_password_incorrect"
  /**
   * Supabase asked for the current password and none was sent. In Set
   * password mode this means the account already has a password that Zybble
   * has no record of — see `lib/auth/methods.ts`.
   */
  | "current_password_required"
  | "reauthentication_required"
  | "reauthentication_invalid"
  | "link_expired"
  | "link_invalid"
  | "link_already_used"
  /** A PKCE link opened somewhere other than the browser that began the flow. */
  | "link_other_browser"
  | "missing_code"
  /** An OAuth authorisation code that is no longer usable. */
  | "code_expired"
  | "code_invalid"
  /** The visitor closed or refused Google's consent screen. */
  | "oauth_cancelled"
  /** Google or Supabase refused the sign-in for any other reason. */
  | "oauth_failed"
  /** The Supabase project has the Google provider switched off. */
  | "provider_disabled"
  /** This deployment has no Supabase URL and publishable key. */
  | "not_configured"
  | "session_missing"
  | "network"
  | "unknown";
export type AuthOutcome<TData = undefined> =
  | { status: "ok"; data: TData }
  | { status: "error"; code: AuthErrorCode; message: string }
  /** The deployment has no authentication configuration. Nothing was sent. */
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
  /**
   * The provider that established the session — `"google"`, `"email"`, or
   * null when it could not be read. It describes this sign-in only, never
   * which methods the account has; that is `lib/auth/methods.ts`.
   */
  provider: string | null;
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
  same_password:
    "That's the password this account already has. Choose a different one.",
  current_password_incorrect:
    "That isn't your current password. Check it and try again.",
  current_password_required:
    "This account already has a password. Enter your current password to change it, or send a reset link if you don't remember it.",
  reauthentication_required:
    "For security, this change needs the one-time code we email you. Request a code and enter it to continue.",
  reauthentication_invalid:
    "That code isn't right or has expired. Check the email and try again, or send a new code.",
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
  code_expired:
    "That sign-in took too long and expired. Start again from the sign-in page.",
  code_invalid:
    "That sign-in request is no longer valid. It may have already been used. Start again from the sign-in page.",
  oauth_cancelled:
    "Google sign-in was cancelled. Nothing was changed — you can try again whenever you're ready.",
  oauth_failed:
    "Google sign-in couldn't be completed. Try again in a moment, or sign in with your email and password.",
  provider_disabled:
    "Google sign-in isn't enabled for this Zybble deployment. Sign in with your email and password instead.",
  not_configured:
    "Authentication isn't configured on this deployment yet, so the request was not sent.",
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
  /**
   * Starts Google sign-in. On `ok` the browser is already navigating to
   * Google; there is no signed-in state to render until the callback runs.
   */
  signInWithGoogle(input: GoogleSignInInput): Promise<AuthOutcome>;
  /**
   * Emails a one-time code for a password change on an older session.
   * The code is passed to `updatePassword` as `nonce`.
   */
  requestReauthentication(): Promise<AuthOutcome>;
  resendVerification(input: ResendVerificationInput): Promise<AuthOutcome>;
  completeCallback(input: CallbackInput): Promise<AuthOutcome<CallbackResult>>;
  /** The signed-in user, or null. Revalidated against Supabase, not read
   *  from the cookie. `provider` is the provider of the latest sign-in. */
  signedInUser(): Promise<{
    id: string;
    email: string;
    provider: string | null;
  } | null>;
}

/* ------------------------------------------------------------- capabilities */
/** The OAuth providers this application offers. Google is the only one. */
export type SocialProvider = "google";

export const AUTH_BACKEND: {
  ready: boolean;
  provider: string;
  rememberMe: boolean;
  socialProviders: SocialProvider[];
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
   * What the application can do, not what the Supabase project has switched
   * on. Google sign-in is implemented and offered; whether the project has
   * the Google provider enabled is checked when the button is pressed, and
   * reported as `provider_disabled` if it does not.
   */
  socialProviders: ["google"] as SocialProvider[],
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
