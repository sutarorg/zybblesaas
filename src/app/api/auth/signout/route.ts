import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Signs the customer out and returns them to the sign-in page.
 *
 * A plain link cannot do this. The session lives in cookies that only a
 * server response can clear, so "Sign out" is a request to this route
 * rather than a navigation to `/login` — which would leave the visitor
 * still signed in while showing them the sign-in form.
 *
 * Only `POST` is accepted: a `GET` could be triggered by a prefetch or by
 * any image on a third-party page, and signing a customer out because
 * something else loaded a URL would be a real bug. The sidebar link posts
 * through a small form.
 */
export async function POST() {
  // Marks the handler as request-scoped under Cache Components.
  await connection();

  const supabase = await createClient();
  // Sign-out fails only when the session is already gone, which is the
  // outcome this route exists to produce.
  await supabase.auth.signOut().catch(() => undefined);

  // A relative `Location` is resolved by the browser against the page the
  // form was submitted from. An absolute URL built from the request would
  // carry whatever host the server saw, which behind a proxy is not always
  // the one the customer is using.
  return new Response(null, {
    status: 303,
    headers: { Location: "/login" },
  });
}
