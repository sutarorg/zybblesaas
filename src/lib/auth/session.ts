import { cache } from "react";
import { currentUser } from "@/lib/authz";

/**
 * Whether the visitor has a valid session.
 *
 * Telling a signed-in visitor apart from everyone else needs the session, and
 * reading the session makes a component request-time — which under Cache
 * Components has to happen inside a Suspense boundary or the whole page stops
 * being static. So every caller renders it as a slot: the page around it is
 * prerendered, and only the part that depends on who is looking arrives with
 * the response.
 *
 * `cache` makes every slot on a page — the header's button, each pack's call
 * to action — share one session read per request. It is used from server
 * components only.
 */
export const isSignedIn = cache(async (): Promise<boolean> => {
  const user = await currentUser().catch(() => null);
  return user !== null;
});
