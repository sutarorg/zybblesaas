"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth/client";
import {
  safeNextPath,
  type AuthErrorCode,
  type CallbackInput,
} from "@/lib/auth/types";
import { SITE } from "@/content/site";
import { AuthCard, AuthStatusIcon } from "./AuthCard";
import {
  Alert,
  Check,
  Lock,
  MailOpen,
  Spinner,
} from "@/components/ui/Icons";

/**
 * The authentication callback experience.
 *
 * Supabase can land a user here in several conditions and each needs a
 * different thing said to them. Every state below is reachable today from the
 * query string, so none of them is dead UI:
 *
 *   ?code=…                     → processing (then whatever the backend says)
 *   ?token_hash=…&type=signup   → processing
 *   ?error=access_denied&…      → expired or invalid, per error_code
 *   (no recognised parameter)   → missing code
 *   anything unexpected         → unexpected error
 *
 * Nothing here ever claims verification succeeded. Success is only shown when
 * the auth client returns `ok`, which in Phase 3 it never does.
 */

type View =
  | { kind: "processing" }
  | { kind: "success"; next: string; intent: string }
  | { kind: "failed"; code: AuthErrorCode };

/** Supabase passes these back on the query string when a link is bad. */
function classifyProviderError(input: CallbackInput): AuthErrorCode | null {
  const haystack = [input.error, input.errorCode, input.errorDescription]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (!haystack) return null;
  if (haystack.includes("expired")) return "link_expired";
  if (haystack.includes("already") || haystack.includes("used")) {
    return "link_already_used";
  }
  if (haystack.includes("invalid") || haystack.includes("denied")) {
    return "link_invalid";
  }
  return "unknown";
}

const COPY: Record<
  AuthErrorCode,
  { title: string; body: string; primary: { label: string; href: string } }
> = {
  link_expired: {
    title: "This link has expired",
    body: "Verification and reset links are short-lived on purpose. Request a new one and it will arrive within a few minutes.",
    primary: { label: "Request a new link", href: "/forgot-password" },
  },
  link_invalid: {
    title: "This link isn't valid",
    body: "It may have been altered in transit, or copied incompletely from the email. Requesting a fresh one is the quickest fix.",
    primary: { label: "Request a new link", href: "/forgot-password" },
  },
  link_already_used: {
    title: "This link has already been used",
    body: "Each link works once. If it worked the first time, your account is already confirmed and you can sign in.",
    primary: { label: "Go to sign in", href: "/login" },
  },
  missing_code: {
    title: "Nothing to verify",
    body: "This page was opened without an authentication link. Links arrive by email — open the one we sent rather than this page directly.",
    primary: { label: "Go to sign in", href: "/login" },
  },
  session_missing: {
    title: "We couldn't start a session",
    body: "The link was accepted but no session was created. Signing in directly should work.",
    primary: { label: "Go to sign in", href: "/login" },
  },
  invalid_credentials: {
    title: "We couldn't complete this",
    body: "Signing in directly should work.",
    primary: { label: "Go to sign in", href: "/login" },
  },
  email_not_confirmed: {
    title: "This account isn't verified yet",
    body: "Open the verification link we emailed you, or request another one.",
    primary: { label: "Resend verification", href: "/verify-email" },
  },
  rate_limited: {
    title: "Too many attempts",
    body: "Wait a minute before trying again.",
    primary: { label: "Go to sign in", href: "/login" },
  },
  weak_password: {
    title: "We couldn't complete this",
    body: "Try setting the password again.",
    primary: { label: "Reset your password", href: "/forgot-password" },
  },
  network: {
    title: "We couldn't reach the server",
    body: "Check your connection and open the link again.",
    primary: { label: "Go to sign in", href: "/login" },
  },
  unknown: {
    title: "Something went wrong",
    body: "We couldn't complete the request and we don't have a more specific reason to give you. Signing in directly usually works.",
    primary: { label: "Go to sign in", href: "/login" },
  },
};

