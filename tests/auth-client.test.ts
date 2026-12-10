import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_BACKEND, type CallbackInput } from "@/lib/auth/types";

/**
 * The Supabase-backed auth client, with the Supabase client replaced.
 *
 * What is under test is everything between the SDK and the page: which
 * fields are sent, which of our codes a provider error becomes, and the
 * order the callback tries its options in. The SDK's own behaviour — that it
 * navigates to Google, that it redeems a PKCE code on start-up — is real
 * code we do not re-test here.
 */

const h = vi.hoisted(() => {
  const auth = {
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updateUser: vi.fn(),
    signInWithOAuth: vi.fn(),
    reauthenticate: vi.fn(),
    resend: vi.fn(),
    setSession: vi.fn(),
    verifyOtp: vi.fn(),
    getSession: vi.fn(),
    exchangeCodeForSession: vi.fn(),
    getUser: vi.fn(),
  };
  return { auth, createClient: vi.fn(() => ({ auth })) };
});

vi.mock("@/lib/supabase/client", () => ({ createClient: h.createClient }));

const { auth } = h;

/** A Supabase error as the SDK returns it. */
const providerError = (code: string, message = "", status = 400) => ({
  name: "AuthApiError",
  message,
  code,
  status,
});

const ok = <T>(data: T) => ({ data, error: null });

const CALLBACK: CallbackInput = {
  code: null,
  tokenHash: null,
  accessToken: null,
  refreshToken: null,
  type: null,
  error: null,
  errorCode: null,
  errorDescription: null,
  next: null,
};

const { authClient, mapError } = await import("@/lib/auth/client");

/** Silence the development-only console warning `mapError` emits. */
let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  for (const fn of Object.values(auth)) fn.mockReset();
  h.createClient.mockClear();
  AUTH_BACKEND.ready = true;
});
afterEach(() => {
  warn.mockRestore();
  vi.unstubAllGlobals();
  AUTH_BACKEND.ready = true;
});

describe("mapError", () => {
  it("prefers Supabase's machine-readable code", () => {
    // The same message is sent for a missing and for a wrong current
    // password, so the message alone cannot tell them apart.
    expect(mapError(providerError("current_password_invalid", "Current password required when setting new password."))).toBe(
      "current_password_incorrect",
    );
    expect(mapError(providerError("current_password_required", "Current password required when setting new password."))).toBe(
      "current_password_required",
    );
  });

  it("maps the password-update failures", () => {
    expect(mapError(providerError("same_password", "New password should be different from the old password."))).toBe("same_password");
    expect(mapError(providerError("reauthentication_needed", "Password update requires reauthentication"))).toBe(
      "reauthentication_required",
    );
    expect(mapError(providerError("reauthentication_not_valid", "Nonce has expired or is invalid"))).toBe(
      "reauthentication_invalid",
    );
    expect(mapError(providerError("weak_password", "Password is too weak"))).toBe("weak_password");
  });

  it("maps the sign-in and link failures", () => {
    expect(mapError(providerError("invalid_credentials", "Invalid login credentials", 400))).toBe("invalid_credentials");
    expect(mapError(providerError("email_not_confirmed", "Email not confirmed", 400))).toBe("email_not_confirmed");
    expect(mapError(providerError("otp_expired", "Email link is invalid or has expired", 403))).toBe("link_expired");
    expect(mapError(providerError("flow_state_expired", "Flow state has expired"))).toBe("code_expired");
    expect(mapError(providerError("flow_state_not_found", "Flow state not found"))).toBe("code_invalid");
    expect(mapError(providerError("flow_state_already_used", "State has already been used"))).toBe("code_invalid");
  });

  it("maps a PKCE code opened in another browser", () => {
    expect(mapError(providerError("bad_code_verifier", "both the code verifier and code challenge should be non-empty"))).toBe(
      "link_other_browser",
    );
    expect(mapError(providerError("pkce_code_verifier_not_found", "PKCE code verifier not found in storage"))).toBe(
      "link_other_browser",
    );
    expect(mapError({ name: "AuthPKCECodeVerifierMissingError", message: "PKCE code verifier not found in storage" })).toBe(
      "link_other_browser",
    );
  });

  it("maps session, network and rate-limit failures", () => {
    expect(mapError({ name: "AuthSessionMissingError", message: "Auth session missing!" })).toBe("session_missing");
    expect(mapError(providerError("session_not_found", "Session not found", 404))).toBe("session_missing");
    expect(mapError({ name: "AuthRetryableFetchError", message: "Failed to fetch" })).toBe("network");
    expect(mapError(providerError("over_request_rate_limit", "Request rate limit reached", 429))).toBe("rate_limited");
    expect(mapError({ message: "Too many requests", status: 429 })).toBe("rate_limited");
    expect(mapError({ message: "email rate limit exceeded" })).toBe("rate_limited");
  });

  it("falls back to the message when a server sends no code", () => {
    // Self-hosted GoTrue and older versions do not always send `code`.
    expect(mapError({ message: "Invalid login credentials" })).toBe("invalid_credentials");
    expect(mapError({ message: "Password update requires reauthentication" })).toBe("reauthentication_required");
    expect(mapError({ message: "New password should be different from the old password." })).toBe("same_password");
    expect(mapError({ message: "Unsupported provider" })).toBe("provider_disabled");
  });

  it("returns unknown rather than guessing", () => {
    expect(mapError(null)).toBe("unknown");
    expect(mapError(undefined)).toBe("unknown");
    expect(mapError({ message: "something we have never seen" })).toBe("unknown");
  });
});

