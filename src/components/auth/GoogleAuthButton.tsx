"use client";

import { useEffect, useId, useRef, useState } from "react";
import { authClient } from "@/lib/auth/client";
import {
  AUTH_ERROR_MESSAGES,
  type AuthErrorCode,
} from "@/lib/auth/types";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Icons";
import { Notice } from "./Notice";

/**
 * "Continue with Google" — the one control that starts Google sign-in.
 *
 * It is a real `<button>`: reachable by keyboard, activated by Enter and
 * Space, and named by its visible label. The mark is the multicolour Google
 * "G", inline so nothing is fetched from another origin and no icon package
 * is added; it is hidden from assistive technology because the label already
 * says what the button does.
 *
 * The states it can be in:
 *
 *  - **idle** — white, with the same border, radius, height and type scale
 *    as the form's own submit button, so the two read as a pair.
 *  - **starting** — disabled, `aria-busy`, and the label says where the
 *    browser is going. The browser has already been sent to Google by the
 *    time this is shown; the page is leaving.
 *  - **failed** — the attempt did not start. The reason is shown under the
 *    button, in our own words: a provider string never reaches the page.
 *
 * A second press while the first is in flight does nothing. The guard is a
 * ref rather than the disabled attribute alone, because `disabled` only
 * takes effect after the next render and a double click lands inside one.
 */

type Phase = "idle" | "starting" | "failed";

export type GoogleAuthButtonProps = {
  /**
   * Internal path to return to after sign-in. It is validated by the auth
   * client before it is used, so an attacker-supplied `?next=` cannot send
   * anyone off-site.
   */
  next?: string | null;
  /**
   * Last chance to stop the flow. Return a message to show under the button
   * and nothing is sent; return null to continue. The sign-up form uses it
   * to require the Terms and Privacy Policy to be accepted first.
   */
  beforeStart?: () => string | null;
  className?: string;
};

/** Google's "G". Drawn at 48×48 and scaled down; colours are Google's own. */
function GoogleMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function GoogleAuthButton({
  next = null,
  beforeStart,
  className,
}: GoogleAuthButtonProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [failure, setFailure] = useState<{
    code: AuthErrorCode | null;
    message: string;
  } | null>(null);
  const inFlight = useRef(false);
  const mounted = useRef(true);
  const messageId = `${useId()}-message`;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // A browser that comes back to this page from its back/forward cache has
  // not started anything: the attempt it was waiting on is over.
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      inFlight.current = false;
      setPhase("idle");
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  const start = async () => {
    if (inFlight.current) return;
    const blocked = beforeStart?.() ?? null;
    if (blocked) {
      setFailure({ code: null, message: blocked });
      setPhase("failed");
      return;
    }
    inFlight.current = true;
    setFailure(null);
    setPhase("starting");
    try {
      const outcome = await authClient.signInWithGoogle({ next });
      // On success the browser is already on its way to Google. The button
      // stays in `starting` until the page unloads.
      if (outcome.status === "ok" || !mounted.current) return;
      setFailure({
        code: outcome.status === "error" ? outcome.code : null,
        message: outcome.message,
      });
      setPhase("failed");
    } catch {
      if (!mounted.current) return;
      setFailure({ code: "network", message: AUTH_ERROR_MESSAGES.network });
      setPhase("failed");
    } finally {
      inFlight.current = false;
    }
  };

  const starting = phase === "starting";
  const notConfigured = failure?.code === "not_configured";

  return (
    <div className={className}>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="w-full gap-3"
        onClick={() => void start()}
        disabled={starting}
        aria-busy={starting || undefined}
        aria-describedby={failure ? messageId : undefined}
      >
        <GoogleMark className="size-[1.375rem] shrink-0" />
        {starting ? "Redirecting to Google…" : "Continue with Google"}
        {starting ? (
          <Spinner
            className="size-4 animate-spin motion-reduce:animate-none"
            strokeWidth={2}
          />
        ) : null}
      </Button>
      {failure ? (
        <Notice
          tone={notConfigured ? "warning" : "error"}
          title={
            notConfigured
              ? "Authentication isn't connected on this deployment"
              : undefined
          }
          className="mt-3"
        >
          <p id={messageId}>{failure.message}</p>
        </Notice>
      ) : null}
    </div>
  );
}
