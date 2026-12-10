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
| `GoogleAuthButton` | "Continue with Google". A real `<button>` with three states — idle, starting (disabled, `aria-busy`, "Redirecting to Google…"), failed (our message under the button, linked by `aria-describedby`). `beforeStart` lets the sign-up form require the Terms box first; a ref stops a double click starting two flows |
| `AuthDivider` | The hairline "or" between Google and the email form. A real `separator`, so the two groups are distinguishable without seeing the line |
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

### Sign in with Google

```
/login or /signup
  └─ (sign-up only) the Terms box must be ticked; if it is not, the message
     appears under the button and focus moves to the box
  └─ authClient.signInWithGoogle({ next })
      ├─ not configured   → "Authentication isn't connected on this deployment"
      ├─ Google disabled  → "Google sign-in isn't enabled for this Zybble deployment"
      └─ ok               → the browser is already on its way to Google
   (Google) → Supabase → /auth/callback?code=…
      └─ completeCallback → ok, provider "google" → router.replace(next)
```

Things about this flow that are easy to get wrong:

- **`signInWithOAuth` does not contact Supabase.** It builds the
  authorisation URL and navigates, so a project with Google switched off
  fails only *after* the visitor has left the site, on a raw Supabase error
  page. The client therefore reads `GET {SUPABASE_URL}/auth/v1/settings`
  first — it is public, and the publishable key is enough — with a four
  second timeout. When the answer cannot be established (offline, a proxy, an
  unexpected body) the attempt proceeds and Supabase decides; an unknown
  answer is not a reason to refuse.
- **No scopes are requested.** Supabase asks Google for `email` and
  `profile` and nothing else. There is no Drive and no YouTube access.
- **`redirectTo` is `{NEXT_PUBLIC_APP_URL}/auth/callback`**, plus `?next=`
  only when `safeNext` accepts the path. Supabase echoes the whole query
  string back, so an unvalidated value here would be an open redirect on
  return.
- **The callback continues on its own for Google.** The visitor has already
  been through Google's consent screen; a "Continue" button would be a
  second confirmation with nothing to confirm. The success view is still
  rendered — announced, and there as a way through if the navigation is slow
  — but the router is sent on as soon as the session exists. Email links
  still stop at the button.
- **The sign-up Terms gate is in the browser only.** Nothing is recorded:
  there is no terms-acceptance column. See §6.

A new Google account is created by Supabase on first sign-in. Migration
`0015_profile_bootstrap.sql` creates its `profiles` and `credit_accounts`
rows from the `auth.users` insert, reading `raw_user_meta_data->>'full_name'`
— which GoTrue fills from the `name` claim in Google's OIDC token.

### Set password — an account that has none

An account created with Google has no password. The security page decides
which form to show from Supabase's own data (`lib/auth/methods.ts`), on the
server:

| Evidence | Meaning |
| --- | --- |
| an `email` identity, or `app_metadata.providers` containing `email` | The account has a password → **Change password** |
| `app_metadata.zybble_has_password === true` | Zybble created one through Set password → **Change password** |
| neither | No password is on record → **Set password** |

`user_metadata` is deliberately not evidence: the customer can write to it
from the browser with `updateUser({ data })`. `app_metadata.provider` is not
evidence either — it is the provider of the *latest* sign-in, so a customer
who registered with Google and then set a password still reads as "google".

```
/dashboard/settings/security
  └─ Set password: authClient.updatePassword({ password })
      └─ ok → POST /api/auth/password-state  (the marker)
          ├─ recorded   → the panel becomes Change password
          └─ not_recorded → "Your password was created … but we couldn't
                             record it" + "Record it now"
  └─ Change password: authClient.updatePassword({ password, currentPassword })
      ├─ reauthentication_required → a one-time code is emailed and a field
      │                              for it appears; it is sent as `nonce`
      ├─ current_password_incorrect / same_password → on the field
      └─ ok → "Your password has been changed."
```

Why the marker exists: adding a password to an OAuth account with
`updateUser({ password })` only creates an `email` identity when the project
runs with `GOTRUE_EXPERIMENTAL_CREATE_EMAIL_IDENTITY_ON_PASSWORD_SET_ENABLED`,
which is off by default. Without a record of its own, the page would offer
"Set password" for ever and — with "Require current password when updating"
switched on — every later attempt would be refused for a current password
the customer was never asked for.