describe("updatePassword", () => {
  it("sends the password and nothing else when there is no current password", () => {
    auth.updateUser.mockResolvedValue(ok({ user: { id: "u1" } }));
    const outcome = authClient.updatePassword({ password: "a-long-enough-password" });
    return outcome.then((result) => {
      expect(result).toEqual({ status: "ok", data: undefined });
      // An empty `current_password` would be read by Supabase as "supplied,
      // and wrong", so the key must be absent — not empty.
      expect(auth.updateUser).toHaveBeenCalledWith({ password: "a-long-enough-password" });
      expect(Object.keys(auth.updateUser.mock.calls[0][0])).toEqual(["password"]);
    });
  });

  it("adds the current password and the one-time code only when they are given", () => {
    auth.updateUser.mockResolvedValue(ok({ user: { id: "u1" } }));
    return authClient
      .updatePassword({
        password: "new-password",
        currentPassword: "old-password",
        nonce: "123456",
      })
      .then(() => {
        expect(auth.updateUser).toHaveBeenCalledWith({
          password: "new-password",
          current_password: "old-password",
          nonce: "123456",
        });
      });
  });

  it("never sends an empty current password or code", () => {
    auth.updateUser.mockResolvedValue(ok({ user: { id: "u1" } }));
    return authClient
      .updatePassword({ password: "new-password", currentPassword: "", nonce: "" })
      .then(() => {
        expect(auth.updateUser).toHaveBeenCalledWith({ password: "new-password" });
      });
  });

  it("maps Supabase's refusals to our codes and our words", async () => {
    auth.updateUser.mockResolvedValue({
      data: { user: null },
      error: providerError("reauthentication_needed", "Password update requires reauthentication"),
    });
    const outcome = await authClient.updatePassword({ password: "new-password" });
    expect(outcome.status).toBe("error");
    if (outcome.status !== "error") return;
    expect(outcome.code).toBe("reauthentication_required");
    // The provider's sentence never reaches the page.
    expect(outcome.message).not.toContain("reauthentication");
    expect(outcome.message).toContain("one-time code");
  });
});

describe("requestReauthentication", () => {
  it("emails a code and reports success", async () => {
    auth.reauthenticate.mockResolvedValue(ok({}));
    await expect(authClient.requestReauthentication()).resolves.toEqual({
      status: "ok",
      data: undefined,
    });
    expect(auth.reauthenticate).toHaveBeenCalledTimes(1);
  });

  it("maps a rate-limited request", async () => {
    auth.reauthenticate.mockResolvedValue({
      data: {},
      error: providerError("over_email_send_rate_limit", "Email rate limit exceeded", 429),
    });
    const outcome = await authClient.requestReauthentication();
    expect(outcome.status === "error" && outcome.code).toBe("rate_limited");
  });
});

