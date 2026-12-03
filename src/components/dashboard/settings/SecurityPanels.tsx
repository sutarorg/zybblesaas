"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { authClient } from "@/lib/auth/client";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { dashboardActions } from "@/lib/dashboard/actions";
import { formatDate } from "@/lib/dashboard/format";
import { changePasswordSchema } from "@/lib/dashboard/schemas";
import type { Account, Query } from "@/lib/dashboard/types";
import { Panel, PanelHeading, Skeleton } from "../Primitives";
import { ConfirmDialog } from "../ConfirmDialog";
import { Alert, Check, Lock, ShieldCheck, Spinner, Trash } from "@/components/ui/Icons";

type Fields = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const EMPTY: Fields = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export function SecurityPanels({ account }: { account: Query<Account> }) {
  const data = account.state === "ready" ? account.data : null;

  if (account.state === "loading") {
    return (
      <Panel>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-5 h-11 w-full" />
        <Skeleton className="mt-4 h-11 w-full" />
        <Skeleton className="mt-4 h-11 w-full" />
        <Skeleton className="mt-6 h-11 w-40 rounded-pill" />
      </Panel>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ChangePassword email={data?.email} />
      <SessionPanel account={data} />
      <DeleteAccount />
    </div>
  );
}

/* ------------------------------------------------------- change password */

function ChangePassword({ email }: { email?: string }) {
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<
    | { phase: "idle" }
    | { phase: "saving" }
    | { phase: "message"; tone: "success" | "warning" | "error"; message: string }
  >({ phase: "idle" });

  const set = (key: keyof Fields) => (value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (submitted) setErrors(collect(next));
  };

  const collect = (candidate: Fields) => {
    const parsed = changePasswordSchema.safeParse(candidate);
    if (parsed.success) return {};
    const found: Partial<Record<keyof Fields, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof Fields | undefined;
      if (key && !found[key]) found[key] = issue.message;
    }
    return found;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);

    const found = collect(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus({ phase: "saving" });
    const outcome = await authClient.updatePassword({
      password: values.newPassword,
    });

    if (outcome.status === "ok") {
      setValues(EMPTY);
      setSubmitted(false);
      setStatus({
        phase: "message",
        tone: "success",
        message:
          "Your password has been changed. Other devices stay signed in until their sessions expire.",
      });
      return;
    }

    setStatus({
      phase: "message",
      tone: outcome.status === "not-implemented" ? "warning" : "error",
      message: outcome.message,
    });
  };

  return (
    <Panel>
      <PanelHeading
        title="Change password"
        description="Choose something long. Length protects an account far more than mixed symbols do."
      />
      <form onSubmit={submit} noValidate className="max-w-[28rem]">
        <PasswordInput
          label="Current password"
          id="current-password"
          name="currentPassword"
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={(event) => set("currentPassword")(event.target.value)}
          error={errors.currentPassword}
        />

        <div className="mt-4">
          <PasswordInput
            label="New password"
            id="new-password"
            name="newPassword"
            autoComplete="new-password"
            value={values.newPassword}
            onChange={(event) => set("newPassword")(event.target.value)}
            error={errors.newPassword}
            aria-describedby="new-password-strength"
          />
          <PasswordStrength
            id="new-password-strength"
            password={values.newPassword}
            email={email}
          />
        </div>

        <div className="mt-4">
          <PasswordInput
            label="Confirm new password"
            id="confirm-password"
            name="confirmPassword"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(event) => set("confirmPassword")(event.target.value)}
            error={errors.confirmPassword}
          />
        </div>

        {status.phase === "message" ? (
          <p
            role="alert"
            className={cn(
              "mt-5 flex items-start gap-2 rounded-card border p-3.5 text-sm leading-relaxed text-ink",
              status.tone === "success" && "border-success/30 bg-success-soft",
              status.tone === "warning" && "border-warning/40 bg-warning-soft",
              status.tone === "error" && "border-error/35 bg-error-soft",
            )}
          >
            {status.tone === "success" ? (
              <Check className="mt-0.5 size-3.5 shrink-0 text-success-ink" />
            ) : (
              <Alert
                className={cn(
                  "mt-0.5 size-3.5 shrink-0",
                  status.tone === "warning" ? "text-warning" : "text-error",
                )}
              />
            )}
            {status.message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={status.phase === "saving"}
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-pill bg-violet px-5 text-base font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
        >
          {status.phase === "saving" ? (
            <Spinner
              className="size-4 animate-spin motion-reduce:animate-none"
              strokeWidth={2}
            />
          ) : (
            <Lock className="size-4" />
          )}
          Update password
        </button>
      </form>

      <p className="mt-5 max-w-[60ch] text-sm leading-relaxed text-body">
        Forgotten the current one?{" "}
        <Link href="/forgot-password" className="zy-link">
          Send a reset link
        </Link>{" "}
        instead — it does not require the old password.
      </p>
    </Panel>
  );
}

/* ---------------------------------------------------------------- session */

function SessionPanel({ account }: { account: Account | null }) {
  return (
    <Panel>
      <PanelHeading
        title="Sessions and sign-in"
        description="Where this account is currently signed in."
      />
      <div className="flex items-start gap-3 rounded-card bg-surface p-4">
        <ShieldCheck
          className={cn(
            "mt-0.5 size-4 shrink-0",
            account ? "text-success-ink" : "text-muted",
          )}
        />
        <div className="min-w-0 text-base leading-relaxed text-body">
          {account ? (
            <>
              <p className="font-medium text-ink">
                Signed in as {account.email}
              </p>
              <p className="mt-0.5">Account created {formatDate(account.createdAt)}.</p>
            </>
          ) : (
            <p>
              No session is active in this build. Session listing, device
              names and remote sign-out need the authentication backend, so
              nothing is shown here rather than an invented device list.
            </p>
          )}
        </div>
      </div>

      <Link
        href="/login"
        className="mt-5 inline-flex h-11 items-center justify-center rounded-pill border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:bg-surface"
      >
        Sign out
      </Link>
    </Panel>
  );
}

/* --------------------------------------------------------- delete account */

function DeleteAccount() {
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const remove = async () => {
    const outcome = await dashboardActions.deleteAccount();
    if (outcome.status === "ok") {
      setConfirming(false);
      return;
    }
    setResult({
      tone: outcome.status === "unavailable" ? "warning" : "error",
      message: outcome.message,
    });
  };

  return (
    <>
      <Panel tone="danger">
        <PanelHeading
          title="Delete your account"
          description="This is permanent. Read what it removes before you start."
        />

        <ul className="flex flex-col gap-2.5 rounded-card bg-error-soft p-4 text-base leading-relaxed text-body">
          {CONSEQUENCES.map((line) => (
            <li key={line} className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-[0.55rem] size-1 shrink-0 rounded-pill bg-error"
              />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <p className="mt-4 max-w-[68ch] text-sm leading-relaxed text-body">
          Payment records are kept for the period tax and accounting law
          requires, in line with the{" "}
          <Link href="/privacy" className="zy-link">
            privacy policy
          </Link>
          . Everything else is deleted. If you want a copy of your clips,
          download them before you start — they cannot be recovered
          afterwards.
        </p>

        <button
          type="button"
          onClick={() => {
            setResult(null);
            setConfirming(true);
          }}
          className="mt-6 inline-flex h-11 items-center gap-1.5 rounded-pill border border-error/40 bg-white px-5 text-base font-medium text-error-ink transition-colors duration-150 hover:bg-error hover:text-white"
        >
          <Trash className="size-4" />
          Delete my account
        </button>
      </Panel>

      <ConfirmDialog
        open={confirming}
        title="Delete your Zybble account?"
        intro="This cannot be undone, and support cannot restore it for you afterwards."
        consequences={CONSEQUENCES}
        confirmPhrase="DELETE MY ACCOUNT"
        confirmLabel="Delete everything"
        onCancel={() => setConfirming(false)}
        onConfirm={remove}
        result={result}
      />
    </>
  );
}

const CONSEQUENCES = [
  "Every uploaded source video is deleted from storage.",
  "Every clip, poster image, SRT and VTT file is deleted.",
  "Download links you have shared stop working immediately.",
  "Any generation still running is cancelled.",
  "Remaining credits are forfeited and are not refunded.",
  "Your email address is released, so it can be used to sign up again later.",
];
