// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { AuthMethods } from "@/lib/auth/methods";
import type { Account, Query } from "@/lib/dashboard/types";

/**
 * The security page's password panel, in both of its forms.
 *
 * Which form appears is decided on the server from Supabase's own data, and
 * the two differ in what they send. These tests hold the panel to that:
 * a Set password request carries no current password, a Change password
 * request carries one, and neither claims to have done anything it has not.
 */

const h = vi.hoisted(() => ({
  updatePassword: vi.fn(),
  requestReauthentication: vi.fn(),
  recordPasswordCreated: vi.fn(),
  deleteAccount: vi.fn(),
  refresh: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: h.refresh, replace: h.replace, push: vi.fn() }),
}));

vi.mock("@/lib/auth/client", () => ({
  authClient: {
    updatePassword: h.updatePassword,
    requestReauthentication: h.requestReauthentication,
  },
}));

vi.mock("@/lib/dashboard/actions", () => ({
  dashboardActions: {
    recordPasswordCreated: h.recordPasswordCreated,
    deleteAccount: h.deleteAccount,
  },
}));

const { SecurityPanels } = await import(
  "@/components/dashboard/settings/SecurityPanels"
);

const ACCOUNT: Account = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  fullName: "Ada Lovelace",
  email: "ada@example.test",
  avatarUrl: null,
  createdAt: "2026-01-02T03:04:05.000Z",
  emailConfirmedAt: "2026-01-02T03:05:05.000Z",
};

const GOOGLE_ONLY: AuthMethods = {
  hasPassword: false,
  hasGoogle: true,
  methods: ["google"],
  lastProvider: "google",
  passwordEvidence: "none",
  passwordStateAmbiguous: true,
};

const WITH_PASSWORD: AuthMethods = {
  hasPassword: true,
  hasGoogle: false,
  methods: ["email"],
  lastProvider: "email",
  passwordEvidence: "email-identity",
  passwordStateAmbiguous: false,
};

const ready = <T,>(data: T): Query<T> => ({ state: "ready", data });

const show = (methods: Query<AuthMethods>) =>
  render(
    <SecurityPanels account={ready(ACCOUNT)} authMethods={methods} />,
  );

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const NEW_PASSWORD = "a-long-enough-password";

const error = (code: string, message: string) => ({
  status: "error" as const,
  code,
  message,
});
const ok = { status: "ok" as const, data: undefined };

beforeEach(() => {
  for (const fn of Object.values(h)) fn.mockReset();
  h.updatePassword.mockResolvedValue(ok);
  h.requestReauthentication.mockResolvedValue(ok);
  h.recordPasswordCreated.mockResolvedValue({ status: "ok", data: undefined });
});
afterEach(cleanup);

describe("Set password — an account with no password on record", () => {
  it("offers to create one and does not ask for a password that does not exist", () => {
    show(ready(GOOGLE_ONLY));
    expect(screen.getByRole("heading", { name: "Set password" })).toBeTruthy();
    expect(screen.queryByLabelText("Current password")).toBeNull();
    expect(screen.getByLabelText("Password")).toBeTruthy();
    expect(screen.getByLabelText("Confirm password")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Set password" })).toBeTruthy();
  });

  it("says the account uses Google to sign in", () => {
    show(ready(GOOGLE_ONLY));
    expect(
      screen.getByText(
        "You use Google to sign in. Set a password to also log in with your email. Already have one? Use the reset link below.",
      ),
    ).toBeTruthy();
  });

  it("sends the password and nothing else, then records it", async () => {
    show(ready(GOOGLE_ONLY));
    type("Password", NEW_PASSWORD);
    type("Confirm password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Set password" }));

    await waitFor(() => expect(h.updatePassword).toHaveBeenCalledTimes(1));
    // An empty `current_password` would be read by Supabase as "supplied,
    // and wrong", so the key must be absent rather than empty.
    expect(h.updatePassword).toHaveBeenCalledWith({ password: NEW_PASSWORD });
    await waitFor(() =>
      expect(h.recordPasswordCreated).toHaveBeenCalledTimes(1),
    );
    // The server is re-read so the page keeps showing the right form.
    expect(h.refresh).toHaveBeenCalled();
    await screen.findByText(/Your password has been created/);
    // And the panel itself moves on without waiting for that refresh.
    expect(screen.getByRole("heading", { name: "Change password" })).toBeTruthy();
    expect(screen.getByLabelText("Current password")).toBeTruthy();
  });

  it("validates before sending anything", async () => {
    show(ready(GOOGLE_ONLY));
    fireEvent.click(screen.getByRole("button", { name: "Set password" }));
    await screen.findByText("Enter a password.");
    expect(screen.getByText("Re-enter your password.")).toBeTruthy();
    expect(h.updatePassword).not.toHaveBeenCalled();

    type("Password", "short");
    type("Confirm password", "different");
    await screen.findByText("Use at least 8 characters.");
    expect(screen.getByText("The two passwords don't match.")).toBeTruthy();
    expect(h.updatePassword).not.toHaveBeenCalled();
  });

  it("says the password exists even when it could not be recorded", async () => {
    // Reporting this as a failed password would send the customer round the
    // same form again — and the second attempt would be refused for a
    // current password this form never asked for.
    h.recordPasswordCreated.mockResolvedValue({
      status: "error",
      message: "not recorded",
      code: "not_recorded",
    });
    show(ready(GOOGLE_ONLY));
    type("Password", NEW_PASSWORD);
    type("Confirm password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Set password" }));

    await screen.findByText(/couldn't record it on your account yet/);
    expect(screen.getByRole("button", { name: "Record it now" })).toBeTruthy();
    // The form is paused until it is recorded.
    expect(
      screen.getByRole("button", { name: "Set password" }).hasAttribute("disabled"),
    ).toBe(true);
    expect(h.updatePassword).toHaveBeenCalledTimes(1);

    h.recordPasswordCreated.mockResolvedValue({ status: "ok", data: undefined });
    fireEvent.click(screen.getByRole("button", { name: "Record it now" }));
    await screen.findByText(/Your password has been created/);
    expect(h.recordPasswordCreated).toHaveBeenCalledTimes(2);
    expect(h.updatePassword).toHaveBeenCalledTimes(1);
  });

  it("points at a reset link when Supabase says a password already exists", async () => {
    // The one case Set password cannot satisfy: a password created outside
    // Zybble, which leaves no record here but does exist at Supabase.
    h.updatePassword.mockResolvedValue(
      error(
        "current_password_required",
        "This account already has a password.",
      ),
    );
    show(ready(GOOGLE_ONLY));
    type("Password", NEW_PASSWORD);
    type("Confirm password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Set password" }));

    await screen.findByText(/already has a password that Zybble has no record of/);
    expect(screen.getByRole("link", { name: "Send a reset link" })).toBeTruthy();
    // Nothing was created, so nothing is recorded.
    expect(h.recordPasswordCreated).not.toHaveBeenCalled();
  });
});

