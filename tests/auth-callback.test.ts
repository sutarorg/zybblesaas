import { describe, expect, it } from "vitest";
import {
  callbackIntent,
  classifyCallbackError,
  resolveCallbackNext,
} from "@/lib/auth/callback";

/**
 * The pure decisions `/auth/callback` makes.
 *
 * Two of them take attacker-controlled input — the `next` parameter and the
 * error fields Supabase appends to the URL — so the cases that matter are
 * the ones that try to leave the site or to make the page say something it
 * should not.
 */

describe("resolveCallbackNext", () => {
  it("sends a verified link to the dashboard when nothing was asked for", () => {
    expect(resolveCallbackNext(null, "signup")).toBe("/dashboard");
    expect(resolveCallbackNext(null, null)).toBe("/dashboard");
    expect(resolveCallbackNext("", "email")).toBe("/dashboard");
  });

  it("sends a recovery link to the password form when nothing was asked for", () => {
    expect(resolveCallbackNext(null, "recovery")).toBe("/reset-password");
  });

  it("keeps an internal path the visitor asked for", () => {
    expect(resolveCallbackNext("/dashboard/projects?tab=clips", "signup")).toBe(
      "/dashboard/projects?tab=clips",
    );
    // Including on a recovery link: the reset form was the destination.
    expect(resolveCallbackNext("/reset-password", "recovery")).toBe(
      "/reset-password",
    );
  });

  it("refuses anything that is not a path inside this application", () => {
    for (const raw of [
      "https://evil.example/steal",
      "//evil.example/steal",
      "/\\evil.example/steal",
      "javascript:alert(1)",
      "dashboard",
      " /dashboard",
    ]) {
      expect(resolveCallbackNext(raw, "signup"), raw).toBe("/dashboard");
      expect(resolveCallbackNext(raw, "recovery"), raw).toBe("/reset-password");
    }
  });

  it("will not bounce a signed-in visitor back to sign in or sign up", () => {
    expect(resolveCallbackNext("/login", "signup")).toBe("/dashboard");
    expect(resolveCallbackNext("/signup?next=/dashboard", "signup")).toBe(
      "/dashboard",
    );
    // A path that merely starts with the same letters is a different page.
    expect(resolveCallbackNext("/login-help", "signup")).toBe("/login-help");
  });
});

describe("callbackIntent", () => {
  it("maps Supabase's link types to what the page should say", () => {
    expect(callbackIntent("recovery")).toBe("recovery");
    expect(callbackIntent("email_change")).toBe("email_change");
    expect(callbackIntent("signup")).toBe("signup");
    expect(callbackIntent("invite")).toBe("signup");
    expect(callbackIntent("email")).toBe("signin");
  });

  it("treats an unknown or missing type as an ordinary sign-in", () => {
    // Google sign-in arrives with no type at all.
    expect(callbackIntent(null)).toBe("signin");
    expect(callbackIntent("")).toBe("signin");
    expect(callbackIntent("something-new")).toBe("signin");
  });
});

