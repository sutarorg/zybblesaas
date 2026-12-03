"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { authClient } from "@/lib/auth/client";
import { resendVerificationSchema } from "@/lib/auth/schemas";
import {
  cooldownServerSnapshot,
  readCooldownUntil,
  startCooldown,
  subscribeToCooldown,
} from "@/lib/auth/resendCooldown";
import { SITE } from "@/content/site";
import { AuthInput } from "./AuthInput";
import { AuthSubmitButton } from "./AuthSubmitButton";
import { AuthErrorMessage, AuthSuccessMessage } from "./AuthMessages";

/**
 * Email verification screen.
 *
 * Nothing here claims the address has been verified — only Supabase can
 * confirm that, and it does so by sending the user through /auth/callback.
 * This screen explains what to do and lets the user ask for another email,
 * within the same rate limit the provider enforces.
 */

type Status = "idle" | "sending" | "sent" | "error" | "unavailable";

export function VerifyEmailPanel({ initialEmail }: { initialEmail: string }) {
  const id = useId();
  const [email, setEmail] = useState(initialEmail);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const alertRef = useRef<HTMLDivElement>(null);

  // Cooldown lives in localStorage, so it is read through the external-store
  // primitive rather than copied into state inside an effect.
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

      const outcome = await authClient.resendVerification({
        email: parsed.data.email,
      });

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
    },
    [email, remaining],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-card border border-line bg-surface p-4">
        <p className="text-base leading-relaxed text-body">
          {email ? (
            <>
              We sent a verification link to{" "}
              <strong className="font-medium text-ink">{email}</strong>. Open
              it and your account is ready.
            </>
          ) : (
            <>
              Enter the address you signed up with and we&apos;ll send the
              verification link again.
            </>
          )}
        </p>
        <ul className="mt-3 flex flex-col gap-1.5 text-sm text-body">
          <li>
            The link works on any device — open it on your phone if that&apos;s
            easier.
          </li>
          <li>It expires after a while. If it has, request a new one below.</li>
          <li>Nothing in your inbox? Check spam before resending.</li>
        </ul>
      </div>

      <form onSubmit={resend} noValidate className="flex flex-col gap-4">
        {status === "sent" ? (
          <AuthSuccessMessage title="Verification email sent">
            <p>
              If an account exists for that address, a new link is on its way.
            </p>
          </AuthSuccessMessage>
        ) : null}

        {status === "unavailable" && message ? (
          <AuthErrorMessage
            ref={alertRef}
            tone="warning"
            title="Email sending isn't connected yet"
          >
            <p>{message}</p>
            <p className="mt-2">
              Email{" "}
              <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
                {SITE.supportEmail}
              </a>{" "}
              if you need help in the meantime.
            </p>
          </AuthErrorMessage>
        ) : null}

        {status === "error" && message ? (
          <AuthErrorMessage ref={alertRef}>
            <p>{message}</p>
          </AuthErrorMessage>
        ) : null}

        <AuthInput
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

        <AuthSubmitButton
          loading={status === "sending"}
          loadingLabel="Sending…"
          disabled={remaining > 0}
        >
          {remaining > 0 ? `Resend in ${remaining}s` : "Resend verification email"}
        </AuthSubmitButton>

        {remaining > 0 ? (
          <p aria-live="polite" className="-mt-1 text-center text-sm text-body">
            Resending is rate limited. You can request another email in{" "}
            {remaining} second{remaining === 1 ? "" : "s"}.
          </p>
        ) : null}
      </form>

      <div className="flex flex-col gap-2 border-t border-line pt-5 text-center">
        <Link
          href="/login"
          className="min-h-10 text-base font-medium text-violet transition-colors duration-150 hover:text-violet-hover"
        >
          Return to sign in
        </Link>
        <p className="text-sm text-body">
          Wrong address?{" "}
          <Link href="/signup" className="zy-link">
            Create a new account
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
