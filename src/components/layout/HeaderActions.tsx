import { isSignedIn } from "@/lib/auth/session";
import { ButtonLink } from "@/components/ui/Button";
import { MobileHeaderActions } from "./MobileHeaderActions";

/**
 * The header's call to action, decided by whether the visitor is signed in.
 *
 * A signed-in visitor was being invited to create a second account on every
 * page of the site. Telling them apart needs the session, and reading the
 * session makes a component request-time — which under Cache Components has
 * to happen inside a Suspense boundary or the whole page stops being
 * static. So the header stays in the static shell and these are handed to it
 * as slots: the logo and the links are prerendered, and only the button
 * arrives with the response.
 *
 * `isSignedIn` is cached per request, so these two slots — and any other
 * part of the page that asks — share one session read.
 */

/** Desktop: one button. */
export async function HeaderAction() {
  return (await isSignedIn()) ? (
    <ButtonLink href="/dashboard" size="sm" className="font-bold">
      Dashboard
    </ButtonLink>
  ) : (
    <ButtonLink href="/signup" size="sm" className="font-bold">
      Get started
    </ButtonLink>
  );
}

/** Mobile sheet: the buttons, rendered on the client so they can close it. */
export async function HeaderMobileActions() {
  return <MobileHeaderActions signedIn={await isSignedIn()} />;
}
