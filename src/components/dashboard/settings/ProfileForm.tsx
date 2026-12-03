"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { dashboardActions } from "@/lib/dashboard/actions";
import { formatDate } from "@/lib/dashboard/format";
import { profileSchema } from "@/lib/dashboard/schemas";
import type { Account, Query } from "@/lib/dashboard/types";
import { Panel, PanelHeading, Skeleton } from "../Primitives";
import { Alert, Check, Mail, ShieldCheck, Spinner, User } from "@/components/ui/Icons";

/**
 * Profile editing.
 *
 * Fields are populated from the signed-in account only. With no session
 * there is nothing to populate, so the inputs start empty and the page says
 * why rather than showing a placeholder name that looks like data.
 */
export function ProfileForm({ account }: { account: Query<Account> }) {
  const data = account.state === "ready" ? account.data : null;

  const [fullName, setFullName] = useState(data?.fullName ?? "");
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<
    | { phase: "idle" }
    | { phase: "saving" }
    | { phase: "message"; tone: "success" | "warning" | "error"; message: string }
  >({ phase: "idle" });

  const validate = (value: string) => {
    const parsed = profileSchema.safeParse({ fullName: value });
    return parsed.success
      ? null
      : (parsed.error.issues[0]?.message ?? "Check this field.");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);

    const message = validate(fullName);
    setError(message);
    if (message) return;

    setStatus({ phase: "saving" });
    const outcome = await dashboardActions.updateProfile();
    if (outcome.status === "ok") {
      setStatus({
        phase: "message",
        tone: "success",
        message: "Your profile has been saved.",
      });
      return;
    }
    setStatus({
      phase: "message",
      tone: outcome.status === "unavailable" ? "warning" : "error",
      message: outcome.message,
    });
  };

  if (account.state === "loading") {
    return (
      <Panel>
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-5 h-11 w-full" />
        <Skeleton className="mt-4 h-11 w-full" />
        <Skeleton className="mt-6 h-11 w-36 rounded-pill" />
      </Panel>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Panel>
        <PanelHeading
          title="Your details"
          description="The name shown in this workspace. It is not published anywhere."
        />

        <div className="mb-6 flex items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-pill bg-violet-light text-violet">
            <User className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="text-base font-medium text-ink">
              {data?.fullName ?? "Not signed in"}
            </p>
            <p className="truncate text-sm text-muted">
              {data
                ? `Member since ${formatDate(data.createdAt)}`
                : "Sign in to load your profile."}
            </p>
          </div>
        </div>

        <form onSubmit={submit} noValidate>
          <label
            htmlFor="profile-name"
            className="block text-base font-medium text-ink"
          >
            Full name
          </label>
          <input
            id="profile-name"
            type="text"
            value={fullName}
            autoComplete="name"
            onChange={(event) => {
              setFullName(event.target.value);
              if (touched) setError(validate(event.target.value));
            }}
            onBlur={() => {
              if (!touched && fullName.length === 0) return;
              setTouched(true);
              setError(validate(fullName));
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "profile-name-error" : undefined}
            className={cn(
              "mt-2 h-11 w-full rounded-control border bg-white px-3.5 text-base text-ink transition-colors duration-150",
              "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
              error ? "border-error" : "border-line hover:border-line-strong",
            )}
          />
          {error ? (
            <p
              id="profile-name-error"
              role="alert"
              className="mt-2 text-sm text-error-ink"
            >
              {error}
            </p>
          ) : null}

          <label
            htmlFor="profile-email"
            className="mt-5 block text-base font-medium text-ink"
          >
            Email address
          </label>
          <div className="relative mt-2">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              id="profile-email"
              type="email"
              value={data?.email ?? ""}
              readOnly
              aria-describedby="profile-email-hint"
              className="h-11 w-full rounded-control border border-line bg-surface pl-10 pr-3.5 text-base text-body"
            />
          </div>
          <p id="profile-email-hint" className="mt-2 text-sm text-body">
            Changing the address on an account re-verifies it, so it is handled
            under{" "}
            <a href="/dashboard/settings/security" className="zy-link">
              Security
            </a>
            .
          </p>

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
            ) : null}
            Save changes
          </button>
        </form>
      </Panel>

      <Panel>
        <PanelHeading
          title="Email verification"
          description="A verified address is what password resets and receipts are sent to."
        />
        <div className="flex items-start gap-3 rounded-card bg-surface p-4">
          <ShieldCheck
            className={cn(
              "mt-0.5 size-4 shrink-0",
              data?.emailConfirmedAt ? "text-success-ink" : "text-muted",
            )}
          />
          <p className="text-base leading-relaxed text-body">
            {data?.emailConfirmedAt
              ? `Verified on ${formatDate(data.emailConfirmedAt)}.`
              : "Verification status is read from your account. With no account connected there is nothing to report — this will show the real status once you are signed in."}
          </p>
        </div>
      </Panel>
    </div>
  );
}
