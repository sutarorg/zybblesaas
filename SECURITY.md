# Security

What protects this application, what does not, and what still needs to be done
before it holds real customer data.

---

## 1. The security boundary

**The frontend is not the security boundary.** Every check below is enforced
in three places, in this order:

1. **The database** — Row Level Security and `SECURITY DEFINER` functions
   with restricted execute grants. A bug anywhere above cannot reach data the
   database refuses to hand over.
2. **The API** — every route handler authenticates the caller with
   `getUser()` and authorises the action before it touches anything.
3. **The interface** — hides what the caller cannot do. This is ergonomics.
   It prevents a mis-click and nothing else.

A hidden button is not access control. A component that does not render an
admin link does not stop someone calling the admin endpoint directly. The
tests in `tests/security.test.ts` assert the server-side checks, not the
visibility.

---

## 2. Authentication

| Concern | How it is handled |
| --- | --- |
| Session verification | `getUser()` revalidates the JWT against Supabase. `getSession()` is never used in server code — it decodes the cookie without verifying it, which is what CVE-2025-29927 made expensive. |
| Session storage | HttpOnly cookies via `@supabase/ssr`. No token in localStorage. |
| Route protection | `proxy.ts` refreshes the session and redirects unauthenticated visitors away from private pages. It is a redirect for convenience, **not** the authorization boundary — every route handler and server action checks again. |
| Sign-in failure copy | One message whether the address is unknown or the password is wrong. Distinguishing them is an account-enumeration oracle. |
| Password reset | Same outcome whether or not the address is registered. |
| Email verification | `verifyOtp` with `token_hash`, so links work from any device. PKCE codes are single-use and browser-bound. |
| Administrator registration | **There is no public admin sign-up.** No registration page, no request-access form, no self-service elevation. A role is granted on an existing account by an existing owner. |

---

## 3. Authorization

Roles live in `admin_roles`, written only by trusted server code with the
secret key. The table has **no user-writable policy**, so a customer cannot
grant themselves one through the very client that is supposed to be
restricted by it.

Two granularities, both real:

- `role` — the privilege tier: `user`, `admin`, `super_admin`. Gates entry.
- `operational_role` — `owner`, `finance`, `support`, `content`, `auditor`.
  What the administrator may do once inside.

`requireAdmin()` runs before any administrative query. `requireOwned()`
checks a row's `user_id` against the caller's before returning it, and reads
through the RLS-scoped client so a forgotten filter cannot leak another
customer's record.

**Ownership failures return 404, not 403.** Telling a caller "that record
exists but is not yours" discloses the existence of other customers' data.

---

## 4. Data protection

### Row Level Security

Enabled on every exposed table. The policies are in `db/migrations/0002`
through `0008` and are the subject of `tests/security.test.ts`.

| Table | Customer can | Administrator can |
| --- | --- | --- |
| `profiles` | read/update own | read all |
| `credit_accounts` | read own | read all |
| `credit_ledger` | read own | read all |
| `checkout_orders` | read own | read all |
| `projects`, `source_videos` | full CRUD on own | read all |
| `generations`, `clips`, `clip_assets` | read own | read all |
| `contact_submissions` | — | read all |
| `admin_audit_logs` | — | read only |
| `webhook_events`, `task_queue` | — | read only |
| `admin_roles` | read own | read all |

**No write policy exists on `credit_ledger`, `admin_audit_logs`,
`webhook_events`, `task_queue` or `admin_roles`.** Those tables are changed
by trusted server code or by PostgreSQL functions, never by a client.

### Append-only tables

`credit_ledger` and `admin_audit_logs` reject `UPDATE` and `DELETE` at the
trigger level. Corrections are new compensating rows. An audit trail that can
be edited is not an audit trail, and a ledger that can be rewritten makes
every balance unverifiable.

### Execution grants

The credit functions accept a `user_id` because webhooks and workers call
them on behalf of a customer when nobody is signed in. That would let any
customer move any other customer's credits **if they could execute them** —
so execution is granted to `service_role` only, and revoked from `anon` and
`authenticated`. See `db/migrations/0011`.

### Private media

Everything a customer uploads or receives lives in a **private** R2 bucket.
Access is by short-lived signed URL issued after an ownership check. There is
no permanent public path to private media, and `clip_assets` stores object
keys rather than URLs so a provider's temporary link can never end up
embedded in a customer-facing page.

Object keys are built server-side and prefixed with the authenticated user's
id. A key supplied by a client is never used — that is the difference between
"upload my file" and "overwrite someone else's".

---

## 5. Payments

- **Credits are granted by the webhook, never by a redirect.** A browser
  returning from checkout proves only that a browser arrived at a URL.
