# Zybble Authentication — Flow and Integration Contract

Phase 3 built the complete authentication frontend. **No authentication
backend is connected.** Every form validates fully and then reports honestly
that the request was not sent. Phase 6 implements the contract described here
against Supabase Auth.

---

## 1. Routes

| Route | Purpose | Rendering |
| --- | --- | --- |
| `/login` | Email + password sign-in | Static shell, client form |
| `/signup` | Account creation | Static shell, client form |
| `/forgot-password` | Request a reset link | Static shell, client form |
| `/reset-password` | Set a new password, or report a dead link | Static shell, client panel reading `?error=` |
| `/verify-email` | Explain verification, resend with cooldown | Static shell, client panel reading `?email=` |
| `/auth/callback` | Land every email and OAuth link; six states | Static shell, client panel reading the query string |

All six live in the `(auth)` route group, so they share
`components/auth/AuthLayout.tsx` without a URL segment. Marketing pages moved
into a parallel `(marketing)` group that owns the site header and footer —
**no public URL changed**, confirmed by comparing the build output before and
after.

### Indexing

Every auth route carries `noindex, nofollow, nocache` from the group layout
and none appears in `sitemap.xml`. They are **not** blocked in `robots.txt`:
a crawler must be able to fetch a page to see its `noindex`, and a robots
block would hide the directive while still allowing bare URLs into the index.
`/auth/` *is* blocked, because the callback is transactional and its URLs
carry link tokens.

---

## 2. Flows

### Sign in

```
/login
  └─ validate (Zod: loginSchema)
      └─ authClient.signIn({ email, password })
          ├─ ok        → Phase 6: router.push(next) + router.refresh()
          ├─ error     → one generic message, never "no such account"
          └─ not-impl  → "Authentication isn't connected yet"   ← today
```

### Sign up

```
/signup
  └─ validate (signupSchema: name, email, password, confirm, terms)
      └─ authClient.signUp({ fullName, email, password })
          ├─ ok + requiresEmailVerification → /verify-email?email=…
          ├─ ok                             → the app
          └─ not-impl                       → honest notice   ← today
```

Supabase returns `data.user` with `data.session === null` when email
confirmation is required. That is what sets `requiresEmailVerification`.

### Password reset

```
/forgot-password  →  authClient.requestPasswordReset({ email })
                        └─ ok → "If an account exists for <email>…"
   (email)        →  /auth/callback?token_hash=…&type=recovery&next=/reset-password
                        ├─ verified → /reset-password
                        └─ failed   → /reset-password?error=expired|invalid
/reset-password   →  authClient.updatePassword({ password })
```

### Email verification

```
/signup → /verify-email?email=…
   (email) → /auth/callback?token_hash=…&type=signup
                ├─ verified → success state → continue
                └─ failed   → expired / invalid / already-used state
Resend  → authClient.resendVerification({ email })  — 60s cooldown
```

---

## 3. The callback, and why `token_hash` matters

`@supabase/ssr` uses the **PKCE flow** by default. The default
`{{ .ConfirmationURL }}` email template verifies on Supabase and returns to
the app with `?code=`, which `exchangeCodeForSession` can only redeem in the
browser that *started* the flow — because the code verifier lives in that
browser's storage. Open the email on a phone after signing up on a laptop and
it fails with a PKCE verifier error.

**Phase 6 must therefore change the Supabase email templates** to link at:

```
{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email
{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password
```

`verifyOtp({ token_hash, type })` is stateless and works from any device.
`CallbackInput` still carries `code`, and the handler should keep that branch
for OAuth and same-browser links.

Other properties of the flow that the UI already accounts for:

- A PKCE auth code is **single use** and valid for roughly five minutes.
- Supabase reports failures on the query string as `error`, `error_code` and
  `error_description`. `CallbackPanel.classifyProviderError` maps those to
  expired / already-used / invalid without echoing the provider text.

### The six callback states

| State | Trigger today | Shown as |
| --- | --- | --- |
| Processing | `?code=` or `?token_hash=&type=` present | Spinner, "Verifying your link" |
| Verified | `completeCallback` returns `ok` | Success card, continue button |
| Expired | `error_description` contains "expired" | "This link has expired" + request a new one |
| Invalid token | `error_description` contains "invalid" / "denied" | "This link isn't valid" |
| Already used | `error_description` contains "already" / "used" | Warning tone, "you can sign in now" |
| Missing code | no recognised parameter | Warning tone, "Nothing to verify" |
| Unexpected | any other outcome | Generic message, no provider detail |

All of them are reachable from the query string today, so none is dead UI.

---

## 4. Security decisions

