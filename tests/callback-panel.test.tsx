// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { AUTH_BACKEND, type CallbackInput } from "@/lib/auth/types";

/**
 * `/auth/callback` — the page every email link and every Google sign-in
 * lands on.
 *
 * The auth client is replaced, so what is tested is what the page does with
 * an outcome: which words it chooses, where it sends the visitor, and the
 * one rule that differs between the two flows — Google sign-in continues on
 * its own, because the visitor has already been through a consent screen
 * and has nothing left to confirm.
 */

const h = vi.hoisted(() => ({
  completeCallback: vi.fn(),
  signedInUser: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  query: "",
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(h.query),
  useRouter: () => ({ replace: h.replace, refresh: h.refresh, push: vi.fn() }),
}));

vi.mock("@/lib/auth/client", () => ({
  authClient: {
    completeCallback: h.completeCallback,
    signedInUser: h.signedInUser,
  },
}));

const { CallbackPanel } = await import("@/components/auth/CallbackPanel");

const ok = (data: Partial<CallbackInput> & { intent: string; next: string; provider: string | null }) => ({
  status: "ok" as const,
  data,
});

beforeEach(() => {
  for (const fn of [h.completeCallback, h.signedInUser, h.replace, h.refresh]) {
    fn.mockReset();
  }
  h.query = "";
  h.signedInUser.mockResolvedValue(null);
  // The real `authRequest` refuses to send anything when the deployment has
  // no configuration; these tests are about a configured one.
  AUTH_BACKEND.ready = true;
  window.history.replaceState(null, "", "/auth/callback");
});
afterEach(cleanup);

describe("Google sign-in", () => {
  it("continues to the dashboard without asking for another click", async () => {
    h.query = "code=abc";
    h.completeCallback.mockResolvedValue(
      ok({ intent: "signin", next: "/dashboard", provider: "google" }),
    );
    render(<CallbackPanel />);

    await waitFor(() => expect(h.replace).toHaveBeenCalledWith("/dashboard"));
    expect(h.replace).toHaveBeenCalledTimes(1);
    // The visitor has already been through Google's consent screen; the
    // success view is still there as a way through if the navigation is slow.
    expect(screen.getByRole("heading", { name: "You're signed in" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /continue/i }).getAttribute("href")).toBe(
      "/dashboard",
    );
  });

  it("continues to the page the visitor was heading for", async () => {
    h.query = "code=abc&next=%2Fdashboard%2Fbilling";
    h.completeCallback.mockResolvedValue(
      ok({ intent: "signin", next: "/dashboard/billing", provider: "google" }),
    );
    render(<CallbackPanel />);
    await waitFor(() =>
      expect(h.replace).toHaveBeenCalledWith("/dashboard/billing"),
    );
  });

  it("takes the single-use code out of the address bar", async () => {
    h.query = "code=abc";
    h.completeCallback.mockResolvedValue(
      ok({ intent: "signin", next: "/dashboard", provider: "google" }),
    );
    render(<CallbackPanel />);
    await waitFor(() => expect(h.replace).toHaveBeenCalled());
    // A reload must not try to redeem the code a second time, and the code
    // must not stay in the browser's history or in a screenshot.
    expect(window.location.search).not.toContain("code=");
  });

  it("says the sign-in was cancelled when Google sends the visitor back", async () => {
    h.query = "error=access_denied&error_description=User+cancelled+the+flow";
    render(<CallbackPanel />);
    expect(
      screen.getByRole("heading", { name: "Sign-in was cancelled" }),
    ).toBeTruthy();
    // Nothing is redeemed, and the provider's own sentence is not shown.
    expect(h.completeCallback).not.toHaveBeenCalled();
    expect(screen.queryByText(/User cancelled the flow/)).toBeNull();
    expect(h.replace).not.toHaveBeenCalled();
  });

  it("does not call a Supabase refusal a cancellation", async () => {
    h.query = "error=access_denied&error_code=user_banned";
    render(<CallbackPanel />);
    expect(
      screen.getByRole("heading", { name: "That sign-in couldn't be completed" }),
    ).toBeTruthy();
    // The wording names neither Google nor a link, because the same refusal
    // arrives on either route.
    expect(screen.queryByText(/Google/)).toBeNull();
  });

  it("reports an expired authorisation code as a sign-in to start again", async () => {
    h.query = "code=abc";
    h.completeCallback.mockResolvedValue({
      status: "error",
      code: "code_expired",
      message: "That sign-in took too long and expired.",
    });
    render(<CallbackPanel />);
    expect(
      await screen.findByRole("heading", { name: "That sign-in took too long" }),
    ).toBeTruthy();
    expect(h.replace).not.toHaveBeenCalled();
  });

  it("says Google is not enabled when the project has it switched off", async () => {
    h.query = "code=abc";
    h.completeCallback.mockResolvedValue({
      status: "error",
      code: "provider_disabled",
      message: "Google sign-in isn't enabled for this Zybble deployment.",
    });
    render(<CallbackPanel />);
    expect(
      await screen.findByRole("heading", { name: "Google sign-in isn't enabled" }),
    ).toBeTruthy();
  });
});

