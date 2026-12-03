"use client";

import Link from "next/link";
import { useId } from "react";
import { authClient } from "@/lib/auth/client";
import { loginSchema, type LoginValues } from "@/lib/auth/schemas";
import { useAuthForm } from "@/lib/auth/useAuthForm";
import { AuthInput } from "../AuthInput";
import { PasswordInput } from "../PasswordInput";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { AuthFormStatus } from "../AuthFormStatus";

const LABELS: Record<string, string> = {
  email: "Email",
  password: "Password",
};

export function LoginForm() {
  const id = useId();

  const form = useAuthForm({
    schema: loginSchema,
    initialValues: { email: "", password: "" } satisfies LoginValues,
    onSubmit: (values) => authClient.signIn(values),
  });

  const values = form.values as LoginValues;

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
        value={values.email}
        onChange={(event) => form.setValue("email", event.target.value)}
        onBlur={() => form.blurField("email")}
        error={form.fieldError("email")}
      />

      <PasswordInput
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
            className="rounded-sm text-sm font-medium text-violet transition-colors duration-150 hover:text-violet-hover"
          >
            Forgot password?
          </Link>
        }
      />

      <AuthSubmitButton loading={form.isSubmitting} loadingLabel="Signing in…">
        Sign in
      </AuthSubmitButton>
    </form>
  );
}
