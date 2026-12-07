"use client";

import { ButtonLink } from "@/components/ui/Button";
import { useMobileNav } from "./mobile-nav";

/**
 * The mobile sheet's calls to action.
 *
 * A client component because each button closes the sheet when it is
 * followed. Which buttons exist is decided on the server, where the session
 * can be read.
 */
export function MobileHeaderActions({ signedIn }: { signedIn: boolean }) {
  const close = useMobileNav();

  if (signedIn) {
    return (
      <ButtonLink
        href="/dashboard"
        size="lg"
        className="w-full"
        onClick={close}
      >
        Go to dashboard
      </ButtonLink>
    );
  }

  return (
    <>
      <ButtonLink href="/signup" size="lg" className="w-full" onClick={close}>
        Get started
      </ButtonLink>
      <ButtonLink
        href="/login"
        variant="secondary"
        size="lg"
        className="w-full"
        onClick={close}
      >
        Log in
      </ButtonLink>
    </>
  );
}