- **Signature verification** uses the Dodo SDK's `unwrap`, which implements
  the Standard Webhooks spec over `id.timestamp.body` with all three headers.
- **The amount, currency and product id are checked against the catalogue**
  before any credits move. A signed payment for the wrong product is refused
  and flagged, not reconciled automatically.
- **Idempotency is enforced in two places**: `webhook_events` unique on the
  provider event id, and `credit_ledger` unique on `purchase:<payment id>`. A
  duplicate webhook grants credits once.
- **No subscription tables, no recurring billing.** One-time purchases only.

---

## 6. Webhooks

### ClipSDK

- `Clipsdk-Signature` verified as HMAC-SHA256 of `"<t>.<raw body>"`, keyed
  with the **whole** secret including its `whsec_` prefix.
- Constant-time comparison via `timingSafeEqual`.
- Rejects a delivery more than 300 seconds from the server clock, which stops
  replaying captured requests.
- The raw body is read before any JSON parsing. Parsed-and-reserialised JSON
  does not match.
- `Idempotency-Key: <job id>:<outcome>` deduplicates retries.
- The handler persists and returns; it does not download video. Work runs in
  the queue.

### Dodo Payments

Standard Webhooks verification through the official SDK. The raw body and all
three `webhook-*` headers are required.

---

## 7. Rate limiting

Per-IP, in-memory, in `lib/authz`. **This is genuinely weaker than a shared
store** and is documented as such: it raises the cost of abuse on a single
instance and stops a trivially scripted flood, but it is not an abuse
prevention guarantee across a multi-instance deployment.

The durable protections are the stored `remote_ip` on each contact
submission (so a persistent abuser can be investigated), the provider's own
limits, and the fact that the contact form has no account behind it and no
value to a bot beyond nuisance.

A CAPTCHA is deliberately not used: it would put a third-party script on a
page that otherwise ships none.

---

## 8. Secrets

- Never committed. `.env.local` is ignored; `.env.example` holds no values.
- Never sent to the browser. The Supabase secret key is reachable only
  through `lib/supabase/admin.ts`, which no client component imports —
  enforced by the module graph, not by discipline.
- Never shown in the admin UI. Not even masked: a masked secret discloses
  that it exists, its prefix and part of its tail. The settings page lists
  key **names** and what each would give an attacker.
- **Supabase's new key model** (`sb_publishable_…` / `sb_secret_…`) is used
  rather than the legacy `anon` / `service_role` JWTs, which are deprecated
  for removal in early 2027. Those keys travel on the `apikey` header only —
  the client strips the `Authorization` header when it would carry the key,
  because the platform rejects that as an invalid JWT.

---

## 9. Injection and validation

- **Zod on every request body and query string**, at the route. Client-side
  validation is convenience; the server's is the control.
- **Parameterised queries** through Supabase. No string-built SQL.
- **The one filter built from user input** — the admin user search `ilike` —
  is escaped by stripping `%`, `_` and `\` from the term before it goes in,
  so it cannot become a pattern that matches everything.
- **Email templates escape** every user-supplied value before rendering.
- **Object keys are derived**, never accepted.

---

## 10. Transport and headers

Enforced by the hosting platform:

- HTTPS only. Webhook endpoints reject anything else.
- HSTS at the edge.
- No secrets in client bundles (see §8).

The application sets `noindex` on every private route and disallows them in
`robots.txt`, so an authenticated area cannot surface in a search index.

---

## 11. What is not yet protected

Named plainly rather than glossed over:

| Gap | Impact | Required action |
| --- | --- | --- |
| **No `middleware.ts` / `proxy.ts` session gate is deployed yet** | Private pages are reachable without a session until it is. | Add `proxy.ts` with a `getUser()` check and a redirect. See DEPLOYMENT.md. |
| **No shared rate-limit store** | The in-memory limiter resets per instance. | Move to a shared store when the deployment is multi-instance. |
| **No Content-Security-Policy** | A future XSS would have fewer barriers. | Add a CSP once the third-party scripts the product actually needs are known. |
| **Secrets are not yet stored in a secrets manager** | Environment variables are the only vault. | Move to the provider's secret manager before launch. |
| **No dependency scanning in CI** | A vulnerable transitive dependency would not be caught. | Add `npm audit` and a dependency scanner to the pipeline. |
| **Provider webhook replay is not rate-limited by event id** | An attacker with a valid signature could flood. | The signature check already blocks forgeries; add a per-event rate limit for defence in depth. |

---

## 12. Reporting a vulnerability

Report to the owner at the contact address on the site. Do not open a public
issue for anything that involves customer data, payments or credentials.
