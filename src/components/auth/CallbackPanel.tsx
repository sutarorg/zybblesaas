"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { SITE } from "@/content/site";
import { authClient } from "@/lib/auth/client";
import {
  safeNextPath,
  type AuthErrorCode,
  type CallbackInput,
} from "@/lib/auth/types";
import { ButtonLink } from "@/components/ui/Button";
import { Alert, Check, Lock, MailOpen, Spinner } from "@/components/ui/Icons";
import { AuthHeading } from "./AuthHeading";
import { StatusMark } from "./AuthStatus";
import { Notice } from "./Notice";
import { authRequest } from "./request";

/**
 * Where every email link lands.
 *
 * The provider can arrive here in several conditions and each needs a
 * different thing said. Every state below is reachable from the query string,
 * so none of them is dead UI:
 *
 *   ?code=…                      processing, then whatever the provider says
 *   ?token_hash=…&type=signup    processing
 *   ?error=…&error_code=…        a dead link, classified without echoing it
 *   (nothing recognisable)       this page was opened directly
 *
 * Nothing here claims verification succeeded on its own. The success state is
 * shown only when the auth client returns `ok`.
 */

type View =
  | { kind: "processing" }
  | { kind: "success"; next: string; intent: string }
  | { kind: "failed"; code: AuthErrorCode };

type Failure = {
  eyebrow: string;
  title: string;
  body: string;
  primary: { label: string; href: string };
  tone: "error" | "warning";
  Icon: typeof Alert;
};

const LINK_PROBLEM = "Link problem";
const NOT_VERIFIED = "Verification failed";

const FAILURES: Record<AuthErrorCode, Failure> = {
  link_expired: {
    eyebrow: LINK_PROBLEM,
    title: "This link has expired",
    body: "Verification and reset links are short-lived on purpose. Request a new one and it will arrive within a few minutes.",
    primary: { label: "Request a new link", href: "/forgot-password" },
    tone: "error",
    Icon: Alert,
  },
  link_invalid: {
    eyebrow: LINK_PROBLEM,
    title: "This link isn't valid",
    body: "It may have been altered in transit, or copied incompletely from the email. Requesting a fresh one is the quickest fix.",
    primary: { label: "Request a new link", href: "/forgot-password" },
    tone: "error",
    Icon: Alert,
  },
  link_already_used: {
    eyebrow: LINK_PROBLEM,
    title: "This link has already been used",
    body: "Each link works once. If it worked the first time, your account is already confirmed and you can sign in.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "warning",
    Icon: MailOpen,
  },
  missing_code: {
    eyebrow: LINK_PROBLEM,
    title: "This page needs an email link",
    body: "You opened the page directly. Verification and reset links arrive by email — open the one we sent rather than this address.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "warning",
    Icon: Lock,
  },
  session_missing: {
    eyebrow: NOT_VERIFIED,
    title: "We couldn't start a session",
    body: "The link was accepted but no session was created. Signing in directly should work.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "error",
    Icon: Alert,
  },
  invalid_credentials: {
    eyebrow: NOT_VERIFIED,
    title: "We couldn't complete this",
    body: "Signing in directly should work.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "error",
    Icon: Alert,
  },
  email_not_confirmed: {
    eyebrow: NOT_VERIFIED,
    title: "This account isn't verified yet",
    body: "Open the verification link we emailed you, or request another one.",
    primary: { label: "Resend verification", href: "/verify-email" },
    tone: "warning",
    Icon: MailOpen,
  },
  rate_limited: {
    eyebrow: NOT_VERIFIED,
    title: "Too many attempts",
    body: "Wait a minute before trying again.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "warning",
    Icon: Alert,
  },
  weak_password: {
    eyebrow: NOT_VERIFIED,
    title: "We couldn't complete this",
    body: "Try setting the password again.",
    primary: { label: "Reset your password", href: "/forgot-password" },
    tone: "error",
    Icon: Alert,
  },
  network: {
    eyebrow: NOT_VERIFIED,
    title: "We couldn't reach the server",
    body: "Check your connection and open the link again.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "error",
    Icon: Alert,
  },
  unknown: {
    eyebrow: NOT_VERIFIED,
    title: "Something went wrong",
    body: "We couldn't complete the request and we don't have a more specific reason to give you. Signing in directly usually works.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "error",
    Icon: Alert,
  },
};

/** Turns the provider's query-string error into one of our own codes. */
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

