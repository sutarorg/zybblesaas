"use client";

import Link from "next/link";
import { useId } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { signupSchema, type SignupValues } from "@/lib/auth/schemas";
import { useAuthForm } from "@/lib/auth/useAuthForm";
import { AuthInput } from "../AuthInput";
import { PasswordInput } from "../PasswordInput";
import { PasswordStrength } from "../PasswordStrength";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { AuthFormStatus } from "../AuthFormStatus";

const LABELS: Record<string, string> = {
  fullName: "Full name",
  email: "Email",
  password: "Password",
  confirmPassword: "Confirm password",
  acceptTerms: "Terms",
};

/**
 * Four fields and one checkbox — the shortest form that still collects a
 * display name and confirms the password.
 *
 * Confirm-password is kept because this flow has no "show what you typed"
 * safety net at the point of submission and a typo locks the user out of an
 * account they have not verified yet. It validates only once the field has
 * been touched, so it stays quiet while the user is still typing.
 */
export function SignupForm() {
  const id = useId();
  const router = useRouter();

  const form = useAuthForm({
    schema: signupSchema,
    initialValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    } satisfies SignupValues,
    onSubmit: (values) =>
      authClient.signUp({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      }),
    onSuccess: (result) => {
      // Only reachable once Phase 6 wires Supabase. Supabase returns a user
      // with no session when email confirmation is required.
      if (result.requiresEmailVerification) {
        router.push(`/verify-email?email=${encodeURIComponent(result.email)}`);
      } else {
        router.push("/");
      }
    },
  });

  const values = form.values as SignupValues;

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
        id={`${id}-name`}
        label="Full name"
        type="text"
        autoComplete="name"
        autoFocus
        value={values.fullName}
        onChange={(event) => form.setValue("fullName", event.target.value)}
        onBlur={() => form.blurField("fullName")}
        error={form.fieldError("fullName")}
      />

      <AuthInput
        id={`${id}-email`}
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        hint="We'll send a verification link here."
        value={values.email}
        onChange={(event) => form.setValue("email", event.target.value)}
        onBlur={() => form.blurField("email")}
        error={form.fieldError("email")}
      />

      <div>
        <PasswordInput
          id={`${id}-password`}
          label="Password"
          autoComplete="new-password"
          value={values.password}
          onChange={(event) => form.setValue("password", event.target.value)}
          onBlur={() => form.blurField("password")}
          error={form.fieldError("password")}
        />
        <PasswordStrength
          password={values.password}
          email={values.email}
          id={`${id}-strength`}
        />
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

      <div>
        <div className="flex items-start gap-2.5">
          <input
            id={`${id}-terms`}
            type="checkbox"
            checked={values.acceptTerms}
            onChange={(event) =>
              form.setValue("acceptTerms", event.target.checked)
            }
            onBlur={() => form.blurField("acceptTerms")}
            aria-invalid={form.fieldError("acceptTerms") ? true : undefined}
            aria-describedby={
              form.fieldError("acceptTerms") ? `${id}-terms-error` : undefined
            }
            className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-[0.3125rem] border border-line-strong accent-[var(--color-violet)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          />
          <label
            htmlFor={`${id}-terms`}
            className="cursor-pointer text-base leading-relaxed text-body"
          >
            I agree to the{" "}
            <Link href="/terms" className="zy-link">
              Terms
            </Link>{" "}
            and the{" "}
            <Link href="/privacy" className="zy-link">
              Privacy Policy
            </Link>
            .
          </label>
        </div>
        {form.fieldError("acceptTerms") ? (
          <p id={`${id}-terms-error`} className="mt-1.5 text-sm text-error-ink">
            {form.fieldError("acceptTerms")}
          </p>
        ) : null}
      </div>

      <AuthSubmitButton
        loading={form.isSubmitting}
        loadingLabel="Creating account…"
      >
        Create account
      </AuthSubmitButton>
    </form>
  );
}
