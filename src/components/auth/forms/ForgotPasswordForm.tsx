"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { authClient } from "@/lib/auth/client";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/auth/schemas";
import { useAuthForm } from "@/lib/auth/useAuthForm";
import { AuthInput } from "../AuthInput";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { AuthFormStatus } from "../AuthFormStatus";
import { AuthSuccessMessage } from "../AuthMessages";

const LABELS: Record<string, string> = { email: "Email" };

/**
 * Password reset request.
 *
 * **Account enumeration guard.** The confirmation never says whether the
 * address is registered. It is phrased as "if an account exists" and is shown
 * identically in both cases. Phase 6 must resolve `ok` from Supabase
 * regardless of whether the user exists — including when Supabase itself
 * returns an error for an unknown address.
 */
export function ForgotPasswordForm() {
  const id = useId();
  const [submittedEmail, setSubmittedEmail] = useState("");

  const form = useAuthForm({
    schema: forgotPasswordSchema,
    initialValues: { email: "" } satisfies ForgotPasswordValues,
    onSubmit: async (values) => {
      setSubmittedEmail(values.email);
      return authClient.requestPasswordReset(values);
    },
  });

  const values = form.values as ForgotPasswordValues;

  if (form.status === "success") {
    return (
      <div className="flex flex-col gap-5">
        <AuthSuccessMessage title="Check your inbox">
          <p>
            If an account exists for{" "}
            <strong className="font-medium text-ink">{submittedEmail}</strong>,
            we&apos;ve sent a link to reset the password. It expires after a
            short time, so use it soon.
          </p>
          <p className="mt-2">
            Nothing arrived? Check the spam folder, then try again — repeated
            requests are rate limited, so wait a minute between attempts.
          </p>
        </AuthSuccessMessage>

        <div className="flex flex-col gap-2.5">
          <Link
            href="/login"
            className="inline-flex h-12 w-full items-center justify-center rounded-control border border-line bg-white text-md font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          >
            Back to sign in
          </Link>
          <button
            type="button"
            onClick={form.reset}
            className="min-h-10 text-base text-body underline-offset-2 transition-colors duration-150 hover:text-ink hover:underline"
          >
            Use a different email address
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit} noValidate className="flex flex-col gap-5">
      <AuthFormStatus
        status={form.status}
        message={form.formMessage}
        summaryRef={form.summaryRef}
        invalidFields={form.invalidFields}
        errors={form.errors}
        fieldLabels={LABELS}
      />

      <AuthInput
        id={`${id}-email`}
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoFocus
        hint="The address you signed up with."
        value={values.email}
        onChange={(event) => form.setValue("email", event.target.value)}
        onBlur={() => form.blurField("email")}
        error={form.fieldError("email")}
      />

      <AuthSubmitButton loading={form.isSubmitting} loadingLabel="Sending…">
        Send reset link
      </AuthSubmitButton>
    </form>
  );
}
