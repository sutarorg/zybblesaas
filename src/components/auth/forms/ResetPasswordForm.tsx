"use client";

import { useId } from "react";
import { authClient } from "@/lib/auth/client";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/auth/schemas";
import { useAuthForm } from "@/lib/auth/useAuthForm";
import { ButtonLink } from "@/components/ui/Button";
import { FormStatus } from "../FormStatus";
import { Notice } from "../Notice";
import { PasswordField } from "../PasswordField";
import { PasswordMeter } from "../PasswordMeter";
import { authRequest } from "../request";
import { SubmitButton } from "../SubmitButton";

const LABELS: Record<string, string> = {
  password: "New password",
  confirmPassword: "Confirm password",
};

/**
 * Sets the new password, for a user who arrived here through a verified
 * recovery link.
 *
 * The update only works inside the session the link established, which is why
 * the page that owns this form shows a dead-link state instead of the form
 * when the link could not be verified.
 */
export function ResetPasswordForm() {
  const id = useId();

  const form = useAuthForm({
    schema: resetPasswordSchema,
    initialValues: {
      password: "",
      confirmPassword: "",
    } satisfies ResetPasswordValues,
    onSubmit: (values) =>
      authRequest(() => authClient.updatePassword({ password: values.password })),
  });

  const values = form.values as ResetPasswordValues;

  if (form.status === "success") {
    return (
      <div className="flex flex-col gap-5">
        <Notice tone="success" title="Password updated">
          <p>
            You can sign in with the new password now. Any other devices
            already signed in stay signed in — sign out from your account
            settings if you want to end those sessions.
          </p>
        </Notice>
        <ButtonLink href="/login" size="lg" className="w-full" withArrow>
          Go to sign in
        </ButtonLink>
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

      <div>
        <PasswordField
          id={`${id}-password`}
          label="New password"
          autoComplete="new-password"
          autoFocus
          value={values.password}
          onChange={(event) => form.setValue("password", event.target.value)}
          onBlur={() => form.blurField("password")}
          error={form.fieldError("password")}
          aria-describedby={`${id}-strength`}
        />
        <PasswordMeter id={`${id}-strength`} password={values.password} />
      </div>

      <PasswordField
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

      <SubmitButton loading={form.isSubmitting} loadingLabel="Updating…">
        Update password
      </SubmitButton>
    </form>
  );
}
