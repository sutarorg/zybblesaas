import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  HeaderAction,
  HeaderMobileActions,
} from "@/components/layout/HeaderActions";
import { MobileHeaderActions } from "@/components/layout/MobileHeaderActions";

/**
 * Chrome for every public marketing page. Route groups do not affect URLs, so
 * `(marketing)/pricing/page.tsx` still serves `/pricing`.
 *
 * The header's call to action depends on the session, so it is wrapped in a
 * Suspense boundary: the pages stay static and prerendered, and the button
 * streams in with the response. The fallback holds the button's place rather
 * than showing "Get started" to someone who is already signed in — the
 * boundary resolves in well under a frame when there is no session.
 */
export default function MarketingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteHeader
        action={
          <Suspense
            fallback={
              <span aria-hidden="true" className="inline-block h-10 w-32" />
            }
          >
            <HeaderAction />
          </Suspense>
        }
        mobileActions={
          <Suspense fallback={<MobileHeaderActions signedIn={false} />}>
            <HeaderMobileActions />
          </Suspense>
        }
      />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </>
  );
}
