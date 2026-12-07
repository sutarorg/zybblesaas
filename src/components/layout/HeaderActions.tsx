import { cache } from "react";
import { currentUser } from "@/lib/authz";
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
 * `cache` makes the two slots share one session read per request.
 */
const signedIn = cache(async (): Promise<boolean> => {
  const user = await currentUser().catch(() => null);
  return user !== null;
});

/** Desktop: one button. */
export async function HeaderAction() {
  return (await signedIn()) ? (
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
  return <MobileHeaderActions signedIn={await signedIn()} />;
}