describe("signInWithGoogle", () => {
  const settings = (body: unknown, status = 200) =>
    vi.fn(async () => new Response(JSON.stringify(body), { status }));

  it("refuses before contacting anything when the deployment has no configuration", async () => {
    AUTH_BACKEND.ready = false;
    const fetchMock = settings({ external: { google: true } });
    vi.stubGlobal("fetch", fetchMock);
    const outcome = await authClient.signInWithGoogle({});
    expect(outcome.status === "error" && outcome.code).toBe("not_configured");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(auth.signInWithOAuth).not.toHaveBeenCalled();
  });

  it("refuses when the client cannot be built", async () => {
    h.createClient.mockImplementationOnce(() => {
      throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
    });
    const outcome = await authClient.signInWithGoogle({});
    expect(outcome.status === "error" && outcome.code).toBe("not_configured");
  });

  it("says so when the project has Google switched off", async () => {
    // `signInWithOAuth` does not contact Supabase, so a disabled provider
    // would otherwise only fail after the visitor has left the site.
    vi.stubGlobal("fetch", settings({ external: { google: false, email: true } }));
    const outcome = await authClient.signInWithGoogle({});
    expect(outcome.status === "error" && outcome.code).toBe("provider_disabled");
    expect(auth.signInWithOAuth).not.toHaveBeenCalled();
  });

  it("sends the visitor to the callback with no extra scopes", async () => {
    vi.stubGlobal("fetch", settings({ external: { google: true } }));
    auth.signInWithOAuth.mockResolvedValue(ok({ provider: "google", url: "https://example.supabase.co/auth/v1/authorize" }));
    const outcome = await authClient.signInWithGoogle({});
    expect(outcome).toEqual({ status: "ok", data: undefined });
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: "http://localhost:3000/auth/callback" },
    });
    // No Drive, no YouTube: Supabase asks Google for email and profile only.
    expect(auth.signInWithOAuth.mock.calls[0][0].options.scopes).toBeUndefined();
  });

  it("carries an internal destination through the redirect", async () => {
    vi.stubGlobal("fetch", settings({ external: { google: true } }));
    auth.signInWithOAuth.mockResolvedValue(ok({ provider: "google", url: "https://example.supabase.co/auth/v1/authorize" }));
    await authClient.signInWithGoogle({ next: "/dashboard/projects?tab=clips" });
    expect(auth.signInWithOAuth.mock.calls[0][0].options.redirectTo).toBe(
      "http://localhost:3000/auth/callback?next=%2Fdashboard%2Fprojects%3Ftab%3Dclips",
    );
  });

  it("never lets `next` become an open redirect", async () => {
    vi.stubGlobal("fetch", settings({ external: { google: true } }));
    auth.signInWithOAuth.mockResolvedValue(ok({ provider: "google", url: "https://example.supabase.co/auth/v1/authorize" }));
    for (const next of ["https://evil.example", "//evil.example", "/\\evil.example", "/login", null]) {
      await authClient.signInWithGoogle({ next });
      // Supabase echoes the whole query string back, so anything that
      // survived here would be used against the visitor on return.
      expect(auth.signInWithOAuth.mock.calls.at(-1)?.[0].options.redirectTo).toBe(
        "http://localhost:3000/auth/callback",
      );
    }
  });

  it("proceeds when the availability check cannot answer", async () => {
    // Offline, a proxy, an unexpected body: none is a reason to refuse.
    for (const fetchMock of [
      vi.fn(async () => {
        throw new Error("Failed to fetch");
      }),
      settings({}, 500),
      settings({ external: "yes" }),
    ]) {
      vi.stubGlobal("fetch", fetchMock);
      auth.signInWithOAuth.mockResolvedValue(ok({ provider: "google", url: "https://example.supabase.co/auth/v1/authorize" }));
      const outcome = await authClient.signInWithGoogle({});
      expect(outcome.status).toBe("ok");
    }
  });

  it("fails rather than waiting for ever when the SDK has nowhere to send the browser", async () => {
    vi.stubGlobal("fetch", settings({ external: { google: true } }));
    auth.signInWithOAuth.mockResolvedValue(ok({ provider: "google", url: null }));
    const outcome = await authClient.signInWithGoogle({});
    expect(outcome.status === "error" && outcome.code).toBe("oauth_failed");
  });
});

