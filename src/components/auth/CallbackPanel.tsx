"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { SITE } from "@/content/site";
import { authClient } from "@/lib/auth/client";
import { classifyCallbackError, resolveCallbackNext } from "@/lib/auth/callback";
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
 * Where every email link and every Google sign-in lands.
 *
 * The provider can arrive here in several conditions and each needs a
 * different thing said. Every state below is reachable from the URL, so none
 * of them is dead UI:
 *
 *   ?code=…                      processing, then whatever the provider says
 *   ?token_hash=…&type=signup    processing
 *   #access_token=…&type=signup  processing (implicit flow — the fragment
 *                                never reaches a server, so it is read here)
 *   ?error=…&error_code=…        a dead link, classified without echoing it
 *   (nothing recognisable)       this page was opened directly: "you are
 *                                already signed in", or "this page needs an
 *                                email link"
 *
 * Nothing here claims verification succeeded on its own. The success state is
 * shown only when the auth client returns `ok`.
 */

type View =
  /** Before the URL fragment has been read. Renders the same as processing. */
  | { kind: "checking" }
  | { kind: "processing" }
  | { kind: "success"; next: string; intent: string; provider: string | null }
  /** Opened directly by someone who already has a session. */
  | { kind: "signedIn"; next: string }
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
const SIGN_IN_PROBLEM = "Sign-in problem";
const NOT_VERIFIED = "Verification failed";
/**
 * For a code that can only reach this page by being passed to the callback
 * by something else — a password form, the auth client. There is nothing
 * specific to say about a link, so the copy stays general.
 */
const GENERIC_FAILURE: Failure = {
  eyebrow: NOT_VERIFIED,
  title: "We couldn't complete this",
  body: "Signing in directly should work.",
  primary: { label: "Go to sign in", href: "/login" },
  tone: "error",
  Icon: Alert,
};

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
  link_other_browser: {
    eyebrow: LINK_PROBLEM,
    title: "This link was opened in a different browser",
    body: "For security, a link only works in the browser it was requested from. Open it there, or request a new one and open that one here.",
    primary: { label: "Request a new link", href: "/forgot-password" },
    tone: "warning",
    Icon: Lock,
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
  not_configured: {
    eyebrow: NOT_VERIFIED,
    title: "Authentication isn't connected",
    body: "This deployment has no authentication provider configured yet, so there is nothing to verify and nothing was changed.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "warning",
    Icon: Alert,
  },
  provider_disabled: {
    eyebrow: SIGN_IN_PROBLEM,
    title: "Google sign-in isn't enabled",
    body: "This Zybble deployment hasn't switched Google sign-in on. Sign in with your email and password instead.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "warning",
    Icon: Lock,
  },
  oauth_cancelled: {
    eyebrow: SIGN_IN_PROBLEM,
    title: "Sign-in was cancelled",
    body: "The Google sign-in window was closed before it finished. Nothing was changed — start again whenever you're ready, or sign in with your email and password.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "warning",
    Icon: Lock,
  },
  oauth_failed: {
    // Supabase uses the same `error` values for its own refusals on either
    // route — Google sign-in or an email link — so this says "the sign-in
    // service" rather than naming Google, which would be wrong for a link.
    eyebrow: SIGN_IN_PROBLEM,
    title: "That sign-in couldn't be completed",
    body: "The sign-in service refused the request. Try again in a moment, or sign in with your email and password.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "error",
    Icon: Alert,
  },
  code_expired: {
    eyebrow: SIGN_IN_PROBLEM,
    title: "That sign-in took too long",
    body: "The request expired before it was finished. Start again from the sign-in page — it only takes a moment.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "warning",
    Icon: Lock,
  },
  code_invalid: {
    eyebrow: SIGN_IN_PROBLEM,
    title: "That sign-in request isn't valid",
    body: "It may already have been used, or the address was altered on the way. Start again from the sign-in page.",
    primary: { label: "Go to sign in", href: "/login" },
    tone: "error",
    Icon: Alert,
  },
  same_password: GENERIC_FAILURE,
  current_password_incorrect: GENERIC_FAILURE,
  current_password_required: GENERIC_FAILURE,
  reauthentication_required: GENERIC_FAILURE,
  reauthentication_invalid: GENERIC_FAILURE,
};

/**
 * Where "request a new link" should go.
 *
 * A dead link was either a password reset or an address verification, and
 * the two are re-requested from different pages. Sending a sign-up
 * verification to the forgot-password form would ask for something that
 * cannot be sent.
 */
function primaryAction(
  fallback: { label: string; href: string },
  type: string | null,
): { label: string; href: string } {
  if (fallback.href !== "/forgot-password") return fallback;
  if (type === "recovery") return fallback;
  if (type === "signup" || type === "invite" || !type) {
    return { label: "Resend verification", href: "/verify-email" };
  }
  return { label: "Go to sign in", href: "/login" };
}

/** The keys Supabase puts in the URL fragment for the implicit flow. */
const FRAGMENT_KEYS = [
  "access_token",
  "refresh_token",
  "type",
  "error",
  "error_code",
  "error_description",
  "next",
] as const;

