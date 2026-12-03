"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthCard, AuthStatusIcon } from "./AuthCard";
import { ResetPasswordForm } from "./forms/ResetPasswordForm";
import { Alert } from "@/components/ui/Icons";

/**
 * Decides between the reset form and the dead-link state.
 *
 * Supabase's recovery flow sends the user to /auth/callback, which verifies
 * the token and forwards here. When verification fails, the callback
 * forwards with `?error=` so this page can explain it rather than showing a
 * form that cannot possibly work. Both states are reachable today:
 *
 *   /reset-password                   → the form
 *   /reset-password?error=expired     → the dead-link state
 *
 * Query parameters are read on the client so the page stays a static shell;
 * these routes are noindex, so there is no SEO cost.
 */
export function ResetPasswordPanel() {
  const params = useSearchParams();
  const error = params.get("error");

  if (error) {
    const expired = error.toLowerCase().includes("expired");

    return (
      <AuthCard
        align="center"
        icon={
          <AuthStatusIcon tone="error">
            <Alert className="size-5" />
          </AuthStatusIcon>
        }
        title={expired ? "This reset link has expired" : "This reset link isn't valid"}
        description={
          expired
            ? "Reset links are short-lived on purpose. Request a new one and it will arrive within a few minutes."
            : "The link may have been altered in transit or already used. Requesting a fresh one is the quickest fix."
        }
      >
        <div className="flex flex-col gap-2.5">
          <Link
            href="/forgot-password"
            className="inline-flex h-12 w-full items-center justify-center rounded-control bg-violet text-md font-medium text-white transition-colors duration-200 hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            Request a new link
          </Link>
          <Link
            href="/login"
            className="inline-flex h-12 w-full items-center justify-center rounded-control border border-line bg-white text-md font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            Back to sign in
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Set a new password."
      description="Choose something you haven't used on this account before. You'll use it the next time you sign in."
      footer={
        <p className="text-center">
          Didn&apos;t mean to reset?{" "}
          <Link href="/login" className="font-medium text-violet hover:text-violet-hover">
            Back to sign in
          </Link>
        </p>
      }
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}