describe("completeCallback", () => {
  it("reports a provider error in the URL without contacting Supabase", async () => {
    const outcome = await authClient.completeCallback({
      ...CALLBACK,
      error: "access_denied",
      errorDescription: "User cancelled the flow",
    });
    expect(outcome.status === "error" && outcome.code).toBe("oauth_cancelled");
    expect(auth.exchangeCodeForSession).not.toHaveBeenCalled();
    expect(auth.verifyOtp).not.toHaveBeenCalled();
    expect(auth.setSession).not.toHaveBeenCalled();
  });

  it("accepts an implicit-flow session from the fragment", async () => {
    auth.setSession.mockResolvedValue(
      ok({ session: { user: { app_metadata: { provider: "email" } } }, user: {} }),
    );
    const outcome = await authClient.completeCallback({
      ...CALLBACK,
      accessToken: "at",
      refreshToken: "rt",
      type: "signup",
    });
    expect(outcome).toEqual({
      status: "ok",
      data: { intent: "signup", next: "/dashboard", provider: "email" },
    });
    expect(auth.setSession).toHaveBeenCalledWith({ access_token: "at", refresh_token: "rt" });
  });

  it("verifies a cross-device email link by its token hash", async () => {
    auth.verifyOtp.mockResolvedValue(ok({ user: { app_metadata: { provider: "email" } } }));
    const outcome = await authClient.completeCallback({
      ...CALLBACK,
      tokenHash: "th",
      type: "recovery",
      next: "/reset-password",
    });
    expect(outcome).toEqual({
      status: "ok",
      data: { intent: "recovery", next: "/reset-password", provider: "email" },
    });
    expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: "th", type: "recovery" });
    // A token hash carries no PKCE verifier, so nothing is exchanged.
    expect(auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it("treats a code the browser client has already redeemed as success", async () => {
    // The SDK redeems `?code=` while it initialises and then strips it from
    // the address bar. Exchanging again would fail on a consumed verifier.
    auth.getSession.mockResolvedValue(
      ok({ session: { user: { app_metadata: { provider: "google" } } } }),
    );
    const outcome = await authClient.completeCallback({ ...CALLBACK, code: "abc" });
    expect(outcome).toEqual({
      status: "ok",
      data: { intent: "signin", next: "/dashboard", provider: "google" },
    });
    expect(auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it("exchanges a code when no session exists yet", async () => {
    auth.getSession.mockResolvedValue(ok({ session: null }));
    auth.exchangeCodeForSession.mockResolvedValue(
      ok({ session: { user: { app_metadata: { provider: "google" } } }, user: {} }),
    );
    const outcome = await authClient.completeCallback({
      ...CALLBACK,
      code: "abc",
      next: "/dashboard/billing",
    });
    expect(outcome).toEqual({
      status: "ok",
      data: { intent: "signin", next: "/dashboard/billing", provider: "google" },
    });
    expect(auth.exchangeCodeForSession).toHaveBeenCalledWith("abc");
  });

  it("maps a failed exchange", async () => {
    auth.getSession.mockResolvedValue(ok({ session: null }));
    auth.exchangeCodeForSession.mockResolvedValue({
      data: { session: null, user: null },
      error: providerError("flow_state_expired", "Flow state has expired"),
    });
    const outcome = await authClient.completeCallback({ ...CALLBACK, code: "abc" });
    expect(outcome.status === "error" && outcome.code).toBe("code_expired");
  });

  it("reports a page opened with nothing to verify", async () => {
    const outcome = await authClient.completeCallback(CALLBACK);
    expect(outcome.status === "error" && outcome.code).toBe("missing_code");
  });

  it("reports a provider it cannot read as null rather than guessing", async () => {
    auth.getSession.mockResolvedValue(ok({ session: { user: {} } }));
    const outcome = await authClient.completeCallback({ ...CALLBACK, code: "abc" });
    expect(outcome.status === "ok" && outcome.data.provider).toBeNull();
  });
});

describe("no enumeration", () => {
  it("answers the same for a password reset whether or not the address exists", async () => {
    auth.resetPasswordForEmail.mockResolvedValueOnce(ok({}));
    auth.resetPasswordForEmail.mockResolvedValueOnce({
      data: {},
      error: providerError("user_not_found", "User not found", 404),
    });
    const known = await authClient.requestPasswordReset({ email: "ada@example.test" });
    const unknown = await authClient.requestPasswordReset({ email: "nobody@example.test" });
    expect(known).toEqual({ status: "ok", data: undefined });
    expect(unknown).toEqual(known);
  });

  it("answers the same for resending a verification", async () => {
    auth.resend.mockResolvedValueOnce(ok({}));
    auth.resend.mockResolvedValueOnce({
      data: {},
      error: providerError("user_not_found", "User not found", 404),
    });
    const known = await authClient.resendVerification({ email: "ada@example.test" });
    const unknown = await authClient.resendVerification({ email: "nobody@example.test" });
    expect(unknown).toEqual(known);
  });

  it("still reports rate limiting, which says nothing about the address", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({
      data: {},
      error: providerError("over_email_send_rate_limit", "Email rate limit exceeded", 429),
    });
    const outcome = await authClient.requestPasswordReset({ email: "ada@example.test" });
    expect(outcome.status === "error" && outcome.code).toBe("rate_limited");
  });
});