export function CallbackPanel() {
  const router = useRouter();
  const params = useSearchParams();

  /**
   * The URL fragment, read once.
   *
   * It does not exist while rendering on the server, so the first client
   * render would differ from the server's if it were used in the markup.
   * It is not: the panel starts in `checking` — drawn exactly like
   * `processing` — and only the effect below, which never runs on the
   * server, acts on what the fragment says.
   */
  const [fragment] = useState<Partial<Record<string, string>>>(() => {
    if (typeof window === "undefined") return {};
    const parsed = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const found: Partial<Record<string, string>> = {};
    for (const key of FRAGMENT_KEYS) {
      const value = parsed.get(key);
      if (value) found[key] = value;
    }
    return found;
  });

  const input = useMemo<CallbackInput>(() => {
    const pick = (key: string) => params.get(key) ?? fragment[key] ?? null;
    return {
      code: params.get("code"),
      tokenHash: params.get("token_hash"),
      accessToken: fragment.access_token ?? null,
      refreshToken: fragment.refresh_token ?? null,
      type: pick("type"),
      error: pick("error"),
      errorCode: pick("error_code"),
      errorDescription: pick("error_description"),
      next: pick("next"),
    };
  }, [params, fragment]);

  const providerError = classifyCallbackError(input);
  const hasCredential = Boolean(
    input.code ||
      (input.tokenHash && input.type) ||
      (input.accessToken && input.refreshToken),
  );

  const [view, setView] = useState<View>({ kind: "checking" });
  /** Null until the direct-visit session check has answered. */
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  /**
   * What the URL calls for, before anything has been requested.
   *
   * Derived rather than stored, so the decision cannot fall out of step with
   * the URL it was made from.
   */
  const resolved: View =
    view.kind !== "checking"
      ? view
      : providerError
        ? { kind: "failed", code: providerError }
        : hasCredential
          ? { kind: "processing" }
          : hasSession === null
            ? { kind: "checking" }
            : hasSession && input.type
              // The browser client redeems `?code=` on its own and removes
              // it from the address bar, so a link that has just been
              // verified can arrive here with only `type` left in the URL.
              ? {
                  kind: "success",
                  next: resolveCallbackNext(input.next, input.type),
                  intent: input.type,
                  provider: null,
                }
              : hasSession
                ? {
                    kind: "signedIn",
                    next: resolveCallbackNext(input.next, input.type),
                  }
                : { kind: "failed", code: "missing_code" };

  // Opened directly, with nothing to verify. Someone who is already signed
  // in should be told so and sent on, not shown a page that says the link is
  // missing.
  const directVisit = !providerError && !hasCredential;
  useEffect(() => {
    if (!directVisit) return;

    let active = true;
    void authClient
      .signedInUser()
      .then((user) => {
        if (active) setHasSession(Boolean(user));
      })
      .catch(() => {
        if (active) setHasSession(false);
      });

    return () => {
      active = false;
    };
  }, [directVisit]);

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
    if (resolved.kind !== "processing") return;

    let active = true;
    pending.current ??= authRequest(() => authClient.completeCallback(input));

    void pending.current
      .then((outcome) => {
        if (!active) return;

        if (outcome.status === "ok") {
          const recovery = outcome.data.intent === "recovery";
          const next = recovery
            ? "/reset-password"
            : safeNextPath(outcome.data.next, "/");
          setView({
            kind: "success",
            next,
            intent: outcome.data.intent,
            provider: outcome.data.provider,
          });

          // Take the credential out of the address bar. A reload then shows
          // "you are already signed in" instead of trying to redeem a
          // single-use code a second time, and the code or token does not
          // stay in the browser's history or in a screenshot.
          const query =
            next && next !== "/" ? `?next=${encodeURIComponent(next)}` : "";
          window.history.replaceState(
            null,
            "",
            window.location.pathname + query,
          );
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
  }, [input, resolved.kind]);

  /**
   * Google sign-in does not stop at a "Continue" button.
   *
   * The visitor has already been through Google's consent screen; a second
   * confirmation is friction with nothing to confirm. The success view is
   * still rendered — announced, and there as a way through if the
   * navigation is slow — but the router is sent on as soon as the session
   * exists. The destination was validated by the auth client and is
   * `/dashboard` unless the visitor asked for a specific page.
   */
  const continueTo =
    resolved.kind === "success" && resolved.provider === "google"
      ? resolved.next
      : null;
  const continued = useRef(false);
  useEffect(() => {
    if (!continueTo || continued.current) return;
    continued.current = true;
    router.replace(continueTo);
    // The dashboard is rendered on the server from the session cookie the
    // exchange has just written; refreshing makes sure nothing cached from
    // before the sign-in is reused.
    router.refresh();
  }, [continueTo, router]);

  // Move focus to the result so it is announced rather than silently swapped.
  useEffect(() => {
    if (resolved.kind !== "processing" && resolved.kind !== "checking") {
      resultRef.current?.focus();
    }
  }, [resolved.kind]);

  if (resolved.kind === "processing" || resolved.kind === "checking") {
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

  if (resolved.kind === "success" || resolved.kind === "signedIn") {
    const recovery = resolved.kind === "success" && resolved.intent === "recovery";
    const already = resolved.kind === "signedIn";
    const google = resolved.kind === "success" && resolved.provider === "google";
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
          eyebrow={already || google ? "Signed in" : "Verified"}
          title={
            recovery
              ? "Link verified"
              : already
                ? "You're already signed in"
                : google
                  ? "You're signed in"
                  : "Your email is verified"
          }
          lede={
            recovery
              ? "You can set a new password now."
              : already
                ? "This page is only for email links, and you don't need one. Your account is ready to use."
                : google
                  ? "Signed in with Google. Taking you to your account…"
                  : "Your account is ready to use."
          }
        />
        <div className="mt-7 w-full max-w-[22rem]">
          <ButtonLink
            href={recovery ? "/reset-password" : resolved.next}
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

  const failure = FAILURES[resolved.code];
  const { Icon } = failure;
  const primary = primaryAction(failure.primary, input.type);
  // A second button that does what the first one does is noise.
  const showSecondary = primary.href !== "/login";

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
          href={primary.href}
          size="lg"
          className="w-full"
          withArrow
        >
          {primary.label}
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
