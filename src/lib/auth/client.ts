import { createClient } from "@/lib/supabase/client";
import {
  authError,
  markAuthBackendReady,
  safeNextPath,
  type AuthClient,
  type AuthOutcome,
  type CallbackInput,
  type CallbackResult,
  type SignInInput,
  type SignUpInput,
  type SignUpResult,
} from "./types";

/**
 * Authentication against Supabase Auth.
 *
 * The contract in `types.ts` was written before this existed, and this
 * implements it without changing it. Three constraints it states are
 * enforced here rather than by convention:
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

/**
 * Maps a Supabase error to one of our codes.
 *
 * Matched on the machine-readable message where Supabase supplies one, with
 * the raw text deliberately not shown: "Invalid login credentials" is safe,
 * but "User already registered" is an enumeration oracle and would be a
 * disclosure if it ever reached a page.
 */
function mapError(error: { message?: string } | null | undefined): Parameters<typeof authError>[0] {
  const message = (error?.message ?? "").toLowerCase();

  // The user never sees the provider's wording, which makes a misclassified
  // failure hard to diagnose. In development the browser console gets it.
  if (process.env.NODE_ENV !== "production") {
    console.warn("[auth] provider error:", error?.message ?? error);
  }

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
  if (message.includes("weak password") || message.includes("password should")) {
    return "weak_password";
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

/** The redirect target for email links, built from the public app URL. */
function emailRedirectTo(path: string): string {
  const base = (
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  return `${base}${path}`;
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

  async updatePassword(input): Promise<AuthOutcome> {
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      password: input.password,
    });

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
    const next = safeNextPath(input.next, "/dashboard");

    // ── provider-side failures on the way in ───────────────────────────
    if (input.error) {
      const code = input.errorCode ?? "";
      const description = (input.errorDescription ?? "").toLowerCase();

      if (code.includes("expired") || description.includes("expired")) {
        return authError("link_expired");
      }
      if (code.includes("otp_expired")) return authError("link_expired");
      if (description.includes("already been used")) {
        return authError("link_already_used");
      }
      return authError("link_invalid");
    }

    // ── implicit flow ──────────────────────────────────────────────────
    // The session arrives in the URL fragment. It is accepted as-is: it was
    // issued by Supabase for this redirect, and the fragment is not sent to
    // the server, so nothing else can have consumed it.
    if (input.accessToken && input.refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: input.accessToken,
        refresh_token: input.refreshToken,
      });

      if (error) return authError(mapError(error));

      return {
        status: "ok",
        data: {
          intent: intentFor(input.type),
          next: next === "/" ? defaultNextFor(input.type) : next,
        },
      };
    }

    // ── cross-device email link ────────────────────────────────────────
    // `token_hash` is the stateless path: it works from any device because
    // it carries no session. This is what the email templates link to.
    if (input.tokenHash && input.type) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: input.tokenHash,
        type: input.type as "signup" | "email" | "recovery" | "invite" | "email_change",
      });

      if (error) return authError(mapError(error));

      return {
        status: "ok",
        data: {
          intent: intentFor(input.type),
          next: next === "/" ? defaultNextFor(input.type) : next,
        },
      };
    }

    // ── same-browser PKCE code ─────────────────────────────────────────
    // Works only in the browser that began the flow, which is why
    // token_hash is preferred for email links.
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
          data: { intent: intentFor(input.type), next },
        };
      }

      const { error } = await supabase.auth.exchangeCodeForSession(input.code);
      if (error) return authError(mapError(error));

      return {
        status: "ok",
        data: { intent: intentFor(input.type), next },
      };
    }

    // Nothing to act on. The page was opened directly, which happens when
    // someone follows a stale link or a mail client rewrites a URL.
    return authError("missing_code");
  },

  async signedInUser(): Promise<{ id: string; email: string } | null> {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user ? { id: user.id, email: user.email ?? "" } : null;
  },
};

function intentFor(type: string | null): CallbackResult["intent"] {
  if (type === "recovery") return "recovery";
  if (type === "email_change") return "email_change";
  if (type === "signup" || type === "invite") return "signup";
  return "signin";
}

function defaultNextFor(type: string | null): string {
  // Recovery goes to the password form; everything else goes to the app.
  return type === "recovery" ? "/reset-password" : "/dashboard";
}

// The client is implemented; whether it can reach Supabase depends on the
// configuration being present. Reporting the configuration rather than the
// code's existence is what makes an unconfigured deployment say so.
markAuthBackendReady(
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
);