`POST /api/auth/password-state` receives no password and no user id. It
resolves the account from the session with `getUser()`, accepts only
`{ "hasPassword": true }`, does nothing when a password is already on
record, and writes `app_metadata.zybble_has_password` with the secret key.
The marker is not a security boundary: a visitor who calls it without having
set a password only makes their own account ask them for a current password
they do not have.

The reverse gap cannot be closed. An account whose password was created
outside Zybble — by an administrator, or by a recovery link in an older build
— has no marker, and with the experimental flag off it has no email identity
either. Such an account looks Google-only; `passwordStateAmbiguous` says so,
the Set password form says what to do, and if Supabase answers
`current_password_required` the panel points at the reset link rather than
pretending the password was not created.

When the account's methods cannot be read at all, the panel pauses instead of
guessing: "set" could change a password without the old one, and "update"
would ask a Google-only customer for a password they have never had.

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
Google and same-browser links.

Google sign-in always takes the PKCE branch. The browser client redeems
`?code=` by itself while it initialises and then strips it from the address
bar, so `completeCallback` treats "a session exists and the code is gone" as
success rather than exchanging a second time — which would fail on a
verifier that has already been consumed.

Other properties of the flow that the UI accounts for:

- A PKCE auth code is **single use** and valid for roughly five minutes.
- Supabase reports failures as `error`, `error_code` and
  `error_description`, in the query string for the PKCE flow and in the
  fragment for the implicit one. The panel reads both.
- **`error=access_denied` means two different things.** Google sends it,
  with no `error_code`, when the consent screen is closed or refused —
  "cancelled". Supabase sends the same value for its own refusals (sign-ups
  disabled, a banned account, an address that belongs to someone else) and
  always adds an `error_code`; and it answers a dead *email link* with 403
  `otp_expired`, which its redirect turns into `access_denied` too. So the
  code is read first: `otp_expired` is a dead link, a code on `access_denied`
  is a refusal, and only a bare `access_denied` is called a cancellation.
- The provider's own `error_description` is never shown: it can name
  internals or say whether an address is registered.
- Where to continue is `resolveCallbackNext(next, type)` in
  `lib/auth/callback.ts`: `safeNextPath` rejects anything that is not a path
  inside this application, `safeNext` additionally refuses to send a
  signed-in visitor back to `/login` or `/signup`, and with nothing asked
  for a recovery link goes to `/reset-password` and everything else to
  `/dashboard`.

### The callback states

| State | Trigger | Shown as |
| --- | --- | --- |
| Processing | `?code=`, `?token_hash=&type=` or a fragment session | Spinner, "Verifying your link" |
| Verified | `completeCallback` returns `ok` for an email link | "Your email is verified", continue button |
| Recovery | `ok` with intent `recovery` | "Link verified", "Set a new password" |
| Signed in with Google | `ok` with provider `google` | "You're signed in", and the router continues by itself |
| Already signed in | opened directly with a session | "You're already signed in" |
| Link expired | `error_code=otp_expired`, or "expired" | "This link has expired" + request a new one |
| Link invalid | "invalid" / "denied" on a link failure | "This link isn't valid" |
| Link already used | "already been used" | Warning tone, "you can sign in now" |
| Link opened elsewhere | a `code_verifier` / `bad_code_verifier` code | "This link only works in the browser you started in" |
| Cancelled | bare `error=access_denied` | "Sign-in was cancelled" |
| Code expired / invalid | `flow_state_expired` / `flow_state_not_found` / `flow_state_already_used` / `bad_oauth_state` | "That sign-in took too long" / "That sign-in request isn't valid" |
| Google not enabled | `provider_disabled` | "Google sign-in isn't enabled" |
| Refused | `access_denied` with a code, or any other OAuth error | "That sign-in couldn't be completed" — names neither Google nor a link, because the same refusal arrives on either route |
| Missing code | no recognised parameter | "This page needs an email link" |
| Unexpected | any other outcome | "Something went wrong", eyebrow "Verification failed", no provider detail |

