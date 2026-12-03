"use client";

import { useId, useState } from "react";
import { authClient } from "@/lib/auth/client";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/auth/schemas";
import { useAuthForm } from "@/lib/auth/useAuthForm";
import { ButtonLink } from "@/components/ui/Button";
import { Field } from "../Field";
import { FormStatus } from "../FormStatus";
import { Notice } from "../Notice";
import { authRequest } from "../request";
import { SubmitButton } from "../SubmitButton";

const LABELS: Record<string, string> = { email: "Email" };

/**
 * Asks for a password reset link.
 *
 * The confirmation never says whether the address is registered. "If an
 * account exists for …" is shown identically either way, and the request
 * resolves the same way either way, so this page cannot be used to find out
 * who has an account.
 */
export function ForgotPasswordForm() {
  const id = useId();
  const [submittedEmail, setSubmittedEmail] = useState("");

  const form = useAuthForm({
    schema: forgotPasswordSchema,
    initialValues: { email: "" } satisfies ForgotPasswordValues,
    onSubmit: (values) => {
      setSubmittedEmail(values.email);
      return authRequest(() => authClient.requestPasswordReset(values));
    },
  });

  const values = form.values as ForgotPasswordValues;

  if (form.status === "success") {
    return (
      <div className="flex flex-col gap-5">
        <Notice tone="success" title="Check your inbox">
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
        </Notice>

        <div className="flex flex-col items-center gap-1">
          <ButtonLink href="/login" variant="secondary" size="lg" className="w-full">
            Back to sign in
          </ButtonLink>
          <button
            type="button"
            onClick={form.reset}
            className="min-h-11 rounded-control px-2 text-base text-body underline-offset-2 transition-colors duration-150 hover:text-ink hover:underline"
          >
            Use a different email address
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit} noValidate className="flex flex-col gap-4">
      <FormStatus
        status={form.status}
        message={form.formMessage}
        summaryRef={form.summaryRef}
        invalidFields={form.invalidFields}
        errors={form.errors}
        fieldLabels={LABELS}
      />

      <Field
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

      <SubmitButton loading={form.isSubmitting} loadingLabel="Sending…">
        Send reset link
      </SubmitButton>
    </form>
  );
}
