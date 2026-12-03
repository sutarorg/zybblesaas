"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { SITE } from "@/content/site";
import { authClient } from "@/lib/auth/client";
import { resendVerificationSchema } from "@/lib/auth/schemas";
import {
  cooldownServerSnapshot,
  readCooldownUntil,
  startCooldown,
  subscribeToCooldown,
} from "@/lib/auth/resendCooldown";
import { MailOpen } from "@/components/ui/Icons";
import { AuthHeading, AuthSwitch } from "./AuthHeading";
import { AuthPanel } from "./AuthPanel";
import { StatusMark } from "./AuthStatus";
import { Field } from "./Field";
import { Notice } from "./Notice";
import { authRequest } from "./request";
import { SubmitButton } from "./SubmitButton";

type Status = "idle" | "sending" | "sent" | "error" | "unavailable";

const REMINDERS = [
  "The link works on any device — open it on your phone if that's easier.",
  "It expires after a while. If it has, request a new one below.",
  "Nothing in your inbox? Check spam before resending.",
];

/**
 * "Check your inbox", plus a way to ask for another email.
 *
 * Nothing on this screen claims the address has been verified. Only the
 * provider can confirm that, and it does so by sending the user through
 * `/auth/callback`. What this screen does is explain what to do next and let
 * the user ask for another email within the same rate limit the provider
 * enforces — the wait is kept in localStorage, so a refresh does not skip it.
 *
 * The address comes from the signup flow's redirect, so the user does not
 * have to type it; opened directly, the page simply starts with an empty
 * field.
 */
export function VerifyEmailPanel() {
  const id = useId();
  const params = useSearchParams();
  const [email, setEmail] = useState(() => params.get("email") ?? "");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const alertRef = useRef<HTMLDivElement>(null);

  // The cooldown lives outside React, so it is read through the external
  // store primitive rather than copied into state inside an effect.
  const cooldownUntil = useSyncExternalStore(
    subscribeToCooldown,
    () => readCooldownUntil(email),
    cooldownServerSnapshot,
  );
  const remaining = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

  useEffect(() => {
    if (!cooldownUntil) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= cooldownUntil) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  const resend = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const parsed = resendVerificationSchema.safeParse({ email });
      if (!parsed.success) {
        setEmailError(parsed.error.issues[0]?.message);
        setStatus("idle");
        return;
      }
      setEmailError(undefined);
      if (remaining > 0) return;

      setStatus("sending");
      setMessage(null);

      try {
        const outcome = await authRequest(() =>
          authClient.resendVerification({ email: parsed.data.email }),
        );

        if (outcome.status === "ok") {
          setStatus("sent");
          startCooldown(parsed.data.email);
          setNow(Date.now());
          return;
        }
        if (outcome.status === "not-implemented") {
          setStatus("unavailable");
          setMessage(outcome.message);
          return;
        }
        setStatus("error");
        setMessage(outcome.message);
      } catch {
        setStatus("error");
        setMessage(
          "We couldn't reach the server. Check your connection and try again.",
        );
      }
    },
    [email, remaining],
  );

  return (
    <div className="w-full max-w-[30rem]">
      <AuthHeading
        icon={
          <StatusMark>
            <MailOpen className="size-5" />
          </StatusMark>
        }
        eyebrow="Verify email"
        title="Check your inbox."
        lede="Your account exists but isn't active until the address is confirmed."
      />

      <AuthPanel className="mt-7">
        <div className="flex flex-col gap-5">
          <div className="rounded-card bg-white p-4">
            <p className="text-md leading-relaxed text-body">
              {email ? (
                <>
                  We sent a verification link to{" "}
                  <strong className="font-medium text-ink">{email}</strong>.
                  Open it and your account is ready.
                </>
              ) : (
                <>
                  Enter the address you signed up with and we&apos;ll send the
                  verification link again.
                </>
              )}
            </p>
            <ul className="mt-3 flex flex-col gap-2">
              {REMINDERS.map((reminder) => (
                <li
                  key={reminder}
                  className="flex items-start gap-2.5 text-base leading-relaxed text-body"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.5625rem] size-1.5 shrink-0 rounded-pill bg-violet"
                  />
                  {reminder}
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={resend} noValidate className="flex flex-col gap-4">
            {status === "sent" ? (
              <Notice tone="success" title="Verification email sent">
                <p>
                  If an account exists for that address, a new link is on its
                  way.
                </p>
              </Notice>
            ) : null}

            {status === "unavailable" && message ? (
              <Notice
                ref={alertRef}
                tone="warning"
                title="Email sending isn't connected on this deployment"
              >
                <p>{message}</p>
                <p className="mt-2">
                  Email{" "}
                  <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
                    {SITE.supportEmail}
                  </a>{" "}
                  if you need help in the meantime.
                </p>
              </Notice>
            ) : null}

            {status === "error" && message ? (
              <Notice ref={alertRef}>
                <p>{message}</p>
              </Notice>
            ) : null}

            <Field
              id={`${id}-email`}
              label="Email address"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailError(undefined);
                setStatus("idle");
              }}
              error={emailError}
            />

            <SubmitButton
              loading={status === "sending"}
              loadingLabel="Sending…"
              disabled={remaining > 0}
            >
              {remaining > 0
                ? `Resend in ${remaining}s`
                : "Resend verification email"}
            </SubmitButton>

            {remaining > 0 ? (
              <p aria-live="polite" className="text-center text-sm text-body">
                Resending is rate limited. You can request another email in{" "}
                {remaining} second{remaining === 1 ? "" : "s"}.
              </p>
            ) : null}
          </form>

          <div className="border-t border-line pt-4 text-center">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center rounded-control px-2 text-base font-medium text-violet transition-colors duration-150 hover:text-violet-hover"
            >
              Return to sign in
            </Link>
          </div>
        </div>
      </AuthPanel>

      <AuthSwitch
        prompt="Signed up with the wrong address?"
        linkLabel="Create a new account"
        href="/signup"
      />
    </div>
  );
}