describe("classifyCallbackError", () => {
  it("finds no error in a clean URL", () => {
    expect(
      classifyCallbackError({
        error: null,
        errorCode: null,
        errorDescription: null,
      }),
    ).toBeNull();
    expect(
      classifyCallbackError({ error: "", errorCode: "", errorDescription: "" }),
    ).toBeNull();
  });

  it("calls a closed Google consent screen a cancellation", () => {
    // Google sends `access_denied` with no error_code.
    expect(
      classifyCallbackError({
        error: "access_denied",
        errorCode: null,
        errorDescription: "User cancelled the flow",
      }),
    ).toBe("oauth_cancelled");
  });

  it("does not call Supabase's own refusals a cancellation", () => {
    // Supabase reuses `access_denied` for sign-ups being disabled, a banned
    // account or an address that belongs to someone else, and always adds an
    // error_code. Telling those "you cancelled" would be a lie.
    expect(
      classifyCallbackError({
        error: "access_denied",
        errorCode: "user_banned",
        errorDescription: "User is banned",
      }),
    ).toBe("oauth_failed");
    expect(
      classifyCallbackError({
        error: "access_denied",
        errorCode: "email_exists",
        errorDescription: "Email already registered",
      }),
    ).toBe("oauth_failed");
  });

  it("separates an expired, foreign and unusable authorisation code", () => {
    const flow = (code: string) =>
      classifyCallbackError({
        error: "invalid_request",
        errorCode: code,
        errorDescription: "Flow state has expired",
      });
    // The state that ties Google's answer back to the attempt begun here.
    expect(flow("bad_oauth_state")).toBe("code_invalid");
    expect(flow("oauth_client_state_expired")).toBe("code_expired");
    expect(flow("flow_state_expired")).toBe("code_expired");
    expect(flow("flow_state_not_found")).toBe("code_invalid");
    expect(flow("flow_state_already_used")).toBe("code_invalid");
    // The verifier lives in the browser that started the flow.
    expect(flow("bad_code_verifier")).toBe("link_other_browser");
    expect(flow("pkce_code_verifier_not_found")).toBe("link_other_browser");
  });

  it("reads the OAuth error names Google and Supabase send", () => {
    for (const error of [
      "server_error",
      "temporarily_unavailable",
      "invalid_request",
      "unauthorized_client",
      "invalid_grant",
    ]) {
      expect(
        classifyCallbackError({
          error,
          errorCode: null,
          errorDescription: null,
        }),
        error,
      ).toBe("oauth_failed");
    }
  });

  it("keeps the existing wording for a dead email link", () => {
    // Supabase answers a dead link with 403 `otp_expired`, which its
    // redirect turns into `error=access_denied` — the same `error` Google
    // sends for a closed consent screen. The code is what tells them apart.
    expect(
      classifyCallbackError({
        error: "access_denied",
        errorCode: "otp_expired",
        errorDescription: "Email link is invalid or has expired",
      }),
    ).toBe("link_expired");
    expect(
      classifyCallbackError({
        error: "access_denied",
        errorCode: "otp_expired",
        errorDescription: "Token has expired or is invalid",
      }),
    ).toBe("link_expired");
    // A 400 from the same endpoint, for a link that never carried a token.
    expect(
      classifyCallbackError({
        error: "invalid_request",
        errorCode: "validation_failed",
        errorDescription: "Verify requires a token or a token hash",
      }),
    ).toBe("link_invalid");
    // The same `invalid_request` without link wording is an OAuth refusal.
    expect(
      classifyCallbackError({
        error: "invalid_request",
        errorCode: "validation_failed",
        errorDescription: "Invited email does not match emails from external provider",
      }),
    ).toBe("oauth_failed");
    // A link that has already been redeemed is indistinguishable from an
    // expired one as far as Supabase is concerned: both answer `otp_expired`.
    // The older wording is still recognised when something else sends it.
    expect(
      classifyCallbackError({
        error: "expired_token",
        errorCode: null,
        errorDescription: "Token has already been used",
      }),
    ).toBe("link_already_used");
    expect(
      classifyCallbackError({
        error: "link_error",
        errorCode: null,
        errorDescription: "Token is invalid",
      }),
    ).toBe("link_invalid");
  });

  it("is case-insensitive and falls back to unknown", () => {
    expect(
      classifyCallbackError({
        error: "ACCESS_DENIED",
        errorCode: null,
        errorDescription: null,
      }),
    ).toBe("oauth_cancelled");
    expect(
      classifyCallbackError({
        error: "something_else",
        errorCode: null,
        errorDescription: "The moon is in the wrong phase",
      }),
    ).toBe("unknown");
  });

  it("never returns the provider's own words", () => {
    // The function returns a code, so there is nothing to leak — but the
    // classification must not depend on a description that names an address.
    const code = classifyCallbackError({
      error: "access_denied",
      errorCode: "email_exists",
      errorDescription: "User with email victim@example.test already exists",
    });
    expect(code).toBe("oauth_failed");
    expect(String(code)).not.toContain("victim");
  });
});
