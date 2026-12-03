import type { Metadata } from "next";
import { AuthHeading, AuthSwitch } from "@/components/auth/AuthHeading";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { LoginForm } from "@/components/auth/forms/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Zybble account.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-[30rem]">
      <AuthHeading
        eyebrow="Sign in"
        title="Welcome back."
        lede="Sign in to pick up where you left off."
      />
      <AuthPanel className="mt-7">
        <LoginForm />
      </AuthPanel>
      <AuthSwitch
        prompt="New to Zybble?"
        linkLabel="Create an account"
        href="/signup"
      />
    </div>
  );
}
