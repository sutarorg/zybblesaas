import type { Metadata } from "next";
import { AuthHeading, AuthSwitch } from "@/components/auth/AuthHeading";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { AuthSteps } from "@/components/auth/AuthSteps";
import { SignupForm } from "@/components/auth/forms/SignupForm";

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Create a Zybble account to start turning long videos into short clips.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <>
      <div className="w-full max-w-[30rem]">
        <AuthHeading
          eyebrow="Create account"
          title="Create your account."
          lede="One account, no subscription. Credits are bought separately when you're ready."
        />
        <AuthPanel className="mt-7">
          <SignupForm />
        </AuthPanel>
        <AuthSwitch
          prompt="Already have an account?"
          linkLabel="Sign in"
          href="/login"
        />
      </div>

      <AuthSteps />
    </>
  );
}
