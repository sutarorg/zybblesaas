import type { UserAttributes } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { publicEnv } from "@/lib/env";
import { callbackIntent, classifyCallbackError, resolveCallbackNext } from "./callback";
import { safeNext } from "./safe-next";
import {
  AUTH_BACKEND,
  authError,
  markAuthBackendReady,
  type AuthClient,
  type AuthErrorCode,
  type AuthOutcome,
  type CallbackInput,
  type CallbackResult,
  type GoogleSignInInput,
  type PasswordUpdateInput,
  type SignInInput,
  type SignUpInput,
  type SignUpResult,
} from "./types";

/**
 * Authentication against Supabase Auth.
 *
 * Three constraints the contract in `types.ts` states are enforced here
 * rather than by convention:
 *
 *  - **No raw provider error ever reaches the user.** Supabase messages leak
 *    internals and, on sign-in, leak whether an account exists. Every
 *    failure is mapped to an `AuthErrorCode` and the copy comes from
 *    `AUTH_ERROR_MESSAGES`.
 *  - **An email is never confirmed or denied as registered.** Password reset
 *    and resend-verification return the same success outcome whether or not
 *    the address exists — the provider behaves that way and so do we.
 *  - **No secret reaches the browser.** Only the project URL and the
 *    publishable key are used here; the secret key lives in
 *    `lib/supabase/admin.ts` and is never imported into a client component.
 */

/** The parts of a Supabase error `mapError` reads. */
type ProviderError = {
  message?: string;
  code?: string;
  name?: string;
  status?: number;
};

/**
 * Maps a Supabase error to one of our codes.
 *
 * Matched on Supabase's machine-readable `code` first — it is stable and
 * unambiguous, where the message is neither ("Current password required when
 * setting new password." is sent both for a missing and for a wrong current
 * password). The message is the fallback for servers that send no code.
 *
 * The raw text is deliberately never shown: "Invalid login credentials" is
 * safe, but "User already registered" is an enumeration oracle and would be
 * a disclosure if it ever reached a page.
 */
export function mapError(
  error: ProviderError | null | undefined,
): AuthErrorCode {
  const code = (error?.code ?? "").toLowerCase();
  const name = error?.name ?? "";
  const message = (error?.message ?? "").toLowerCase();
  // The user never sees the provider's wording, which makes a misclassified
  // failure hard to diagnose. In development the browser console gets it.
  if (process.env.NODE_ENV !== "production") {
    console.warn("[auth] provider error:", error?.code ?? name, error?.message ?? error);
  }

  switch (code) {
    case "invalid_credentials":
      return "invalid_credentials";
    case "email_not_confirmed":
      return "email_not_confirmed";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
    case "over_sms_send_rate_limit":
      return "rate_limited";
    case "weak_password":
      return "weak_password";
    case "same_password":
      return "same_password";
    case "current_password_invalid":
      return "current_password_incorrect";
    case "current_password_required":
      return "current_password_required";
    case "reauthentication_needed":
      return "reauthentication_required";
    case "reauthentication_not_valid":
      return "reauthentication_invalid";
    case "otp_expired":
      return "link_expired";
    case "flow_state_expired":
      return "code_expired";
    case "flow_state_not_found":
    case "flow_state_already_used":
    case "invalid_grant":
      return "code_invalid";
    case "bad_code_verifier":
    case "pkce_code_verifier_not_found":
      return "link_other_browser";
    case "session_not_found":
      return "session_missing";
    default:
      break;
  }

  if (name === "AuthSessionMissingError") return "session_missing";
  if (name === "AuthPKCECodeVerifierMissingError") return "link_other_browser";
  if (name === "AuthRetryableFetchError") return "network";
  if (error?.status === 429) return "rate_limited";

  if (message.includes("rate limit") || message.includes("too many")) {
    return "rate_limited";
  }
  if (
    message.includes("invalid login credentials") ||
    message.includes("invalid credentials")
  ) {
    return "invalid_credentials";
  }
  if (message.includes("email not confirmed") || message.includes("not confirmed")) {
    return "email_not_confirmed";
  }
  if (message.includes("current password")) return "current_password_incorrect";
  if (message.includes("requires reauthentication")) {
    return "reauthentication_required";
  }
  if (message.includes("nonce")) return "reauthentication_invalid";
  if (message.includes("different from the old password")) return "same_password";
  if (message.includes("weak password") || message.includes("password should")) {
    return "weak_password";
  }
  if (
    message.includes("unsupported provider") ||
    message.includes("provider is not enabled")
  ) {
    return "provider_disabled";
  }
  if (message.includes("expired")) return "link_expired";
  // A PKCE code can only be exchanged by the browser that stored the
  // verifier. Opened anywhere else — another device, a different browser, a
  // webmail preview — the exchange fails with one of these.
  if (
    message.includes("code verifier") ||
    message.includes("flow state") ||
    message.includes("flow_state") ||
    message.includes("pkce")
  ) {
    return "link_other_browser";
  }
  if (message.includes("already been used") || message.includes("already used")) {
    return "link_already_used";
  }
  if (message.includes("invalid") && message.includes("token")) return "link_invalid";
  if (message.includes("network") || message.includes("fetch")) return "network";
  return "unknown";
}

