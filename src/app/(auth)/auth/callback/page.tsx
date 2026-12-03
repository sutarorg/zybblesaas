import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFallback } from "@/components/auth/AuthStatus";
import { CallbackPanel } from "@/components/auth/CallbackPanel";

/**
 * `/auth/callback` — the landing page for every email and OAuth link.
 *
 * It is a page rather than a route handler because this is where the
 * user-facing states live: verifying, verified, expired, invalid, opened
 * directly, and an unexpected failure. The client verifies the link and shows
 * whichever one applies.
 */
export const metadata: Metadata = {
  title: "Verifying your link",
  description: "Completing authentication.",
  alternates: { canonical: "/auth/callback" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<AuthFallback />}>
      <CallbackPanel />
    </Suspense>
  );
}
