"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { authClient } from "@/lib/auth/client";
import {
  passwordModeFor,
  type AuthMethods,
  type PasswordMode,
} from "@/lib/auth/methods";
import { Field } from "@/components/auth/Field";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordMeter } from "@/components/auth/PasswordMeter";
import { dashboardActions } from "@/lib/dashboard/actions";
import { formatDate } from "@/lib/dashboard/format";
import {
  changePasswordSchema,
  setPasswordSchema,
} from "@/lib/dashboard/schemas";
import type { Account, Query } from "@/lib/dashboard/types";
import { Panel, PanelHeading, Skeleton } from "../Primitives";
import { ConfirmDialog } from "../ConfirmDialog";
import {
  Alert,
  Check,
  Lock,
  ShieldCheck,
  Spinner,
  Trash,
} from "@/components/ui/Icons";

/**
 * What the server knows about the account's sign-in methods, as the password
 * panel needs it.
 *
 * `unknown` is a real state, not a placeholder: when the account's methods
 * could not be read there is no safe form to show. Guessing "set" could ask
 * a customer who has a password for a new one without the old one; guessing
 * "update" would ask a Google-only customer for a current password they
 * have never had. The panel pauses instead.
 */
export type PasswordAccess =
  | { kind: "unknown" }
  | {
      kind: "known";
      mode: PasswordMode;
      /** The account can sign in with Google. */
      googleLinked: boolean;
      /**
       * No trusted record shows a password, but one created outside Zybble
       * cannot be ruled out. The Set form still works — it is the only
       * thing on offer — but it says what to do if Supabase disagrees.
       */
      ambiguous: boolean;
    };

export function SecurityPanels({
  account,
  authMethods,
}: {
  account: Query<Account>;
  authMethods: Query<AuthMethods>;
}) {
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
  const methods = authMethods.state === "ready" ? authMethods.data : null;
  const access: PasswordAccess = methods
    ? {
        kind: "known",
        mode: passwordModeFor(methods),
        googleLinked: methods.hasGoogle,
        ambiguous: methods.passwordStateAmbiguous,
      }
    : { kind: "unknown" };
  return (
    <div className="flex flex-col gap-5">
      <PasswordPanel access={access} email={data?.email} />
      <SessionPanel account={data} />
      <DeleteAccount />
    </div>
  );
}

/* --------------------------------------------------------------- password */
type Fields = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  /** The one-time code from `reauthenticate()`, once one has been sent. */
  code: string;
};
const EMPTY: Fields = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
  code: "",
};
type Status =
  | { phase: "idle" }
  | { phase: "saving" }
  | { phase: "sendingCode" }
  | { phase: "recording" }
  | {
      phase: "message";
      tone: "success" | "warning" | "error";
      message: string;
      /** The password exists but the server has no record of it yet. */
      unrecorded?: boolean;
    };

/**
 * One form for both password states.
 *
 * `mode` decides three things and nothing else: whether the Current password
 * field is shown, which schema validates the values, and what the button
 * says. The server page derives it from Supabase's own data
 * (`lib/auth/methods.ts`); this component never decides it from anything
 * the browser supplies.
 *
 *  - **set** — no password is on record. `updateUser({ password })` creates
 *    one through the customer's session, then the server is told to record
 *    it. That record is what turns this form into the next one.
 *  - **update** — a password exists. The current one is sent with the
 *    request as `current_password`. Whether Supabase checks it depends on
 *    the project's "Require current password when updating" setting; the
 *    form never claims to have checked it itself.
 *
 * A third case is handled rather than hidden: a project with "Secure
 * password change" on refuses a password change from a session older than
 * 24 hours until a one-time code is supplied. When Supabase asks for one,
 * the code is emailed and a field for it appears.
 */
