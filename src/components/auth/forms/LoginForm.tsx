"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { authClient } from "@/lib/auth/client";
import { loginSchema, type LoginValues } from "@/lib/auth/schemas";
import { useAuthForm } from "@/lib/auth/useAuthForm";
import { Field } from "../Field";
import { FormStatus } from "../FormStatus";
import { PasswordField } from "../PasswordField";
import { authRequest } from "../request";
import { SubmitButton } from "../SubmitButton";

const LABELS: Record<string, string> = {
  email: "Email",
  password: "Password",
};

/**
 * Email and password. Two fields and one action.
 *
 * Validation is the shared Zod schema; the request goes through `authClient`,
 * which returns the same outcome for an unknown address and a wrong password
 * — the form never learns which, so it cannot leak it.
 *
 * On success the router is both pushed and refreshed: without the refresh,
 * Server Components that were rendered for a signed-out visitor stay on
 * screen until the next full load.
 */
export function LoginForm() {
  const id = useId();
  const router = useRouter();

  const form = useAuthForm({
    schema: loginSchema,
    initialValues: { email: "", password: "" } satisfies LoginValues,
    onSubmit: (values) => authRequest(() => authClient.signIn(values)),
    onSuccess: () => {
      router.push("/dashboard");
      router.refresh();
    },
  });

  const values = form.values as LoginValues;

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
        value={values.email}
        onChange={(event) => form.setValue("email", event.target.value)}
        onBlur={() => form.blurField("email")}
        error={form.fieldError("email")}
      />

      <PasswordField
        id={`${id}-password`}
        label="Password"
        autoComplete="current-password"
        value={values.password}
        onChange={(event) => form.setValue("password", event.target.value)}
        onBlur={() => form.blurField("password")}
        error={form.fieldError("password")}
        labelAction={
          <Link
            href="/forgot-password"
            className="rounded-sm text-base font-medium text-violet transition-colors duration-150 hover:text-violet-hover"
          >
            Forgot password?
          </Link>
        }
      />

      <SubmitButton loading={form.isSubmitting} loadingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
