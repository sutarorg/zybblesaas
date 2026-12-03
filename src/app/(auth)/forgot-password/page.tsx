import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { ForgotPasswordForm } from "@/components/auth/forms/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot your password",
  description: "Request a link to reset your Zybble password.",
  alternates: { canonical: "/forgot-password" },
};

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter the email address on the account. If it matches one, we'll send a link that lets you set a new password."
      footer={
        <p className="text-center">
          Remembered it?{" "}
          <Link href="/login" className="font-medium text-violet hover:text-violet-hover">
            Back to sign in
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
