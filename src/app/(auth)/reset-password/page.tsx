import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFallback } from "@/components/auth/AuthStatus";
import { ResetPasswordPanel } from "@/components/auth/ResetPasswordPanel";

export const metadata: Metadata = {
  title: "Set a new password",
  description: "Choose a new password for your Zybble account.",
  alternates: { canonical: "/reset-password" },
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthFallback />}>
      <ResetPasswordPanel />
    </Suspense>
  );
}
