import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardSkeleton } from "@/components/auth/AuthCardSkeleton";
import { CallbackClient } from "@/components/auth/CallbackClient";

/**
 * `/auth/callback` — the landing page for every email and OAuth link.
 *
 * Built as a page rather than a route handler because this phase owns the
 * user-facing states: processing, verified, expired, invalid, missing code
 * and unexpected error. Phase 6 keeps this page and implements
 * `authClient.completeCallback`; if it later proves better to verify in a
 * Route Handler and redirect here only on failure, the states below are the
 * destinations it would redirect to.
 */
export const metadata: Metadata = {
  title: "Verifying your link",
  description: "Completing authentication.",
  alternates: { canonical: "/auth/callback" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<AuthCardSkeleton lines={1} />}>
      <CallbackClient />
    </Suspense>
  );
}
