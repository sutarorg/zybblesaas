import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard, AuthStatusIcon } from "@/components/auth/AuthCard";
import { AuthCardSkeleton } from "@/components/auth/AuthCardSkeleton";
import { VerifyEmailClient } from "@/components/auth/VerifyEmailClient";
import { MailOpen } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Confirm your email address to finish setting up your Zybble account.",
  alternates: { canonical: "/verify-email" },
};

export default function VerifyEmailPage() {
  return (
    <AuthCard
      icon={
        <AuthStatusIcon tone="violet">
          <MailOpen className="size-5" />
        </AuthStatusIcon>
      }
      title="Verify your email."
      description="Your account exists but isn't active until the address is confirmed."
    >
      <Suspense fallback={<AuthCardSkeleton lines={1} />}>
        <VerifyEmailClient />
      </Suspense>
    </AuthCard>
  );
}