describe("email links", () => {
  it("waits for a click after verifying an address", async () => {
    h.query = "token_hash=th&type=signup";
    h.completeCallback.mockResolvedValue(
      ok({ intent: "signup", next: "/dashboard", provider: "email" }),
    );
    render(<CallbackPanel />);
    expect(
      await screen.findByRole("heading", { name: "Your email is verified" }),
    ).toBeTruthy();
    // No consent screen has been shown, so the visitor chooses to continue.
    expect(h.replace).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: /continue/i }).getAttribute("href")).toBe(
      "/dashboard",
    );
  });

  it("sends a recovery link to the password form", async () => {
    h.query = "token_hash=th&type=recovery";
    h.completeCallback.mockResolvedValue(
      ok({ intent: "recovery", next: "/reset-password", provider: "email" }),
    );
    render(<CallbackPanel />);
    expect(await screen.findByRole("heading", { name: "Link verified" })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Set a new password" }).getAttribute("href"),
    ).toBe("/reset-password");
    expect(h.replace).not.toHaveBeenCalled();
  });

  it("offers to resend a verification for a dead sign-up link", async () => {
    // Supabase answers a dead link with 403 `otp_expired`, which its
    // redirect turns into `error=access_denied` — the value Google sends
    // for a closed consent screen.
    h.query = "error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired";
    render(<CallbackPanel />);
    expect(
      screen.getByRole("heading", { name: "This link has expired" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Resend verification" }).getAttribute("href"),
    ).toBe("/verify-email");
    expect(h.completeCallback).not.toHaveBeenCalled();
  });

  it("offers a new reset link for a dead recovery link", async () => {
    h.query = "error=access_denied&error_code=otp_expired&type=recovery";
    render(<CallbackPanel />);
    expect(
      screen.getByRole("link", { name: "Request a new link" }).getAttribute("href"),
    ).toBe("/forgot-password");
  });
});

describe("opened directly", () => {
  it("tells someone who is already signed in that they are", async () => {
    h.signedInUser.mockResolvedValue({
      id: "u1",
      email: "ada@example.test",
      provider: "google",
    });
    render(<CallbackPanel />);
    expect(
      await screen.findByRole("heading", { name: "You're already signed in" }),
    ).toBeTruthy();
    expect(h.completeCallback).not.toHaveBeenCalled();
  });

  it("says the page needs a link when nobody is signed in", async () => {
    render(<CallbackPanel />);
    expect(
      await screen.findByRole("heading", { name: "This page needs an email link" }),
    ).toBeTruthy();
  });

  it("does not continue on its own for a visitor who was already signed in", async () => {
    // The session here is not new: nothing has just happened that the
    // visitor would expect to be carried past.
    h.signedInUser.mockResolvedValue({
      id: "u1",
      email: "ada@example.test",
      provider: "google",
    });
    render(<CallbackPanel />);
    await screen.findByRole("heading", { name: "You're already signed in" });
    expect(h.replace).not.toHaveBeenCalled();
  });
});
