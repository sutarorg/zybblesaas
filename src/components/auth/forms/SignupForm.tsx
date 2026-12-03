"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { authClient } from "@/lib/auth/client";
import { signupSchema, type SignupValues } from "@/lib/auth/schemas";
import { useAuthForm } from "@/lib/auth/useAuthForm";
import { Field } from "../Field";
import { FormStatus } from "../FormStatus";
import { PasswordField } from "../PasswordField";
import { PasswordMeter } from "../PasswordMeter";
import { authRequest } from "../request";
import { SubmitButton } from "../SubmitButton";
import { TermsCheckbox } from "../TermsCheckbox";

const LABELS: Record<string, string> = {
  fullName: "Full name",
  email: "Email",
  password: "Password",
  confirmPassword: "Confirm password",
  acceptTerms: "Terms",
};

/**
 * Four fields, one checkbox, one action.
 *
 * The confirmation field stays. A typo in a password nobody can see locks
 * someone out of an account they have not verified yet, and the reset route
 * is the only way back in. It validates once it has been touched, so it is
 * quiet while the password is still being typed.
 *
 * Where the user goes next depends on what the provider says: a user with no
 * session means the address still has to be confirmed, so they are sent to
 * the verification screen with the address already filled in.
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
      authRequest(() =>
        authClient.signUp({
          fullName: values.fullName,
          email: values.email,
          password: values.password,
        }),
      ),
    onSuccess: (result) => {
      if (result.requiresEmailVerification) {
        router.push(`/verify-email?email=${encodeURIComponent(result.email)}`);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    },
  });

  const values = form.values as SignupValues;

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

      <Field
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
        <PasswordField
          id={`${id}-password`}
          label="Password"
          autoComplete="new-password"
          value={values.password}
          onChange={(event) => form.setValue("password", event.target.value)}
          onBlur={() => form.blurField("password")}
          error={form.fieldError("password")}
          aria-describedby={`${id}-strength`}
        />
        <PasswordMeter
          id={`${id}-strength`}
          password={values.password}
          email={values.email}
        />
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

      <TermsCheckbox
        id={`${id}-terms`}
        checked={values.acceptTerms}
        onChange={(event) => form.setValue("acceptTerms", event.target.checked)}
        onBlur={() => form.blurField("acceptTerms")}
        error={form.fieldError("acceptTerms")}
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
      </TermsCheckbox>

      <SubmitButton loading={form.isSubmitting} loadingLabel="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}
