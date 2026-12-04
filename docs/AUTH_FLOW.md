# Zybble Authentication — Flow and Integration Contract

The authentication screens were rebuilt from scratch in December 2026. They
are a single centred column on the site canvas, built from the same tokens,
controls and icons as the rest of the site. The earlier two-panel layout,
its illustration and its components (`AuthLayout`, `AuthCard`, `AuthInput`,
`PasswordInput`, `PasswordStrength`, `AuthSubmitButton`, `AuthFormStatus`,
`AuthMessages`, `AuthCardSkeleton`, `CallbackClient`, `VerifyEmailClient`)
were deleted.

The backend is Supabase Auth through `@supabase/ssr`. **It is only reachable
when the environment is configured.** With the three public variables unset
every form validates and then says the service is not connected; it never
shows a success state.

---

## 1. Routes

| Route | Title | Rendering |
| --- | --- | --- |
| `/login` | Sign in | Server page, client form |
| `/signup` | Create your account | Server page, client form + `AuthSteps` |
| `/forgot-password` | Forgot your password | Server page, client form |
| `/reset-password` | Set a new password | Server page, client panel reading `?error=` |
| `/verify-email` | Verify your email | Server page, client panel reading `?email=` |
| `/auth/callback` | Verifying your link | Server page, client panel reading the query string |

Each page sets the title shown above; the root layout's template appends
`| Zybble`.

All six live in the `(auth)` route group and share
`components/auth/AuthShell.tsx` without a URL segment. The shell is the logo
and a "Back to home" link at the top, one vertically centred column, and a
thin footer (© 2026 Zybble, Terms, Privacy, Help center, Contact). There is no
site navigation and no artwork, so nothing competes with the form.

### Indexing

Every auth route carries `noindex, nofollow, nocache` from the group layout
and none appears in `sitemap.xml`. They are **not** blocked in `robots.txt`:
a crawler must be able to fetch a page to see its `noindex`, and a robots
block would hide the directive while still allowing bare URLs into the index.
`/auth/` *is* blocked, because the callback is transactional and its URLs
carry link tokens.

---

## 2. Components

| Component | Role |
| --- | --- |
| `AuthShell` | Page frame: logo, "Back to home", centred column, thin footer |
| `AuthHeading` | Optional status mark, `Eyebrow`, the single `h1`, the lede. `AuthSwitch` is the line under a form that links to the other one |
| `AuthPanel` | The `rounded-tile bg-surface` block a form or state sits in |
| `AuthSteps` | Upload / Generate / Download strip under the sign-up form |
| `Field` | Labelled input: white, 3.25 rem, 20 px text (1.25 rem, so iOS does not zoom), violet focus ring, error ring. The error replaces the hint and is wired through `aria-invalid` + `aria-describedby` |
| `PasswordField` | `Field` plus a real `<button>` toggle with `aria-pressed`, `aria-controls` and a polite live region |
| `PasswordMeter` | Four bars, a label and the `PASSWORD_RULES` list, scored by `lib/auth/password.ts`. Advises; it never blocks |
| `TermsCheckbox` | The accept-terms box. The Terms link opens the page without toggling the box |
| `SubmitButton` | Same height and colour as the site's `Button`. No chevron while disabled — a disabled button is reporting a wait, not offering to go |
| `Notice` | `error` / `warning` / `success` / `info` message, focusable through a ref |
| `FormStatus` | The submission-level message above a form's fields |
| `AuthStatus` | `StatusMark` (the icon in a tinted tile) and `AuthFallback`, the Suspense shell for panels that read the query string |
| `request.ts` | `authRequest()`: short-circuits to `not-implemented` when `AUTH_BACKEND.ready` is false, otherwise sends and normalises a thrown request into a network error |
| `forms/*` | `LoginForm`, `SignupForm`, `ForgotPasswordForm`, `ResetPasswordForm` |
| `VerifyEmailPanel`, `ResetPasswordPanel`, `CallbackPanel` | The three query-string panels |

Validation is quiet until a field is touched, and the error summary appears
only after a submit attempt, so validation never moves the page under the
cursor.

---

## 3. Flows

### Sign in

```
/login
  └─ validate (Zod: loginSchema)
      └─ authClient.signIn({ email, password })
          ├─ ok        → router.push("/dashboard") + router.refresh()
          ├─ error     → one generic message, never "no such account"
          └─ not-impl  → "Authentication isn't connected yet"
```

### Sign up

```
/signup
  └─ validate (signupSchema: name, email, password, confirm, terms)
      └─ authClient.signUp({ fullName, email, password })
          ├─ ok + requiresEmailVerification → /verify-email?email=…
          ├─ ok + session                   → /dashboard
          └─ not-impl                       → honest notice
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
                        └─ ok → "Password updated"
```

### Email verification

```
/signup → /verify-email?email=…
   (email) → /auth/callback?token_hash=…&type=signup
                ├─ verified → success state → continue
                └─ failed   → expired / invalid / already-used state
Resend  → authClient.resendVerification({ email })  — 60 s cooldown
```

The cooldown is per address, kept in `localStorage` through
`useSyncExternalStore` (`lib/auth/resendCooldown.ts`), so it survives a reload
and the button reads "Resend in Ns".

---

## 4. The callback, and why `token_hash` matters

`@supabase/ssr` uses the **PKCE flow** by default. The default
`{{ .ConfirmationURL }}` email template verifies on Supabase and returns to
the app with `?code=`, which `exchangeCodeForSession` can only redeem in the
browser that *started* the flow — because the code verifier lives in that
browser's storage. Open the email on a phone after signing up on a laptop and
it fails with a PKCE verifier error.

