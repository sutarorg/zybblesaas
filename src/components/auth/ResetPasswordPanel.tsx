"use client";

import { useSearchParams } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Icons";
import { AuthHeading, AuthSwitch } from "./AuthHeading";
import { AuthPanel } from "./AuthPanel";
import { StatusMark } from "./AuthStatus";
import { ResetPasswordForm } from "./forms/ResetPasswordForm";

/**
 * The reset form, or an explanation of why it cannot work.
 *
 * A recovery link is verified on `/auth/callback`, which forwards here once a
 * session exists. When verification fails there, the user is sent on with
 * `?error=` so this page can say what happened instead of showing a form
 * that could only fail. Both states are reachable:
 *
 *   /reset-password                 the form
 *   /reset-password?error=expired   the dead-link state
 *
 * The query string is read on the client so the route stays a static shell;
 * these pages are noindex, so there is no search cost to that.
 */
export function ResetPasswordPanel() {
  const params = useSearchParams();
  const error = params.get("error");

  if (error) {
    const expired = error.toLowerCase().includes("expired");

    return (
      <div className="flex w-full max-w-[30rem] flex-col items-center">
        <AuthHeading
          icon={
            <StatusMark tone="error">
              <Alert className="size-5" />
            </StatusMark>
          }
          eyebrow="Link problem"
          title={
            expired
              ? "This reset link has expired"
              : "This reset link isn't valid"
          }
          lede={
            expired
              ? "Reset links are short-lived on purpose. Request a new one and it will arrive within a few minutes."
              : "The link may have been altered in transit or already used. Requesting a fresh one is the quickest fix."
          }
        />
        <div className="mt-7 flex w-full max-w-[22rem] flex-col gap-2.5">
          <ButtonLink
            href="/forgot-password"
            size="lg"
            className="w-full"
            withArrow
          >
            Request a new link
          </ButtonLink>
          <ButtonLink
            href="/login"
            variant="secondary"
            size="lg"
            className="w-full"
          >
            Back to sign in
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[30rem]">
      <AuthHeading
        eyebrow="Password reset"
        title="Set a new password."
        lede="Choose something you haven't used on this account before. You'll use it the next time you sign in."
      />
      <AuthPanel className="mt-7">
        <ResetPasswordForm />
      </AuthPanel>
      <AuthSwitch
        prompt="Didn't mean to reset?"
        linkLabel="Back to sign in"
        href="/login"
      />
    </div>
  );
}