describe("Change password — an account that has one", () => {
  it("asks for the current password and sends it", async () => {
    show(ready(WITH_PASSWORD));
    expect(screen.getByRole("heading", { name: "Change password" })).toBeTruthy();
    type("Current password", "the-old-one");
    type("New password", NEW_PASSWORD);
    type("Confirm new password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    await waitFor(() => expect(h.updatePassword).toHaveBeenCalledTimes(1));
    expect(h.updatePassword).toHaveBeenCalledWith({
      password: NEW_PASSWORD,
      currentPassword: "the-old-one",
    });
    // Nothing is recorded: the account already had a password.
    expect(h.recordPasswordCreated).not.toHaveBeenCalled();
    await screen.findByText("Your password has been changed.");
  });

  it("will not send a new password without the current one", async () => {
    show(ready(WITH_PASSWORD));
    type("New password", NEW_PASSWORD);
    type("Confirm new password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await screen.findByText("Enter your current password.");
    expect(h.updatePassword).not.toHaveBeenCalled();
  });

  it("will not send a new password that is the current one", async () => {
    show(ready(WITH_PASSWORD));
    type("Current password", NEW_PASSWORD);
    type("New password", NEW_PASSWORD);
    type("Confirm new password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await screen.findByText("Choose a password you haven't used on this account.");
    expect(h.updatePassword).not.toHaveBeenCalled();
  });

  it("puts a wrong current password on the field it is about", async () => {
    h.updatePassword.mockResolvedValue(
      error("current_password_incorrect", "That isn't your current password."),
    );
    show(ready(WITH_PASSWORD));
    type("Current password", "not-it");
    type("New password", NEW_PASSWORD);
    type("Confirm new password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    await screen.findByText("That isn't your current password.");
    expect(screen.getByLabelText("Current password").getAttribute("aria-invalid")).toBe(
      "true",
    );
    // The new password is kept; only the wrong one has to be retyped.
    expect((screen.getByLabelText("New password") as HTMLInputElement).value).toBe(
      NEW_PASSWORD,
    );
  });

  it("puts a reused password on the new password field", async () => {
    h.updatePassword.mockResolvedValue(
      error("same_password", "That's the password this account already has."),
    );
    show(ready(WITH_PASSWORD));
    type("Current password", "the-old-one");
    type("New password", NEW_PASSWORD);
    type("Confirm new password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    await screen.findByText("That's the password this account already has.");
    expect(screen.getByLabelText("New password").getAttribute("aria-invalid")).toBe(
      "true",
    );
  });

  it("emails a one-time code when the session is too old, and sends it back", async () => {
    h.updatePassword.mockResolvedValueOnce(
      error(
        "reauthentication_required",
        "For security, this change needs the one-time code we email you.",
      ),
    );
    show(ready(WITH_PASSWORD));
    type("Current password", "the-old-one");
    type("New password", NEW_PASSWORD);
    type("Confirm new password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    // The code is requested automatically — the customer is not asked to
    // find a setting that would explain what just happened.
    await waitFor(() =>
      expect(h.requestReauthentication).toHaveBeenCalledTimes(1),
    );
    await screen.findByText(/We emailed a one-time code to ada@example.test/);
    const code = screen.getByLabelText("Verification code");
    expect(code.getAttribute("autocomplete")).toBe("one-time-code");

    // Saving again without the code says so rather than sending nothing.
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await screen.findByText("Enter the code we emailed you.");
    expect(h.updatePassword).toHaveBeenCalledTimes(1);

    h.updatePassword.mockResolvedValueOnce(ok);
    type("Verification code", "123456");
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await waitFor(() => expect(h.updatePassword).toHaveBeenCalledTimes(2));
    expect(h.updatePassword).toHaveBeenLastCalledWith({
      password: NEW_PASSWORD,
      currentPassword: "the-old-one",
      nonce: "123456",
    });
    await screen.findByText("Your password has been changed.");
    // The code field is gone once the change is through.
    expect(screen.queryByLabelText("Verification code")).toBeNull();
  });

  it("can send a fresh code when the first one does not arrive", async () => {
    h.updatePassword.mockResolvedValue(
      error("reauthentication_required", "For security, this change needs a code."),
    );
    show(ready(WITH_PASSWORD));
    type("Current password", "the-old-one");
    type("New password", NEW_PASSWORD);
    type("Confirm new password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await screen.findByLabelText("Verification code");

    fireEvent.click(screen.getByRole("button", { name: "Send a new code" }));
    await waitFor(() =>
      expect(h.requestReauthentication).toHaveBeenCalledTimes(2),
    );
  });

  it("reports a code that is wrong without clearing the form", async () => {
    h.updatePassword
      .mockResolvedValueOnce(
        error("reauthentication_required", "For security, this change needs a code."),
      )
      .mockResolvedValue(
        error("reauthentication_invalid", "That code isn't right or has expired."),
      );
    show(ready(WITH_PASSWORD));
    type("Current password", "the-old-one");
    type("New password", NEW_PASSWORD);
    type("Confirm new password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await screen.findByLabelText("Verification code");
    type("Verification code", "000000");
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));

    await screen.findByText("That code isn't right or has expired.");
    expect((screen.getByLabelText("New password") as HTMLInputElement).value).toBe(
      NEW_PASSWORD,
    );
  });

  it("follows the server when it reports a different mode after a refresh", async () => {
    // A password created in another tab: the next server read says the
    // account has one, and the panel must not keep offering to create it.
    const { rerender } = show(ready(GOOGLE_ONLY));
    expect(screen.getByRole("heading", { name: "Set password" })).toBeTruthy();
    rerender(
      <SecurityPanels account={ready(ACCOUNT)} authMethods={ready(WITH_PASSWORD)} />,
    );
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Change password" })).toBeTruthy(),
    );
  });

  it("does not let a stale server read undo a change the panel has made", async () => {
    const { rerender } = show(ready(GOOGLE_ONLY));
    type("Password", NEW_PASSWORD);
    type("Confirm password", NEW_PASSWORD);
    fireEvent.click(screen.getByRole("button", { name: "Set password" }));
    await screen.findByRole("heading", { name: "Change password" });

    // The refresh this triggered has not reached the browser yet, so the
    // props still say "no password".
    rerender(
      <SecurityPanels account={ready(ACCOUNT)} authMethods={ready(GOOGLE_ONLY)} />,
    );
    expect(screen.getByRole("heading", { name: "Change password" })).toBeTruthy();
  });
});

describe("when the account's methods could not be read", () => {
  it("pauses rather than guessing a form", () => {
    // Guessing "set" could change a password without the old one; guessing
    // "update" would ask a Google-only customer for a password they have
    // never had.
    for (const state of [
      { state: "unavailable", reason: "no session" },
      { state: "error", message: "boom" },
      { state: "loading" },
    ] as Query<AuthMethods>[]) {
      cleanup();
      show(state);
      expect(screen.getByText(/couldn't check which sign-in methods/)).toBeTruthy();
      expect(screen.queryByLabelText("Password")).toBeNull();
      expect(screen.queryByLabelText("Current password")).toBeNull();
      expect(screen.queryByRole("button", { name: "Set password" })).toBeNull();
    }
  });
});

describe("Sign out", () => {
  it("posts to the route that clears the session", () => {
    // A link to /login would show the sign-in form to someone who is still
    // signed in: the session lives in cookies only a server response clears.
    const { container } = show(ready(WITH_PASSWORD));
    const form = container.querySelector(
      "form[action='/api/auth/signout']",
    ) as HTMLFormElement | null;
    expect(form).toBeTruthy();
    expect(form?.getAttribute("method")).toBe("post");
    const submit = form?.querySelector("button[type='submit']");
    expect(submit?.textContent).toBe("Sign out");
    // Not a link.
    expect(
      container.querySelector("a[href='/login']"),
    ).toBeNull();
  });
});