**The Supabase email templates must therefore link at:**

```
{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email
{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password
```

`verifyOtp({ token_hash, type })` is stateless and works from any device.
`CallbackInput` still carries `code`, and the handler keeps that branch for
OAuth and same-browser links.

Other properties of the flow that the UI accounts for:

- A PKCE auth code is **single use** and valid for roughly five minutes.
- Supabase reports failures on the query string as `error`, `error_code` and
  `error_description`. `CallbackPanel` maps those to expired / already-used /
  invalid without echoing the provider text.

### The callback states

| State | Trigger | Shown as |
| --- | --- | --- |
| Processing | `?code=` or `?token_hash=&type=` present | Spinner, "Verifying your link" |
| Verified | `completeCallback` returns `ok` | Success card, continue button |
| Expired | `error_description` contains "expired" | "This link has expired" + request a new one |
| Invalid token | `error_description` contains "invalid" / "denied" | "This link isn't valid" |
| Already used | `error_description` contains "already" / "used" | Warning tone, "you can sign in now" |
| Missing code | no recognised parameter | "This page needs an email link" |
| Unexpected | any other outcome | "Something went wrong", eyebrow "Verification failed", no provider detail |

A verified `recovery` link continues to `/reset-password`; anything else
continues to `safeNextPath(next)`.

---

## 5. Security decisions

| Decision | Why |
| --- | --- |
| One generic sign-in error | `invalid_credentials` reads identically for an unknown email and a wrong password. Separate messages are an account-enumeration oracle. |
| Reset confirmation is enumeration-safe | "If an account exists for <email>…", shown identically either way. `requestPasswordReset` resolves `ok` even when Supabase errors on an unknown address. |
| Resend is enumeration-safe | Same wording, same outcome regardless of whether the account exists. |
| No raw provider errors | Everything the user sees comes from `AUTH_ERROR_MESSAGES`. Supabase strings leak internals and sometimes existence. |
| Passwords masked by default | Revealing is always an explicit, announced action (`aria-pressed` + live region). |
| No secrets in client code | Only the Supabase URL and publishable key may reach the browser. `lib/env.ts` exposes `publicEnv()` with nothing else. |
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

> **Mirror the minimum in the Supabase dashboard** (Authentication →
> Providers → Email → Minimum password length) and enable the
> HaveIBeenPwned check. A client rule the server does not enforce is
> decoration.

---

## 6. Deliberate omissions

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

### No proxy, and where the gate is instead

There is still no `middleware.ts` or `proxy.ts`. The dashboard is guarded in
`app/(dashboard)/layout.tsx`: `AuthenticatedShell` resolves the session with
`currentUser()` — `getUser()`, which revalidates the token — inside a Suspense
boundary, and renders `SignInRequired` when there is none. Route handlers and
server actions do not rely on that: each calls `requireUser()`,
`requireActiveUser()` or `requireAdmin()` from `lib/authz`, which is the
authorization boundary.

A proxy would still be worth adding for one thing: refreshing the session
cookie before a server component reads it. If one is added, use
`@supabase/ssr`'s `createServerClient`, call `getUser()` (or `getClaims()`)
**immediately** after constructing the client with nothing in between, and
return the same response object the cookie helpers wrote to — creating a
fresh `NextResponse.next()` drops the refreshed cookies.

---

## 7. Environment

| Variable | Used by |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Canonical URLs, and the redirect target the auth client puts in email links |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server Supabase clients |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server Supabase clients |

`publicEnv()` in `lib/env.ts` reads the three names as full literals, because
a bundler only substitutes `process.env.NEXT_PUBLIC_FOO` written out in full.
A computed lookup such as `process.env[name]` is left alone and reads the
browser's empty `process` shim, which used to make `publicEnv()` throw in
client components even when the variables were set — and with it, the
browser's Supabase client was never created.

### Supabase setup checklist

1. Set the three public variables. The service role key must never be
   referenced from `src/components` or any `"use client"` module.
2. Update the email templates to the `token_hash` URLs in §4, and add the
   callback URL to Authentication → URL Configuration → Redirect URLs.
3. Set the minimum password length to match `MIN_LENGTH`.
4. Validate on the server too — reuse the Zod schemas from
   `lib/auth/schemas.ts`.
5. After a successful sign-in, `router.push()` **and** `router.refresh()` —
   without the refresh, Server Components still render the signed-out view.

---

## 8. The integration contract

`lib/auth/types.ts` defines it; `lib/auth/client.ts` implements it.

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
  | { status: "not-implemented"; message: string };   // unconfigured only
```

Every component handles all three branches, so nothing in the UI changes when
the backend arrives or goes away.

---

## 9. Verification

The harness is not committed. It was run against the dev server with a
stubbed provider (Playwright intercepting `/auth/v1/**`) and against an
unconfigured server.

- **Layout** — all eight route variants at 1440×900 and 390×844: one `h1`,
  no horizontal overflow, no console errors.
- **Unconfigured server** — 28 checks: validation, the error summary and its
  focus, the password toggle and `aria-pressed`, the Terms link and box,
  enumeration-safe copy, the not-configured notice on every form, the three
  callback error mappings, and that no form claims success.
- **Stubbed provider** — 42 checks: sign-in failure and success, sign-up with
  and without a session, the forgot-password confirmation and its single
  `/recover` call with the right `redirect_to`, password update, resend and
  its cooldown, and the callback verified, recovery and expired states.
