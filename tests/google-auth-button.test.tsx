// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

/**
 * "Continue with Google".
 *
 * The button starts a navigation rather than a request, so what can go
 * wrong is narrow and specific: the flow must not start twice, it must not
 * start at all when the sign-up form says the Terms have not been accepted,
 * and a refusal must be explained in our own words rather than left as a
 * button that does nothing.
 */

const h = vi.hoisted(() => ({
  signInWithGoogle: vi.fn(),
}));

vi.mock("@/lib/auth/client", () => ({
  authClient: { signInWithGoogle: h.signInWithGoogle },
}));

const { GoogleAuthButton } = await import("@/components/auth/GoogleAuthButton");

const ok = { status: "ok" as const, data: undefined };

beforeEach(() => {
  h.signInWithGoogle.mockReset();
  h.signInWithGoogle.mockResolvedValue(ok);
});
afterEach(cleanup);

const button = () =>
  screen.getByRole("button", { name: /continue with google/i });

describe("GoogleAuthButton", () => {
  it("is a real button named by its label", () => {
    render(<GoogleAuthButton />);
    const el = button();
    expect(el.tagName).toBe("BUTTON");
    expect(el.getAttribute("type")).toBe("button");
    expect(el.hasAttribute("disabled")).toBe(false);
    expect(el.getAttribute("aria-busy")).toBeNull();
  });

  it("starts the flow with the destination it was given", async () => {
    render(<GoogleAuthButton next="/dashboard/billing" />);
    fireEvent.click(button());
    await waitFor(() => expect(h.signInWithGoogle).toHaveBeenCalledTimes(1));
    expect(h.signInWithGoogle).toHaveBeenCalledWith({ next: "/dashboard/billing" });
  });

  it("says where the browser is going while it leaves", async () => {
    // The SDK navigates as soon as it resolves, so the "starting" state is
    // what the visitor sees between the click and the page unloading.
    let release: (value: typeof ok) => void = () => {};
    h.signInWithGoogle.mockReturnValue(
      new Promise<typeof ok>((resolve) => {
        release = resolve;
      }),
    );
    render(<GoogleAuthButton />);
    fireEvent.click(button());
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /redirecting to google/i })).toBeTruthy(),
    );
    const el = screen.getByRole("button", { name: /redirecting to google/i });
    expect(el.hasAttribute("disabled")).toBe(true);
    expect(el.getAttribute("aria-busy")).toBe("true");
    release(ok);
  });

  it("ignores a second press while the first is in flight", async () => {
    let release: (value: typeof ok) => void = () => {};
    h.signInWithGoogle.mockReturnValue(
      new Promise<typeof ok>((resolve) => {
        release = resolve;
      }),
    );
    render(<GoogleAuthButton />);
    const el = button();
    // Both clicks land before React has re-rendered the disabled button —
    // which is exactly what a double click does.
    fireEvent.click(el);
    fireEvent.click(el);
    fireEvent.click(el);
    release(ok);
    await waitFor(() => expect(h.signInWithGoogle).toHaveBeenCalledTimes(1));
  });

  it("does not start when the form says it cannot", async () => {
    const beforeStart = vi.fn(() => "Accept the Terms and Privacy Policy first.");
    render(<GoogleAuthButton beforeStart={beforeStart} />);
    fireEvent.click(button());
    await waitFor(() =>
      expect(screen.getByText("Accept the Terms and Privacy Policy first.")).toBeTruthy(),
    );
    expect(beforeStart).toHaveBeenCalledTimes(1);
    expect(h.signInWithGoogle).not.toHaveBeenCalled();
  });

  it("lets a blocked attempt be tried again", async () => {
    let blocked = true;
    render(<GoogleAuthButton beforeStart={() => (blocked ? "Not yet." : null)} />);
    fireEvent.click(button());
    await screen.findByText("Not yet.");
    blocked = false;
    fireEvent.click(button());
    await waitFor(() => expect(h.signInWithGoogle).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Not yet.")).toBeNull();
  });

  it("explains a refusal in our words and points the button at it", async () => {
    h.signInWithGoogle.mockResolvedValue({
      status: "error",
      code: "provider_disabled",
      message: "Google sign-in isn't enabled for this Zybble deployment.",
    });
    render(<GoogleAuthButton />);
    fireEvent.click(button());
    const message = await screen.findByText(
      "Google sign-in isn't enabled for this Zybble deployment.",
    );
    // Announced, and linked to the control that caused it.
    expect(message.closest("[role='alert']")).toBeTruthy();
    const describedBy = button().getAttribute("aria-describedby");
    expect(describedBy).toBe(message.id);
    // The button is usable again.
    expect(button().hasAttribute("disabled")).toBe(false);
  });

  it("treats an unconfigured deployment as a warning, not an error", async () => {
    h.signInWithGoogle.mockResolvedValue({
      status: "error",
      code: "not_configured",
      message: "Authentication isn't configured on this deployment yet.",
    });
    render(<GoogleAuthButton />);
    fireEvent.click(button());
    await screen.findByText("Authentication isn't configured on this deployment yet.");
    expect(
      screen.getByText("Authentication isn't connected on this deployment"),
    ).toBeTruthy();
    expect(screen.getByRole("alert").className).toContain("warning");
  });

  it("reports a thrown error as a connection problem", async () => {
    h.signInWithGoogle.mockRejectedValue(new Error("Failed to fetch"));
    render(<GoogleAuthButton />);
    fireEvent.click(button());
    await screen.findByText(/couldn't reach the server/i);
    expect(screen.queryByText(/Failed to fetch/)).toBeNull();
  });

  it("shows nothing extra when the flow starts", async () => {
    render(<GoogleAuthButton />);
    fireEvent.click(button());
    await waitFor(() => expect(h.signInWithGoogle).toHaveBeenCalled());
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("is idle again when the browser restores the page from its back cache", async () => {
    let release: (value: typeof ok) => void = () => {};
    h.signInWithGoogle.mockReturnValue(
      new Promise<typeof ok>((resolve) => {
        release = resolve;
      }),
    );
    render(<GoogleAuthButton />);
    fireEvent.click(button());
    await screen.findByRole("button", { name: /redirecting to google/i });
    release(ok);

    // Coming back with the back button: the attempt the button was waiting
    // on is over, and the button must not still claim to be leaving.
    const event = new Event("pageshow") as Event & { persisted: boolean };
    event.persisted = true;
    window.dispatchEvent(event);
    await waitFor(() => expect(button().hasAttribute("disabled")).toBe(false));
    expect(button().getAttribute("aria-busy")).toBeNull();
  });
});