`FAILURES` in `CallbackPanel` is a `Record<AuthErrorCode, Failure>`, so a new
code in `lib/auth/types.ts` does not compile until it has copy here.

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
| Google asks for no extra scopes | `signInWithOAuth` is called with `redirectTo` only. Supabase requests `email` and `profile`; there is no Drive or YouTube access to revoke later. |
| Google `next` is validated before it leaves the site | Supabase echoes the whole query string back to the callback, so an unvalidated `?next=` would be an open redirect on return. |
| A disabled provider is reported before the visitor leaves | The SDK never reports a disabled provider; the public `/auth/v1/settings` endpoint is read first so the button can fail honestly. |
| Set password records its own marker | Nothing in Supabase's default data says a password exists on an OAuth account. The record is written by trusted server code only, and it decides which form the page shows — never whether anything is authorised. |
| The marker route takes no password and no user id | The account comes from the session cookie, and the strict schema rejects any other field. |
| A wrong current password is sent, not checked here | `current_password` travels with the request. Whether Supabase checks it depends on the project's setting; the form never claims to have checked it itself. |
| Sign out is a POST | A `GET` could be triggered by a prefetch or by an image on a third-party page, and signing a customer out because something else loaded a URL would be a real bug. |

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

### Google is the only social provider

`AUTH_BACKEND.socialProviders` is `["google"]`. The button is rendered on
both sign-in and sign-up; whether the Supabase project has the provider
enabled is checked when it is pressed (§3). Nothing else is offered: a
button that cannot complete a flow is worse than no button.

Google sign-in is not "sign in with Google *instead of* an account". The
account is the same Supabase user either way, and a Google-only account can
add a password later from the security page. An address that already belongs
to a password account is refused by Supabase rather than silently linked —
the default "Linking accounts" setting is off, and turning it on is a
decision about account takeover, not a convenience.

### No record of Terms acceptance for Google sign-ups

The sign-up form requires the Terms box before the Google flow starts, and
the email form requires it in the schema. Neither is recorded: there is no
terms-acceptance column in the database, and the Google flow leaves the site
before anything could be written. If acceptance has to be provable, it needs
a column and a migration, and the Google flow needs to carry the acceptance
through the redirect and write it server-side on the callback.

### The provider check is best-effort on self-hosted Supabase

The availability check in §3 sends an `apikey` header. GoTrue's default CORS
allow-list does not include it, so on a self-hosted instance with the default
configuration the browser refuses the request and the check returns "unknown"
— the attempt then proceeds and Supabase decides, which is the same outcome
as a network hiccup. Hosted Supabase allows the header. Moving the check to
the server would remove the dependency; it has not been done because the
failure mode is already harmless.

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

### Google sign-in setup

The code is complete; these are the steps that make it work. None of them
can be done from the repository.

**Google Cloud Console** (console.cloud.google.com)

1. Create a project, or pick the one Zybble already uses.
2. **APIs & Services → OAuth consent screen** (called *Audience* in the
   current console): choose **External**, fill in the app name, support
   email and developer contact, and add the scopes `…/auth/userinfo.email`
   and `…/auth/userinfo.profile`. While the app is in **Testing**, only
   addresses added under *Test users* can sign in; add your own. Publishing
   removes that limit, and a public app that requests only these two scopes
   does not need Google's verification review.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**
   → **Web application**. Name it "Zybble".
4. Under **Authorized JavaScript origins** add the Supabase project origin,
   `https://<project-ref>.supabase.co` — and the site origin too, for
   local testing. Under **Authorized redirect URIs** add exactly
   `https://<project-ref>.supabase.co/auth/v1/callback`. This is Supabase's
   callback, not the app's: Google must never redirect to
   `zybble.com/auth/callback` directly.
5. Copy the **Client ID** and **Client secret**. The secret is shown once.

**Supabase dashboard**

6. **Authentication → Sign In / Providers → Google**: switch it on, paste
   the Client ID and Client secret, and save. Leave "Skip nonce checks" off.