function PasswordPanel({
  access,
  email,
}: {
  access: PasswordAccess;
  email?: string;
}) {
  const router = useRouter();
  const serverMode = access.kind === "known" ? access.mode : null;
  const [mode, setMode] = useState<PasswordMode>(serverMode ?? "update");
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>(
    {},
  );
  const [submitted, setSubmitted] = useState(false);
  const [codeRequested, setCodeRequested] = useState(false);
  const [status, setStatus] = useState<Status>({ phase: "idle" });

  // Follow the server when it reports a different mode than it last did.
  // Comparing against the last value, rather than assigning on every
  // refresh, means a stale read can never undo a change this panel has
  // already made.
  const lastServerMode = useRef(serverMode);
  useEffect(() => {
    if (serverMode === null || serverMode === lastServerMode.current) return;
    lastServerMode.current = serverMode;
    setMode(serverMode);
  }, [serverMode]);

  const collect = (candidate: Fields) => {
    const schema = mode === "set" ? setPasswordSchema : changePasswordSchema;
    const parsed = schema.safeParse(candidate);
    const found: Partial<Record<keyof Fields, string>> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Fields | undefined;
        if (key && !found[key]) found[key] = issue.message;
      }
    }
    if (codeRequested && !candidate.code.trim()) {
      found.code = "Enter the code we emailed you.";
    }
    return found;
  };
  const set = (key: keyof Fields) => (value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (submitted) setErrors(collect(next));
  };

  const clear = () => {
    setValues(EMPTY);
    setErrors({});
    setSubmitted(false);
    setCodeRequested(false);
  };

  /** Emails a fresh one-time code for a password change. */
  const sendCode = async () => {
    setStatus({ phase: "sendingCode" });
    let sent;
    try {
      sent = await authClient.requestReauthentication();
    } catch {
      setStatus({
        phase: "message",
        tone: "error",
        message:
          "We couldn't reach the server. Check your connection and try again.",
      });
      return;
    }
    if (sent.status !== "ok") {
      setStatus({
        phase: "message",
        tone: sent.status === "not-implemented" ? "warning" : "error",
        message: sent.message,
      });
      return;
    }
    setCodeRequested(true);
    setStatus({
      phase: "message",
      tone: "warning",
      message: `We emailed a one-time code to ${email ?? "your address"}. Enter it below and save again to confirm this change.`,
    });
  };

  /**
   * Tells the server the account now has a password created here.
   *
   * The password itself is already saved at this point. If the record cannot
   * be written, that is said plainly and offered again — it is never
   * reported as a failed password, and the form is paused until it is
   * recorded, because a second attempt would be refused by Supabase for a
   * current password this form never asked for.
   */
  const record = async () => {
    setStatus({ phase: "recording" });
    const recorded = await dashboardActions.recordPasswordCreated();
    // Re-read the account either way: the server is the source of truth for
    // the mode, and a refresh is what makes it stick across a reload.
    router.refresh();
    if (recorded.status === "ok") {
      setMode("update");
      setStatus({
        phase: "message",
        tone: "success",
        message: `Your password has been created. You can sign in with ${email ?? "your email address"} and this password.`,
      });
      return;
    }
    setStatus({
      phase: "message",
      tone: "warning",
      unrecorded: true,
      message:
        "Your password was created and you can sign in with it now, but we couldn't record it on your account yet. This page keeps showing Set password until it is recorded.",
    });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status.phase === "message" && status.unrecorded) return;
    setSubmitted(true);
    const found = collect(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus({ phase: "saving" });
    let outcome;
    try {
      outcome = await authClient.updatePassword({
        password: values.newPassword,
        // Sent only where there is a current password to send. Supabase
        // checks it when the project requires it; a Set password request
        // has none, and an empty value would be read as a wrong one.
        ...(mode === "update"
          ? { currentPassword: values.currentPassword }
          : {}),
        ...(values.code.trim() ? { nonce: values.code.trim() } : {}),
      });
    } catch {
      setStatus({
        phase: "message",
        tone: "error",
        message:
          "We couldn't reach the server. Check your connection and try again.",
      });
      return;
    }

    if (outcome.status === "ok") {
      clear();
      if (mode === "set") {
        await record();
        return;
      }
      router.refresh();
      setStatus({
        phase: "message",
        tone: "success",
        message: "Your password has been changed.",
      });
      return;
    }

    if (outcome.status === "error") {
      // Supabase wants a one-time code: this session is older than the
      // project allows. Ask for the code and let the customer retry.
      if (outcome.code === "reauthentication_required" && !values.code.trim()) {
        await sendCode();
        return;
      }
      // A wrong current password, or a new one that is the old one, belongs
      // on the field it is about.
      if (outcome.code === "current_password_incorrect" && mode === "update") {
        setErrors({ currentPassword: outcome.message });
        setStatus({ phase: "idle" });
        return;
      }
      if (outcome.code === "same_password" || outcome.code === "weak_password") {
        setErrors({ newPassword: outcome.message });
        setStatus({ phase: "idle" });
        return;
      }
      // The one case the Set form cannot satisfy: Supabase says a password
      // exists on an account Zybble has no record of one for. Creating a
      // second one is not possible, so the way through is a reset link,
      // which does not need the old password.
      if (outcome.code === "current_password_required" && mode === "set") {
        setStatus({
          phase: "message",
          tone: "warning",
          message:
            "This account already has a password that Zybble has no record of, so it cannot be replaced from here. Use Send a reset link below to choose a new one.",
        });
        return;
      }
    }
    setStatus({
      phase: "message",
      tone: outcome.status === "not-implemented" ? "warning" : "error",
      message: outcome.message,
    });
  };

  const busy =
    status.phase === "saving" ||
    status.phase === "sendingCode" ||
    status.phase === "recording";
  const unrecorded = status.phase === "message" && status.unrecorded === true;
  const setting = mode === "set";

  return (
    <Panel>
      <PanelHeading
        title={setting ? "Set password" : "Change password"}
        description={
          setting
            ? access.kind === "known" && access.googleLinked
              ? access.ambiguous
                ? "This account signs in with Google and Zybble has no password recorded for it. Add one and you can sign in with your email address too. If you set a password before and this page does not know about it, use the reset link below instead."
                : "This account signs in with Google and has no password on record. Add one and you can sign in with your email address too."
              : "This account has no password on record. Add one to sign in with your email address."
            : "Choose something long. Length protects an account far more than mixed symbols do."
        }
      />
      {access.kind === "unknown" ? (
        <p className="max-w-[60ch] text-base leading-relaxed text-body">
          We couldn&apos;t check which sign-in methods this account has, so
          password changes are paused rather than showing a form that might
          ask for the wrong thing. Refresh the page to try again.
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="max-w-[28rem]">
          {setting ? null : (
            <PasswordField
              label="Current password"
              id="current-password"
              name="currentPassword"
              autoComplete="current-password"
              value={values.currentPassword}
              onChange={(event) => set("currentPassword")(event.target.value)}
              error={errors.currentPassword}
            />
          )}
          <div className={cn(setting ? undefined : "mt-4")}>
            <PasswordField
              label={setting ? "Password" : "New password"}
              id="new-password"
              name="newPassword"
              autoComplete="new-password"
              value={values.newPassword}
              onChange={(event) => set("newPassword")(event.target.value)}
              error={errors.newPassword}
              aria-describedby="new-password-strength"
            />
            <PasswordMeter
              id="new-password-strength"
              password={values.newPassword}
              email={email}
            />
          </div>
          <div className="mt-4">
            <PasswordField
              label={setting ? "Confirm password" : "Confirm new password"}
              id="confirm-password"
              name="confirmPassword"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) => set("confirmPassword")(event.target.value)}
              error={errors.confirmPassword}
            />
          </div>
          {codeRequested ? (
            <div className="mt-4">
              <Field
                label="Verification code"
                id="verification-code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                value={values.code}
                onChange={(event) => set("code")(event.target.value)}
                error={errors.code}
              />
            </div>
          ) : null}
          {status.phase === "message" ? (
            <p
              role={status.tone === "success" ? "status" : "alert"}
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
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy || unrecorded}
              aria-busy={busy || undefined}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
            >
              {busy ? (
                <Spinner
                  className="size-4 animate-spin motion-reduce:animate-none"
                  strokeWidth={2}
                />
              ) : (
                <Lock className="size-4" />
              )}
              {setting ? "Set password" : "Update password"}
            </button>
            {unrecorded ? (
              <button
                type="button"
                onClick={() => void record()}
                className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
              >
                Record it now
              </button>
            ) : null}
            {codeRequested && !unrecorded ? (
              <button
                type="button"
                onClick={() => void sendCode()}
                disabled={status.phase === "sendingCode"}
                className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface disabled:pointer-events-none disabled:opacity-50"
              >
                Send a new code
              </button>
            ) : null}
          </div>
        </form>
      )}
      <p className="mt-5 max-w-[60ch] text-sm leading-relaxed text-body">
        {setting
          ? "Already have a password you don't remember?"
          : "Forgotten the current one?"}{" "}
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
      <div className="flex items-start gap-3 rounded-card bg-white p-4">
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
              <p className="mt-0.5">
                Account created {formatDate(account.createdAt)}.
              </p>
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
      {/*
        A real sign-out, not a link to the sign-in page. The session lives in
        cookies only a server response can clear, so this posts to the route
        that clears them; a link would show the sign-in form to someone who
        was still signed in. It is a form rather than a click handler so it
        works before JavaScript has loaded.
      */}
      <form action="/api/auth/signout" method="post" className="mt-5">
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
        >
          Sign out
        </button>
      </form>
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
        <ul className="flex flex-col gap-2.5 text-base leading-relaxed text-body">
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
          className="mt-6 inline-flex h-11 items-center gap-1.5 rounded-control border border-error/40 bg-white px-5 text-base font-medium text-error-ink transition-colors duration-150 hover:bg-error hover:text-white"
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