export function CallbackPanel({ input }: { input: CallbackInput }) {
  const providerError = classifyProviderError(input);
  const hasCredential = Boolean(input.code || (input.tokenHash && input.type));

  const [view, setView] = useState<View>(() => {
    if (providerError) return { kind: "failed", code: providerError };
    if (!hasCredential) return { kind: "failed", code: "missing_code" };
    return { kind: "processing" };
  });
  const [note, setNote] = useState<string | null>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  /**
   * The in-flight verification, not a "has started" boolean.
   *
   * A boolean guard breaks under React's development double-invoked effects:
   * the first pass starts the request and sets the flag, the remount cancels
   * that pass, and the second pass sees the flag and does nothing — leaving
   * the page stuck on "Verifying". Holding the promise means the request is
   * still made exactly once, and whichever pass is still mounted applies the
   * result. It also makes the single-use PKCE code safe from a double
   * exchange once Phase 6 wires this up.
   */
  const pending = useRef<ReturnType<typeof authClient.completeCallback> | null>(
    null,
  );

  useEffect(() => {
    if (view.kind !== "processing") return;

    let active = true;
    pending.current ??= authClient.completeCallback(input);

    void pending.current.then((outcome) => {
      if (!active) return;

      if (outcome.status === "ok") {
        setView({
          kind: "success",
          next: safeNextPath(outcome.data.next, "/"),
          intent: outcome.data.intent,
        });
        return;
      }

      if (outcome.status === "not-implemented") {
        setView({ kind: "failed", code: "unknown" });
        setNote(outcome.message);
        return;
      }

      setView({ kind: "failed", code: outcome.code });
    });

    return () => {
      active = false;
    };
  }, [input, view.kind]);

  // Move focus to the result so it is announced rather than silently swapped.
  useEffect(() => {
    if (view.kind !== "processing") headingRef.current?.focus();
  }, [view.kind]);

  if (view.kind === "processing") {
    return (
      <AuthCard
        align="center"
        icon={
          <AuthStatusIcon tone="violet">
            <Spinner
              className="size-5 animate-spin motion-reduce:animate-none"
              strokeWidth={2}
            />
          </AuthStatusIcon>
        }
        title="Verifying your link"
        description="This usually takes a second. Don't close the tab."
      >
        <p aria-live="polite" className="sr-only">
          Verifying your authentication link.
        </p>
        <p className="text-sm text-body">
          If this doesn&apos;t finish, the link may have expired — you can
          always{" "}
          <Link href="/forgot-password" className="zy-link">
            request a new one
          </Link>
          .
        </p>
      </AuthCard>
    );
  }

  if (view.kind === "success") {
    return (
      <div ref={headingRef} tabIndex={-1} className="outline-none">
        <AuthCard
          align="center"
          icon={
            <AuthStatusIcon tone="success">
              <Check className="size-5" strokeWidth={2} />
            </AuthStatusIcon>
          }
          title={
            view.intent === "recovery"
              ? "Link verified"
              : "Your email is verified"
          }
          description={
            view.intent === "recovery"
              ? "You can set a new password now."
              : "Your account is ready to use."
          }
        >
          <Link
            href={view.intent === "recovery" ? "/reset-password" : view.next}
            className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-violet text-md font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            {view.intent === "recovery" ? "Set a new password" : "Continue"}
          </Link>
        </AuthCard>
      </div>
    );
  }

  const copy = COPY[view.code];
  const tone =
    view.code === "link_already_used" || view.code === "missing_code"
      ? "warning"
      : "error";
  // The secondary action is pointless when it duplicates the primary one.
  const showSecondary = copy.primary.href !== "/login";

  return (
    <div ref={headingRef} tabIndex={-1} className="outline-none">
      <AuthCard
        align="center"
        icon={
          <AuthStatusIcon tone={tone}>
            {view.code === "link_already_used" ? (
              <MailOpen className="size-5" />
            ) : view.code === "missing_code" ? (
              <Lock className="size-5" />
            ) : (
              <Alert className="size-5" />
            )}
          </AuthStatusIcon>
        }
        title={copy.title}
        description={copy.body}
      >
        <div className="flex flex-col gap-2.5">
          <Link
            href={copy.primary.href}
            className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-violet text-md font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            {copy.primary.label}
          </Link>
          {showSecondary ? (
            <Link
              href="/login"
              className="inline-flex h-12 w-full items-center justify-center rounded-pill border border-line bg-white text-md font-medium text-ink transition-colors duration-150 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              Back to sign in
            </Link>
          ) : null}
        </div>

        {note ? (
          <div className="mt-5 rounded-card border border-warning/40 bg-warning-soft p-4 text-left">
            <p className="text-base leading-relaxed text-body">
              <strong className="font-medium text-ink">
                Authentication isn&apos;t connected yet.
              </strong>{" "}
              {note}
            </p>
          </div>
        ) : null}

        <p className="mt-5 text-sm leading-relaxed text-body">
          Still stuck? Email{" "}
          <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
            {SITE.supportEmail}
          </a>
          .
        </p>
      </AuthCard>
    </div>
  );
}