7. **Authentication → URL Configuration**: the Site URL is
   `https://zybble.com`, and **Redirect URLs** must contain
   `https://zybble.com/auth/callback` (a glob such as
   `https://zybble.com/auth/callback*` also works, and is needed only if
   `?next=` is to be echoed — it is, so add the glob). `redirect_to` must
   match the Site URL or an entry here, or Supabase falls back to the Site
   URL and the visitor lands on the home page instead of the callback.
   Add `http://localhost:3000/auth/callback*` for local development.
8. **Authentication → Sign In / Providers → Email**: two settings decide
   how the security page behaves.
   - **Require current password when updating** — recommended on. The
     Change password form sends `current_password` either way; with this on
     Supabase checks it. With it off the form still asks, and Supabase
     ignores the value.
   - **Secure password change** — when on, a password change from a session
     older than 24 hours needs a one-time code. The panel handles this: it
     emails the code and shows a field for it (§3).
9. **Authentication → Emails**: the templates must use the `token_hash` URLs
   in §4. The default `{{ .ConfirmationURL }}` works only in the browser
   that started the flow.

**Verify**

10. Sign up at `/signup` with the Terms box ticked, using "Continue with
    Google". A new account lands on `/dashboard`; a `profiles` row exists
    with the name from Google.
11. Open `/dashboard/settings/security`: the page shows **Set password**.
    Create one, sign out, and sign in with the email address and that
    password. The page now shows **Change password**.
12. Sign in with Google from a second browser, then press "Continue with
    Google" and close Google's consent screen: the callback says the
    sign-in was cancelled and nothing changes.

---

## 8. The integration contract

`lib/auth/types.ts` defines it; `lib/auth/client.ts` implements it.

```ts
interface AuthClient {
  signIn(input): Promise<AuthOutcome>;
  signUp(input): Promise<AuthOutcome<SignUpResult>>;
  requestPasswordReset(input): Promise<AuthOutcome>;
  updatePassword(input: PasswordUpdateInput): Promise<AuthOutcome>;
  signInWithGoogle(input: GoogleSignInInput): Promise<AuthOutcome>;
  requestReauthentication(): Promise<AuthOutcome>;
  resendVerification(input): Promise<AuthOutcome>;
  completeCallback(input: CallbackInput): Promise<AuthOutcome<CallbackResult>>;
  signedInUser(): Promise<{ id; email; provider } | null>;
}

type PasswordUpdateInput = {
  password: string;
  currentPassword?: string;   // sent as current_password, only when given
  nonce?: string;             // the one-time code from reauthenticate()
};
type GoogleSignInInput = { next?: string | null };
type CallbackResult = {
  intent: "signup" | "recovery" | "email_change" | "signin";
  next: string;               // already validated as an internal path
  provider: string | null;    // "google", "email", or unreadable
};

type AuthOutcome<T> =
  | { status: "ok"; data: T }
  | { status: "error"; code: AuthErrorCode; message: string }
  | { status: "not-implemented"; message: string };   // unconfigured only
```

`AuthErrorCode` has 23 values. Ten were added with Google sign-in and Set
password: `same_password`, `current_password_incorrect`,
`current_password_required`, `reauthentication_required`,
`reauthentication_invalid`, `code_expired`, `code_invalid`, `oauth_cancelled`,
`oauth_failed`, `provider_disabled`. Every `Record<AuthErrorCode, …>` — the
messages in `types.ts`, the failure copy in `CallbackPanel` — fails to
compile until each has an entry.

Every component handles all three branches, so nothing in the UI changes when
the backend arrives or goes away.

---

## 9. Verification

`npm test` covers the parts that can be decided without a provider:
`tests/auth-callback.test.ts` (where a link continues, what a provider error
means), `tests/auth-methods.test.ts` (which form the security page shows, for
every account shape), `tests/auth-client.test.ts` (which fields are sent,
which code each Supabase error becomes, the order the callback tries its
options in, and the no-enumeration guarantees), `tests/auth-password-state.test.ts`
(the marker route), `tests/google-auth-button.test.tsx`, `tests/callback-panel.test.tsx`
and `tests/security-panels.test.tsx`.

The harness for the visual pass is not committed. It was run against the dev
server with a stubbed provider (Playwright intercepting `/auth/v1/**`) and
against an unconfigured server.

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