export function CallbackPanel() {
  const params = useSearchParams();

  const input = useMemo<CallbackInput>(
    () => ({
      code: params.get("code"),
      tokenHash: params.get("token_hash"),
      type: params.get("type"),
      error: params.get("error"),
      errorCode: params.get("error_code"),
      errorDescription: params.get("error_description"),
      next: params.get("next"),
    }),
    [params],
  );

  const providerError = classifyProviderError(input);
  const hasCredential = Boolean(input.code || (input.tokenHash && input.type));

  const [view, setView] = useState<View>(() => {
    if (providerError) return { kind: "failed", code: providerError };
    if (!hasCredential) return { kind: "failed", code: "missing_code" };
    return { kind: "processing" };
  });
  const [note, setNote] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  /**
   * The in-flight verification, not a "has started" boolean.
   *
   * A boolean guard breaks under React's development double-invoked effects:
   * the first pass starts the request and sets the flag, the remount cancels
   * that pass, and the second pass sees the flag and does nothing — leaving
   * the page stuck on "Verifying". Holding the promise means the request is
   * made exactly once and whichever pass is still mounted applies the result.
   * It also keeps a single-use code from being redeemed twice.
   */
  const pending = useRef<ReturnType<typeof authClient.completeCallback> | null>(
    null,
  );

  useEffect(() => {
    if (view.kind !== "processing") return;

    let active = true;
    pending.current ??= authRequest(() => authClient.completeCallback(input));

    void pending.current
      .then((outcome) => {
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
      })
      .catch(() => {
        if (active) setView({ kind: "failed", code: "network" });
      });

    return () => {
      active = false;
    };
  }, [input, view.kind]);

  // Move focus to the result so it is announced rather than silently swapped.
  useEffect(() => {
    if (view.kind !== "processing") resultRef.current?.focus();
  }, [view.kind]);

  if (view.kind === "processing") {
    return (
      <div className="flex w-full max-w-[30rem] flex-col items-center">
        <AuthHeading
          icon={
            <StatusMark>
              <Spinner
                className="size-5 animate-spin motion-reduce:animate-none"
                strokeWidth={2}
              />
            </StatusMark>
          }
          eyebrow="Verifying"
          title="Verifying your link"
          lede="This usually takes a second. Don't close the tab."
        />
        <p aria-live="polite" className="sr-only">
          Verifying your authentication link.
        </p>
        <p className="mt-6 max-w-[24rem] text-center text-base leading-relaxed text-body">
          If this doesn&apos;t finish, the link may have expired — you can
          always{" "}
          <Link href="/forgot-password" className="zy-link">
            request a new one
          </Link>
          .
        </p>
      </div>
    );
  }

  if (view.kind === "success") {
    const recovery = view.intent === "recovery";
    return (
      <div
        ref={resultRef}
        tabIndex={-1}
        className="flex w-full max-w-[30rem] flex-col items-center outline-none"
      >
        <AuthHeading
          icon={
            <StatusMark tone="success">
              <Check className="size-5" strokeWidth={2} />
            </StatusMark>
          }
          eyebrow="Verified"
          title={recovery ? "Link verified" : "Your email is verified"}
          lede={
            recovery
              ? "You can set a new password now."
              : "Your account is ready to use."
          }
        />
        <div className="mt-7 w-full max-w-[22rem]">
          <ButtonLink
            href={recovery ? "/reset-password" : view.next}
            size="lg"
            className="w-full"
            withArrow
          >
            {recovery ? "Set a new password" : "Continue"}
          </ButtonLink>
        </div>
      </div>
    );
  }

  const failure = FAILURES[view.code];
  const { Icon } = failure;
  // A second button that does what the first one does is noise.
  const showSecondary = failure.primary.href !== "/login";

  return (
    <div
      ref={resultRef}
      tabIndex={-1}
      className="flex w-full max-w-[30rem] flex-col items-center outline-none"
    >
      <AuthHeading
        icon={
          <StatusMark tone={failure.tone}>
            <Icon className="size-5" />
          </StatusMark>
        }
        eyebrow={failure.eyebrow}
        title={failure.title}
        lede={failure.body}
      />

      <div className="mt-7 flex w-full max-w-[22rem] flex-col gap-2.5">
        <ButtonLink
          href={failure.primary.href}
          size="lg"
          className="w-full"
          withArrow
        >
          {failure.primary.label}
        </ButtonLink>
        {showSecondary ? (
          <ButtonLink
            href="/login"
            variant="secondary"
            size="lg"
            className="w-full"
          >
            Back to sign in
          </ButtonLink>
        ) : null}
      </div>

      {note ? (
        <Notice tone="warning" className="mt-6 w-full">
          <p>
            <strong className="font-medium text-ink">
              Authentication isn&apos;t connected on this deployment.
            </strong>{" "}
            {note}
          </p>
        </Notice>
      ) : null}

      <p className="mt-6 text-center text-base leading-relaxed text-body">
        Still stuck? Email{" "}
        <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
          {SITE.supportEmail}
        </a>
        .
      </p>
    </div>
  );
}