| Decision | Why |
| --- | --- |
| One generic sign-in error | `invalid_credentials` reads identically for an unknown email and a wrong password. Separate messages are an account-enumeration oracle. |
| Reset confirmation is enumeration-safe | "If an account exists for <email>…", shown identically either way. Phase 6 must resolve `ok` even when Supabase errors on an unknown address. |
| Resend is enumeration-safe | Same wording, same outcome regardless of whether the account exists. |
| No raw provider errors | Everything the user sees comes from `AUTH_ERROR_MESSAGES`. Supabase strings leak internals and sometimes existence. |
| Passwords masked by default | Revealing is always an explicit, announced action (`aria-pressed` + live region). |
| No secrets in client code | Only the Supabase URL and publishable/anon key may reach the browser. Asserted by a bundle scan in `qa/auth.mjs`. |
| `next` is validated | `safeNextPath` rejects anything not starting with `/`, plus `//` and `/\`, which browsers treat as protocol-relative. |
| Callback request is made once | `CallbackPanel` holds the in-flight promise in a ref rather than a "started" boolean, so a remount cannot double-redeem a single-use PKCE code. |

### Password policy

`lib/auth/password.ts`, following NIST SP 800-63B: length over composition.

- Minimum **8** characters.
- Maximum **72** — bcrypt, which Supabase uses, silently truncates past that.
- Advisory strength scoring: length bands, character variety, and penalties
  for keyboard runs, four-plus repeats, digits-only, a small common-password
  deny-list, and passwords built from the email's local part.
- Above the minimum the meter **advises** rather than blocks.

> **Phase 6 must mirror the minimum in the Supabase dashboard**
> (Authentication → Providers → Email → Minimum password length) and should
> enable the HaveIBeenPwned check. A client rule the server does not enforce
> is decoration.

---

## 5. Deliberate omissions

### No "Remember me"

`signInWithPassword` has no per-call session-duration option. Honouring a
checkbox means the server client varying the auth cookie's `maxAge` between a
session cookie and a persistent one — a backend decision that has not been
made. A checkbox that controls nothing is a lie about how the session
behaves, so the control is omitted. Tracked as
`AUTH_BACKEND.rememberMe = false`.

### No social sign-in

No OAuth provider is configured. Buttons that cannot complete a flow are
worse than no buttons. `AUTH_BACKEND.socialProviders` is empty; add providers
there and the decision can be revisited with real wiring.

### No middleware yet

There are no protected routes to guard. When the dashboard lands, add
`middleware.ts` using `@supabase/ssr`'s `createServerClient`, call
`getUser()` (or `getClaims()`) **immediately** after constructing the client
with nothing in between, and return the same response object the cookie
helpers wrote to — creating a fresh `NextResponse.next()` drops the refreshed
cookies.

---

## 6. The integration contract

`lib/auth/types.ts` defines it; `lib/auth/client.ts` implements the Phase 3
stub. Phase 6 replaces the method bodies only.

```ts
interface AuthClient {
  signIn(input): Promise<AuthOutcome>;
  signUp(input): Promise<AuthOutcome<SignUpResult>>;
  requestPasswordReset(input): Promise<AuthOutcome>;
  updatePassword(input): Promise<AuthOutcome>;
  resendVerification(input): Promise<AuthOutcome>;
  completeCallback(input): Promise<AuthOutcome<CallbackResult>>;
}

type AuthOutcome<T> =
  | { status: "ok"; data: T }
  | { status: "error"; code: AuthErrorCode; message: string }
  | { status: "not-implemented"; message: string };   // Phase 3 only
```

Every component already handles all three branches, so nothing in the UI
changes when the backend arrives.

### Phase 6 checklist

1. `npm install @supabase/supabase-js @supabase/ssr`.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and the publishable/anon key. The service
   role key must never be referenced from `src/components` or any `"use client"`
   module.
3. Create `lib/supabase/client.ts` (`createBrowserClient`) and
   `lib/supabase/server.ts` (`createServerClient` with the `cookies()`
   helpers and the `try/catch` around `setAll`).
4. Implement the six methods in `lib/auth/client.ts`, mapping provider errors
   to `AuthErrorCode`:
   - invalid login → `invalid_credentials`
   - `email_not_confirmed` → `email_not_confirmed`
   - `over_email_send_rate_limit` → `rate_limited`
   - expired / used / invalid link → the matching `link_*` code
5. Validate on the server too — reuse the Zod schemas from
   `lib/auth/schemas.ts` in the Server Actions.
6. Update the Supabase email templates to the `token_hash` URLs in §3, and
   add the callback URL to Authentication → URL Configuration → Redirect URLs.
7. Set the minimum password length to match `MIN_LENGTH`.
8. Set `AUTH_BACKEND.ready = true`.
9. After a successful sign-in, `router.push()` **and** `router.refresh()` —
   without the refresh, Server Components still render the signed-out view.

---

## 7. Verification (Phase 3)

`node qa/auth.mjs` — **70/70 passing**. Covers validation, the password
toggle, strength scoring against known-weak inputs, enumeration-safe copy,
all six callback states, keyboard reachability, cross-page navigation,
mobile reachability, and a bundle scan for secrets and hardcoded credentials.

Three assertions exist specifically to catch a regression into fake auth:

- `login: does not claim a successful sign-in`
- `signup: no account-created claim`
- `verify: no fake 'email sent' confirmation`
