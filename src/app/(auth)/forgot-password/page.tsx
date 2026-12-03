import type { Metadata } from "next";
import { AuthHeading, AuthSwitch } from "@/components/auth/AuthHeading";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { ForgotPasswordForm } from "@/components/auth/forms/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot your password",
  description: "Request a link to reset your Zybble password.",
  alternates: { canonical: "/forgot-password" },
};

export default function ForgotPasswordPage() {
  return (
    <div className="w-full max-w-[30rem]">
      <AuthHeading
        eyebrow="Password reset"
        title="Forgot your password?"
        lede="Enter the email address on the account. If it matches one, we'll send a link that lets you set a new password."
      />
      <AuthPanel className="mt-7">
        <ForgotPasswordForm />
      </AuthPanel>
      <AuthSwitch
        prompt="Remembered it?"
        linkLabel="Back to sign in"
        href="/login"
      />
    </div>
  );
}