/** The deployed origin, from the public app URL. */
function appUrl(path: string): string {
  const base = (
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  return `${base}${path}`;
}

/** The redirect target for email links, built from the public app URL. */
function emailRedirectTo(path: string): string {
  return appUrl(path);
}

/**
 * The redirect target for Google.
 *
 * `/auth/callback` on its own is the common case, so it is sent exactly as
 * the Supabase allow-list will list it. A destination is appended only when
 * the visitor asked for a specific page, and only after `safeNext` has
 * proved it is a path inside this application — Supabase echoes the whole
 * query string back, so anything else here would become an open redirect.
 */
function googleRedirectTo(next: string | null): string {
  const destination = safeNext(next);
  if (destination === "/dashboard") return appUrl("/auth/callback");
  return appUrl(`/auth/callback?next=${encodeURIComponent(destination)}`);
}

/** How long to wait for the provider-availability check. */
const SETTINGS_TIMEOUT_MS = 4_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Whether the Supabase project has the Google provider switched on.
 *
 * `signInWithOAuth` does not contact Supabase: it builds the authorisation
 * URL and navigates. A project with Google disabled would therefore only
 * fail *after* the visitor has left the site, on a raw Supabase error page.
 * `/auth/v1/settings` is public (the publishable key is enough) and says
 * which providers are enabled, so the button can fail honestly instead.
 *
 * Returns null when the answer cannot be established — offline, a proxy in
 * the way, an unexpected body. That is not a reason to refuse the attempt:
 * the visitor is sent to Supabase as usual and Supabase decides.
 */
async function googleProviderEnabled(): Promise<boolean | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SETTINGS_TIMEOUT_MS);
  try {
    const env = publicEnv();
    const response = await fetch(
      `${env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/auth/v1/settings`,
      {
        method: "GET",
        headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
        signal: controller.signal,
        cache: "no-store",
      },
    );
    if (!response.ok) return null;
    const body: unknown = await response.json();
    if (!isRecord(body) || !isRecord(body.external)) return null;
    return body.external.google === true;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** The provider of the session that was just established, if it can be read. */
function providerOf(
  user: { app_metadata?: { provider?: string } } | null | undefined,
): string | null {
  const provider = user?.app_metadata?.provider;
  return typeof provider === "string" ? provider : null;
}

export const authClient: AuthClient = {
  async signIn(input: SignInInput): Promise<AuthOutcome> {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });
    // A wrong password and an unknown address produce the same outcome
    // here, by design. Telling them apart would let anyone enumerate
    // accounts.
    if (error) return authError(mapError(error));
    return { status: "ok", data: undefined };
  },
  async signUp(input: SignUpInput): Promise<AuthOutcome<SignUpResult>> {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: { full_name: input.fullName },
        emailRedirectTo: emailRedirectTo("/auth/callback"),
      },
    });
    if (error) return authError(mapError(error));
    // Supabase returns a user with no session when email confirmation is
    // required. When email confirmation is turned off in the project it
    // returns both — which is the "you are signed in" path.
    const requiresEmailVerification = Boolean(data.user && !data.session);
    return {
      status: "ok",
      data: { requiresEmailVerification, email: input.email },
    };
  },
  async requestPasswordReset(input): Promise<AuthOutcome> {
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(input.email, {
      // The link lands on the recovery callback, which routes to
      // /reset-password once the session is established.
      redirectTo: emailRedirectTo("/auth/callback?next=/reset-password"),
    });
    // Same outcome whether or not the address exists. The provider's own
    // behaviour is the same, and reporting anything else would be an
    // enumeration oracle.
    if (error && mapError(error) === "rate_limited") {
      return authError("rate_limited");
    }
    return { status: "ok", data: undefined };
  },
  async updatePassword(input: PasswordUpdateInput): Promise<AuthOutcome> {
    const supabase = createClient();
    // Only the fields that apply are sent. A Set password form has no
    // current password to send, and an empty `current_password` would be
    // read by Supabase as "supplied, and wrong".
    const attributes: UserAttributes = { password: input.password };
    if (input.currentPassword) attributes.current_password = input.currentPassword;
    if (input.nonce) attributes.nonce = input.nonce;
    const { error } = await supabase.auth.updateUser(attributes);
    if (error) return authError(mapError(error));
    return { status: "ok", data: undefined };
  },
  async signInWithGoogle(input: GoogleSignInInput): Promise<AuthOutcome> {
    if (!AUTH_BACKEND.ready) return authError("not_configured");
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      // The public variables are missing, so the client cannot be built.
      return authError("not_configured");
    }
    if ((await googleProviderEnabled()) === false) {
      return authError("provider_disabled");
    }
    // No `scopes`: Supabase asks Google for its default sign-in scopes
    // (email and profile) and nothing else. No Drive, no YouTube.
    // The SDK stores the PKCE verifier in a cookie and navigates to
    // Supabase's authorisation endpoint, which redirects on to Google.
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: googleRedirectTo(input.next ?? null) },
    });
    if (error) return authError(mapError(error));
    // The SDK reports no error when it has nowhere to send the browser — it
    // returns success with no URL. Without this check the button would say
    // "Redirecting to Google" for ever.
    if (!data?.url) return authError("oauth_failed");
    return { status: "ok", data: undefined };
  },
  async requestReauthentication(): Promise<AuthOutcome> {
    const supabase = createClient();
    // Emails a one-time code to the confirmed address on the account. The
    // code is single-use and is passed back as `nonce`.
    const { error } = await supabase.auth.reauthenticate();
    if (error) return authError(mapError(error));
    return { status: "ok", data: undefined };
  },
  async resendVerification(input): Promise<AuthOutcome> {
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: input.email,
      options: { emailRedirectTo: emailRedirectTo("/auth/callback") },
    });
    // Deliberately the same outcome for an address that has no account.
    if (error && mapError(error) === "rate_limited") {
      return authError("rate_limited");
    }
    return { status: "ok", data: undefined };
  },
  async completeCallback(
    input: CallbackInput,
  ): Promise<AuthOutcome<CallbackResult>> {
    const supabase = createClient();
    // ── provider-side failures on the way in ───────────────────────────
    const failure = classifyCallbackError(input);
    if (failure) return authError(failure);
    const next = resolveCallbackNext(input.next, input.type);

    // ── implicit flow ──────────────────────────────────────────────────
    // The session arrives in the URL fragment. It is accepted as-is: it was
    // issued by Supabase for this redirect, and the fragment is not sent to
    // the server, so nothing else can have consumed it.
    if (input.accessToken && input.refreshToken) {
      const { data, error } = await supabase.auth.setSession({
        access_token: input.accessToken,
        refresh_token: input.refreshToken,
      });
      if (error) return authError(mapError(error));
      return {
        status: "ok",
        data: {
          intent: callbackIntent(input.type),
          next,
          provider: providerOf(data.session?.user),
        },
      };
    }

    // ── cross-device email link ────────────────────────────────────────
    // `token_hash` is the stateless path: it works from any device because
    // it carries no session. This is what the email templates link to.
    if (input.tokenHash && input.type) {
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: input.tokenHash,
        type: input.type as "signup" | "email" | "recovery" | "invite" | "email_change",
      });
      if (error) return authError(mapError(error));
      return {
        status: "ok",
        data: {
          intent: callbackIntent(input.type),
          next,
          provider: providerOf(data.user),
        },
      };
    }

    // ── same-browser PKCE code ─────────────────────────────────────────
    // Works only in the browser that began the flow, which is why
    // token_hash is preferred for email links. Google sign-in always takes
    // this path.
    //
    // The browser client redeems `?code=` by itself while it initialises,
    // then takes the code out of the address bar. So by the time this runs
    // the exchange may already have happened — and redeeming it a second
    // time fails on a verifier that has been consumed, which is exactly the
    // "Verification failed" a working link used to produce. `getSession()`
    // waits for that initialisation, so the session it returns is the
    // result of it.
    if (input.code) {
      const { data: existing } = await supabase.auth.getSession();
      const codeStillInUrl =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).has("code");
      if (existing.session && !codeStillInUrl) {
        return {
          status: "ok",
          data: {
            intent: callbackIntent(input.type),
            next,
            provider: providerOf(existing.session.user),
          },
        };
      }
      const { data, error } = await supabase.auth.exchangeCodeForSession(
        input.code,
      );
      if (error) return authError(mapError(error));
      return {
        status: "ok",
        data: {
          intent: callbackIntent(input.type),
          next,
          provider: providerOf(data.session?.user),
        },
      };
    }

    // Nothing to act on. The page was opened directly, which happens when
    // someone follows a stale link or a mail client rewrites a URL.
    return authError("missing_code");
  },
  async signedInUser(): Promise<{
    id: string;
    email: string;
    provider: string | null;
  } | null> {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user
      ? { id: user.id, email: user.email ?? "", provider: providerOf(user) }
      : null;
  },
};

// The client is implemented; whether it can reach Supabase depends on the
// configuration being present. Reporting the configuration rather than the
// code's existence is what makes an unconfigured deployment say so.
markAuthBackendReady(
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
);
