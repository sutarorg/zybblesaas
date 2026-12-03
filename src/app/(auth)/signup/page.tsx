import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { SignupForm } from "@/components/auth/forms/SignupForm";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a Zybble account to start turning long videos into short clips.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <AuthCard
      title="Create your Zybble account."
      description="One account, no subscription. Credits are bought separately when you're ready."
      footer={
        <p className="text-center">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-violet hover:text-violet-hover">
            Sign in
          </Link>
        </p>
      }
    >
      <SignupForm />
    </AuthCard>
  );
}
