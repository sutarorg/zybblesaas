import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/forms/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Zybble account.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back."
      description="Sign in to pick up where you left off."
      footer={
        <p className="text-center">
          New to Zybble?{" "}
          <Link href="/signup" className="font-medium text-violet hover:text-violet-hover">
            Create an account
          </Link>
        </p>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
