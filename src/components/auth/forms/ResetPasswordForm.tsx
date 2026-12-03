"use client";

import Link from "next/link";
import { useId } from "react";
import { authClient } from "@/lib/auth/client";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/auth/schemas";
import { useAuthForm } from "@/lib/auth/useAuthForm";
import { PasswordInput } from "../PasswordInput";
import { PasswordStrength } from "../PasswordStrength";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { AuthFormStatus } from "../AuthFormStatus";
import { AuthSuccessMessage } from "../AuthMessages";

const LABELS: Record<string, string> = {
  password: "New password",
  confirmPassword: "Confirm password",
};

export function ResetPasswordForm() {
  const id = useId();

  const form = useAuthForm({
    schema: resetPasswordSchema,
    initialValues: {
      password: "",
      confirmPassword: "",
    } satisfies ResetPasswordValues,
    onSubmit: (values) =>
      authClient.updatePassword({ password: values.password }),
  });

  const values = form.values as ResetPasswordValues;

  if (form.status === "success") {
    return (
      <div className="flex flex-col gap-5">
        <AuthSuccessMessage title="Password updated">
          <p>
            You can sign in with the new password now. Any other devices
            already signed in stay signed in — sign out from your account
            settings if you want to end those sessions.
          </p>
        </AuthSuccessMessage>
        <Link
          href="/login"
          className="inline-flex h-12 w-full items-center justify-center rounded-pill bg-violet text-md font-medium text-white shadow-violet transition-colors duration-200 hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
        >
          Go to sign in
        </Link>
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

      <div>
        <PasswordInput
          id={`${id}-password`}
          label="New password"
          autoComplete="new-password"
          autoFocus
          value={values.password}
          onChange={(event) => form.setValue("password", event.target.value)}
          onBlur={() => form.blurField("password")}
          error={form.fieldError("password")}
        />
        <PasswordStrength password={values.password} id={`${id}-strength`} />
      </div>

      <PasswordInput
        id={`${id}-confirm`}
        label="Confirm password"
        autoComplete="new-password"
        value={values.confirmPassword}
        onChange={(event) =>
          form.setValue("confirmPassword", event.target.value)
        }
        onBlur={() => form.blurField("confirmPassword")}
        error={form.fieldError("confirmPassword")}
      />

      <AuthSubmitButton loading={form.isSubmitting} loadingLabel="Updating…">
        Update password
      </AuthSubmitButton>
    </form>
  );
}
