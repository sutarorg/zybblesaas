/**
 * Where to go after signing in.
 *
 * `?next=` arrives from the address bar, so it is attacker-controlled: an
 * absolute URL, a protocol-relative `//host` or a `/\host` would turn the
 * sign-in form into an open redirect. Only a path inside this application is
 * accepted, and the sign-in and sign-up pages are excluded so a stale link
 * cannot bounce the visitor straight back here.
 */
export function safeNext(value: string | null): string {
  if (!value) return "/dashboard";
  if (!value.startsWith("/")) return "/dashboard";
  if (value.startsWith("//") || value.startsWith("/\\")) return "/dashboard";

  const path = value.split(/[?#]/)[0];
  if (path === "/login" || path === "/signup") return "/dashboard";

  return value;
}
