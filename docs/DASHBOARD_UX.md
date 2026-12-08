# Dashboard UX

Phase 4. The authenticated customer application at `/dashboard` — thirteen
routes, one shell, no invented data.

Built on the Phase 1–3 system: the same tokens, the same `Button`/`Section`
primitives, the same `(group)` route convention, the same Zod validation
approach. Nothing in this phase introduces a second design language.

> **Updated 5 December 2026.** This is the Phase 4 record, when there was no
> backend. The backend phase and the upload rebuild have since changed three
> things, and the sections below describe what the application does now:
> the shell resolves a real session (§2), the upload workflow uploads and
> measures for real (§4), and the estimator lives in `lib/clipsdk/billing.ts`
> (§7). §1 is kept as written, as the record of the constraint that shaped
> the phase.
>
> The master implementation of 3–5 December rebuilt the rail (§2), the
> new-project form against the ClipSDK parameter model (§4), the upload
> failure states (§4), the support widget (§12) and the checkout (§13).
> Those sections describe the current application; the remaining sections
> are the Phase 4 record and are accurate where they have not been touched.

---

## 1. The constraint that shaped everything

There is no backend. No Supabase session, no R2 bucket, no ClipSDK key, no
Dodo Payments account. The brief is explicit that no mock data may be
invented — and equally explicit that the dashboard must look finished.

Those two requirements only reconcile one way: **the interface is real and
the data is honestly absent.**

| Decision | Why |
| --- | --- |
| Every read returns `{ state: "unavailable" }` | A page that renders zeroes is making a claim about an account that does not exist |
| Numeric stats render `—`, never `0` | `0 credits` is a statement of fact. `—` is the absence of one |
| One notice at the top of the shell, not thirteen hedges | The reason is structural, so it is explained once where it applies to everything below |
| Each page still renders its genuine empty state | The empty state is the first thing a real new customer sees, so it is the state most worth designing |
| Write actions validate fully, then report that nothing was sent | A disabled button teaches nothing. A button that validates your input and then tells you the truth teaches the whole flow |
| `?__state=` opens the loading/error branches in development only | Those branches must be reviewable without inventing a record. In a production build the parameter does nothing — asserted by `qa/dashboard.mjs` with `MODE=production` |

The notice reads, verbatim:

> **Interface preview — no account is connected.** Supabase, Cloudflare R2,
> ClipSDK, Dodo Payments are wired in the backend phase. Every screen below
> is the real interface showing its genuine empty state; no example projects,
> clips, jobs, payments or balances have been invented.

It is generated from `DASHBOARD_BACKEND.services`, so the service list cannot
go stale, and the whole band disappears when `DASHBOARD_BACKEND.ready` flips.

---

## 2. Shell

`components/dashboard/DashboardShell.tsx` wraps every route via
`app/(dashboard)/layout.tsx`.

```
┌────────────┬──────────────────────────────────────────┐
│  sidebar   │  top bar (64 px, sticky)                 │
│  256 px    ├──────────────────────────────────────────┤
│  (76 px    │  <main> — max-w-[92rem], 24–32 px gutter  │
│  collapsed)│                                          │
└────────────┴──────────────────────────────────────────┘
```

### Sidebar

| Property | Value |
| --- | --- |
| Expanded width | 256 px (`16rem`) |
| Collapsed width | 76 px (`4.75rem`), icons only, expand control on its own centred row |
| Below `lg` | Off-canvas drawer, 272 px (`17rem`), `-translate-x-full` when closed |
| Surface | dark: `--color-rail` `#0C1222`, with a 1 px `--color-rail-line` right border |
| Selected item | `bg-violet` + `text-white` + white icon, `rounded-control` |
| Resting item | `--color-rail-text` 15.3:1 and `--color-rail-muted` 7.2:1 on the rail — both clear WCAG AA |
| Icons | 18 px line icons from `ui/Icons.tsx`, never filled |

`AppSidebar` is shared by the customer dashboard and the admin application
and takes a `tone` of `light` or `dark`. The customer rail passes `dark`.
The tone is a set of tokens rather than a second component, so the two
applications cannot drift apart.

Order is fixed in `content/dashboard-nav.ts`:

```
Zybble ▸ Search (⌘K / Ctrl K)

WORKSPACE   Overview · Projects · New clips · Generations · Clips
ACCOUNT     Credits · Purchases · Settings

            Balance card (available credits, "12 held by running jobs", Top up)
            Help & Support
            QA Tester · qa@example.com
            Sign out
```

The balance card sits in the rail because that is where the reference puts
it and because a customer checking whether they can afford a job should not
have to navigate to find out. It links to `/dashboard/credits#top-up`.

**There is no admin group and no conditional admin link.** The structure does
not contain one, so an ordinary customer cannot be shown one by a logic bug.

The ⌘/Ctrl label is read with `useSyncExternalStore` rather than set from an
effect — the platform is a browser-only fact, the server snapshot is the Ctrl
label, and there is no cascading render.

### Top bar

Sidebar toggle (mobile only) · breadcrumb · search (mobile only) · credit
balance · profile.

**There is no notification bell.** There is no notification source, and a
bell that never rings is furniture that implies a feature. It is added in
the phase that produces something to notify about.

The credit chip shows the available balance, or `—` when it could not be
read, with an `sr-only` "Credit balance:" prefix so the em dash is announced
with context rather than as a stray character.

### Session, loading and sign-out

`app/(dashboard)/layout.tsx` renders `<Suspense fallback={<DashboardLoading />}>`
around `AuthenticatedShell`. The fallback is the static shell — "Loading your
workspace…" — and the session, the balance and the account are resolved at
request time inside it.

There is no proxy in front of the application, so `AuthenticatedShell` is
the one place that decides whether a visitor may see it. A signed-out
visitor gets `SignInRequired`, a sign-in panel, not a redirect: a redirect
thrown from inside the boundary cannot be prefetched, and someone following
a link to a project should be told what is happening rather than bounced.

The frame is `relative h-[100dvh] overflow-hidden` and the content column is
the only thing that scrolls. `relative` is load-bearing: visually hidden
controls are absolutely positioned, and without a positioned ancestor they
would be laid out against the page and stretch the document behind the
column.

**Sign out** is a POST form to `/api/auth/signout`, which clears the session
cookies and answers `303` with a relative `Location: /login`. A link to
`/login` would show the sign-in form while leaving the customer signed in.

### Drawer behaviour

- Opens from the hamburger; closes on the X, on Escape, on backdrop click.
- Body scroll locks while open and is restored on close.
- **Closes on navigation by adjusting state during render** (comparing the
  previous pathname), not in an effect — the pattern React documents for
  resetting state when a prop changes, and the one already used by
  `SiteHeader` in Phase 1.

### Collapse persistence

`localStorage["zybble.sidebar-collapsed"]`, read through
`useSyncExternalStore` with a server snapshot of `false`. No effect writes
state on mount, so there is no flash and no cascading render.

---

## 3. Routes

| Route | Purpose | Empty state |
| --- | --- | --- |
| `/dashboard` | Overview — 4 stats, recent generations, recent projects | "Your workspace starts here." / "Upload your first video and let Zybble find the moments worth sharing." |
| `/dashboard/projects` | Card grid, search + 4 sorts | "No projects yet." |
| `/dashboard/projects/new` | **New clips** — the upload workflow | n/a — it is the creation surface |
| `/dashboard/projects/[projectId]` | Source videos, generations, clips, settings, delete | Per-section |
| `/dashboard/generations` | Row list, search + status/project/date filters + 4 sorts | "No generations yet." |
| `/dashboard/generations/[generationId]` | Timeline, settings used, credits, clips, recovery | "This generation isn't available." |
| `/dashboard/clips` | Card gallery, grid/list switch, search + project/ratio filters | "No clips yet." |
| `/dashboard/clips/[clipId]` | Player, caption, transcript, downloads, re-render | "This clip isn't available." |
| `/dashboard/credits` | Balance, ledger, the six credit rules, packs | "No credit activity yet." |
| `/dashboard/purchases` | Payment table | "No purchases yet." |
| `/dashboard/settings` | Index + account summary | — |
| `/dashboard/settings/profile` | Name, email, verification status | — |
| `/dashboard/settings/security` | Password, sessions, account deletion | — |

Every route is Partial Prerender: the shell and the page heading are static,
and the session, the balance and the data stream inside `<Suspense>`. The
three detail routes also set `export const instant = false`, so `notFound()`
produces a real 404 rather than a soft one.

---

## 4. The upload workflow

The brief calls this "the most important customer workflow". It is one
scrolling page, not a wizard: every decision stays visible, and the cost
updates as the settings change.

```
1. Choose your source    file drop ⟷ link import
2. Name the project      optional
3. Generation settings   every range read from CLIPSDK
   ────────────────────────────────────────────────
   Estimated cost        sticky, right column, xl+
   Upload video  →  Generate Clips
```

### Source

**File.** Drag-and-drop or browse. On selection the browser reads the
duration and pixel dimensions from a local object URL, and the panel shows
an **estimated** cost from them. Choosing a file starts nothing. The sample
clip card names the file it is pricing.

**Upload video** then does three things, in this order:

1. `POST /api/uploads/presign` creates the project (or checks the one that
   was named) and the `source_videos` row, and returns a presigned PUT URL.
2. The browser PUTs the bytes straight to R2 with `XMLHttpRequest`, so
   progress is real and the transfer can be cancelled.
3. `POST /api/uploads/complete` checks that the object exists, is not empty
   and matches the declared size, then **measures it** — duration, frame
   size, frame rate, bitrate and codec, read from the head and tail of the
   file by `lib/storage/probe.ts`. The cost panel switches to **Measured**
   and is recalculated from those figures.

A failed step says which step failed and offers **Try again**. A retry
reuses the destination already issued for that file, so a failed transfer
does not create a second project or a second record.

Every failure is classified on the server, mapped to a title and a sentence
the customer can act on, and logged as one JSON line carrying a short
reference (`XXXX-XXXX`) that is also shown in the panel. The log line holds
allowlisted ids and the error's name, message, code and hint — never the
message body, the email address, a URL with a signature in it, or the
provider's `details`. The five classes are:

| Class | HTTP | What the customer is told |
| --- | --- | --- |
| `store_unavailable` | 503 | The workspace storage is not answering; try again shortly |
| `store_rejected` | 500 | The upload was refused; contact support with the reference |
| `record_conflict` | 409 | The file is already recorded; refresh and continue |
| `related_record_missing` | 409 | The project no longer exists; start again |
| `invalid_record` | 422 | The file's details were not accepted |

Transfer failures are classified by status: a network error, an expired link
(403), a file over the cap (413) and a provider 5xx each read differently.
The detail says "Nothing was charged" once — when the server's own sentence
already says it, the client does not add it again.

Only then does **Generate Clips** appear. Uploading costs nothing, and the
upload never starts a job.

Accepted formats, size cap and duration cap are all rendered from
`CLIPSDK.source`, so the copy cannot drift from the validator. That list is
the provider's: MP4, MOV, WebM and MKV. The upload endpoint reads the same
object, so what the browser offers and what the server will sign for cannot
drift apart either.

**Link.** Paste a link the provider can fetch: one of the fifteen platforms
it names (`URL_IMPORT.platforms`), or a direct link to an MP4, MOV, WebM or
MKV file. **Use this link** posts it to `POST /api/uploads/import`, which
checks it against that list on the server — HTTPS only, and no username and
password in the URL, because that would put the customer's credentials into
a request to a third party. Nothing is fetched at this point and nothing is
charged. **Use a different link** starts over.

The source panel then says the video "is fetched by the processing service
when the job starts", and the cost panel shows a **Maximum** rather than a
measurement — see *Cost*. A link the provider cannot fetch fails the job
and charges nothing; there is no retry, because the same link would fail the
same way.

The tab carries the rights notice with it: a public link is not permission
to use the recording.

### Settings

Every control's bounds come from `lib/dashboard/clipsdk.ts`, which records
the documented limits and the date they were verified (3 December 2026).
There are no hard-coded numbers in the form.

| Control | Range |
| --- | --- |
| Number of clips | slider, 1–20, default 5 |
| Clip length | two thumbs on one track, 10–90 s, default 20–60 s, ≥ 5 s apart |
| Aspect ratio | 9:16 · 4:5 · 1:1 · 16:9 |
| Framing | Follow the speaker · Centre crop · Full frame |
| Captions | on/off; eight presets and a Customize panel (font, position, size, words per line, keyword colour) |
| Bleep | on/off |
| Hook | on/off; five templates and a Customize panel |
| Quality | Standard · High (×1.5 on the hold) |
| Extras | Focus (0 / 500 credits), spoken language, and the part of the video to use |
| Steer the selection | free text, 500 characters, counted |

**Part of the video to use** is `first_seconds`: the whole video, or its first
10 minutes, 30 minutes, hour, 2 hours or 3 hours. Only that part is
transcribed and billed, so the estimate is measured on it, and it is only
offered for a recording longer than ten minutes. The provider requires it to
be at least as long as the shortest clip asked for, which the form's schema
enforces.

`toProviderRequest()` in `lib/clipsdk/request.ts` is the only place that
turns the form's `GenerationParams` into the provider's request, and the
orchestrator stores the parameters verbatim alongside it. A preset is sent
as a preset; a customised style is sent as the full style. There is no
second mapping to drift.

### Cost

Shown as an estimate before anything is uploaded, and again — measured —
after:

```
14 credits                              Measured
Source length        1 min
Priced on            Clip minutes
Held while running   16 credits
Your balance         123 credits
```

`estimateJob()` in `lib/clipsdk/billing.ts` produces the number, on the
screen and in `POST /api/generations`, so the figure the customer confirms
is the figure that is held. It is the larger of the source minutes and the
clip budget at the rate for this file, and never less than 1 credit.

**A linked video has no measurement.** `estimateLinkedJob()` prices it as
the most a job can cost: up to three hours of source at the higher
clip-minute rate, or the part `firstSeconds` asks for. The panel is labelled
**Maximum**, the row is **Hold** rather than **Estimate**, and the sentence
under the button reads "will be held; you are charged only for what is
processed". Settlement charges what the provider reports it processed and
releases the rest, so choosing the first ten minutes of a link holds 16
credits and a job that processed ten minutes is charged 10.

The whole of a linked video holds 185 credits, which is more than a typical
balance. The panel says so before the button is pressed and offers a top-up,
and choosing a part of the video lowers the hold. This is what holding the
maximum means; it is not a bug to be hidden.

**How this is calculated** is a closed disclosure next to the number: four
sentences stating that the provider bills on source length rather than clip
count, that starting a job holds rather than spends, that settlement uses
what ClipSDK confirms it processed, and that a failed or cancelled job
releases the whole hold. It is closed so that the action underneath stays in
view on a laptop screen.

The one action is unavailable until it can be taken, with the reason stated
underneath — never a silently dead button. When the balance will not cover
the hold, the panel says so before the upload as well as after it, with a
link to top up.

### Upload progress

Progress, success and failure are real components driven by the upload
state: preparing, uploading (bytes sent of total, and cancel), checking, and
failed (which step, and **Try again**). **No progress bar is animated
against a request that is not happening.** The four phases can be opened for
review in development with `?__upload=preparing|uploading|confirming|failed`;
the parameter does nothing in a production build.

---

## 5. Generations

### Statuses

Seven, defined once in `STATUS_META`:

`pending` · `queued` · `processing` · `copying` · `completed` · `failed` ·
`cancelled`

`pending` and `copying` are the two Zybble owns either side of the provider;
the rest map to real provider states.

### Progress

**There is no percentage anywhere in this phase.** A provider that reports
"processing" does not report "63 %". The timeline shows which stages have
been reached and the timestamp each was reached at; unreached stages say
"Not reached". A job that fails or is cancelled gets a terminal node instead
of a false completion.

### More clips

A finished job the provider still has — created less than seven days ago,
counted from the provider's own clock and with an hour left unused — shows
a **Make more clips** panel: how many, and the clip length. Everything else
stays as it was, including the part of the video the earlier job used.

The panel states what the new job holds, priced from what the provider
reported for the earlier job, and the date the offer ends. It sends
`POST /api/generations/{id}/more`, which starts a separate job: the page
moves to it and the earlier job is untouched.

The video is not uploaded or sent again. The provider clips it again and
skips the moments the earlier job already clipped, so the new clips are new
moments rather than the same ones twice. A follow-up is itself a finished
job when it completes, and can be followed up in turn.

### Failure

The failure block is the first thing on the page, above the timeline:

- the mapped message (never a raw provider string)
- the provider code, shown as reference
- confirmation that the reservation was released and nothing was charged
- **Run it again** when `failure.retryable`, **Contact support** always
- **Start a new job** when the code is `FOLLOW_UP_REFUSED` — a follow-up the
  provider would not take, where the customer's own file is still the way
  to get clips
- when it is not retryable, a sentence explaining that re-running would fail
  identically and what would actually change the outcome

A failed job never shows a success message, and never shows a clip count it
did not produce.

---

## 6. Clips

The gallery is the visual centre of the product, so it is built for a wall of
9:16 posters: 2 columns at 360 px rising to 5 at 1440, poster-first cards,
hover play affordance, duration badge, provider score badge when one exists,
and an optional selection checkbox with a 28 px hit area.

A list view is offered for people scanning by name, length or score.

Clip detail is a two-column layout with the player sticky on the left:

- native `<video>` with controls and poster
- where it came from: start to end in the source, project, created
- why it scored what it scored, when the provider supplies a reason
- ready-to-post caption with copy-to-clipboard
- transcript in a scrollable panel
- MP4 / poster / SRT / VTT downloads, each stating "Not available" rather
  than offering a dead link
- re-render at a different ratio or caption style, which is explained as a
  new billable job rather than a free edit

The files are private, so the page holds no permanent link to any of them.
It asks `GET /api/clips/{id}?links=1` when it opens, and that endpoint checks
ownership and returns two sets of short-lived signed links: `playback`, served
inline for the player, and `downloads`, saved under the clip's title. A link
that has expired by the time it is used is reported as a media error and
fetched once more; a file that still will not play says so and offers the
MP4 download instead.

---

## 7. Credits

`estimateJob()` in `lib/clipsdk/billing.ts` is the single source of the
arithmetic: the upload page and `POST /api/generations` both call it, so the
figure shown and the figure held cannot drift. `lib/dashboard/credits.ts`
holds the policy and renders the rules on `/dashboard/credits` from the same
constants.

| Rule | Behaviour |
| --- | --- |
| Estimate | the larger of **started source minutes** and the clip budget at the rate for the file, rounded up, minimum 1 |
| Reservation | estimate + min(5, 10 % of estimate) |
| Settlement | against the duration the provider confirms it processed |
| Overage | never deducted — Zybble absorbs anything above the reservation |
| Failure | whole reservation released, nothing charged |
| Expiry | none |

> **Commercial decision, recorded.** `creditsPerSourceMinute` is a pricing
> choice, not a technical one. `CREDIT_POLICY.rateConfirmedBy` records it as
> confirmed against ClipSDK's published pricing on 3 December 2026. The rate
> is displayed on `/dashboard/credits` so it is never hidden, and the UI
> states that a change applies to jobs started afterwards, never
> retroactively.

ClipSDK bills a job on the greater of two figures: the source minutes and the
total minutes of the clips returned. Inside the standard envelope (at most
1920×1080, 60 fps and a normal bitrate) both are one credit per minute, so
the number of clips only matters when the clips add up to more than the
source; an elevated source bills clip minutes at the higher rate. The public
copy in `content/pricing.ts`, `content/pages/*`, the marketing pages and the
articles says the same, so the marketing site and the in-product estimator
agree. `estimateJob` in `lib/clipsdk/billing.ts` is the one implementation.

---

## 8. Settings

Three routes with a shared sub-navigation so each panel is linkable and
reloadable rather than a tab in hidden state.

**Profile** — name (editable, Zod-validated), email (read-only, with the
reason stated), verification status read from the account.

**Security** — password change reusing `PasswordField` and `PasswordMeter`
from `components/auth`; a sessions panel that says plainly that device listing needs
the authentication backend rather than inventing a device list; account
deletion.

### Account deletion

A red-bordered panel listing exactly what disappears, then a modal that
requires the phrase `DELETE MY ACCOUNT` typed verbatim. The confirm button is
unavailable until the phrase matches exactly.

Both consequence lists are rendered from one array, so the panel and the
dialog can never disagree:

- Every uploaded source video is deleted from storage.
- Every clip, poster image, SRT and VTT file is deleted.
- Download links you have shared stop working immediately.
- Any generation still running is cancelled.
- Remaining credits are forfeited and are not refunded.
- Your email address is released, so it can be used to sign up again later.

Plus: payment records are retained for the statutory period, per the privacy
policy, and clips should be downloaded first because they cannot be
recovered.

Project deletion uses the same dialog with the phrase `DELETE`.

---

## 9. Loading

Skeletons mirror the layout they replace — `SkeletonStats`, `SkeletonRows`,
`SkeletonCards`, plus bespoke shells on the two detail pages. Every one is
`aria-hidden` and respects `prefers-reduced-motion`.

Each page wraps its data sections in `<Suspense>` so the heading, the action
button and the navigation paint immediately and only the data region waits.
`searchParams` is read **inside** the boundary — reading it at the top of a
page would opt the whole route out of prerendering under Cache Components.

---

## 10. Responsive

Verified at 360 / 390 / 430 / 768 / 1024 / 1280 / 1440 on all thirteen routes
(`qa/shots-dash/`, 91 captures).

| Pattern | ≤ 430 | 768–1024 | ≥ 1280 |
| --- | --- | --- | --- |
| Sidebar | drawer | drawer | fixed 232 px |
| Stat cards | 1 col | 2 col | 4 col |
| Project cards | 1 col | 2 col | 3 col |
| Clip gallery | 2 col | 3 col | 4–5 col |
| Upload page | stacked, cost below settings | stacked | 1.5fr / 1fr, cost sticky |
| Clip detail | stacked, player first | stacked | 320–360 px player, sticky |
| Tables | horizontal scroll inside a bordered panel | same | full width |
| Generation detail | stacked | stacked | 1.6fr / 1fr, facts sticky |

No horizontal page scroll at any width — asserted by lifting the body's
safety clip, scrolling right and confirming `window.scrollX === 0`.

---

## 11. Accessibility

- Exactly one `<h1>` per route; no heading level skipped. Both asserted on
  all thirteen routes.
- Every form control has a programmatic label. Asserted on all thirteen.
- Every interactive target ≥ 24 × 24 CSS px. Asserted on all thirteen, with
  the two documented exceptions handled properly rather than excused: the
  skip link is `sr-only` until focused, and visually hidden radio/file inputs
  are measured through their labels.
- The clip-count slider is 24 px tall with a 6 px painted track (`.zy-range`)
  rather than a 6 px hit area.
- `role="progressbar"` with `aria-valuenow` on the upload bar; `aria-live`
  result counts on every toolbar; `role="alert"` on every error.
- Both modals are native `<dialog>` with `showModal()`, so focus trapping,
  Escape and the top layer come from the platform.
- All text passes WCAG AA contrast on all thirteen routes and on the
  dev-only loading/error/upload states.
- The dashboard carries `noindex, nofollow, nocache` from the group layout
  and `/dashboard/` is disallowed in `robots.txt`; nothing under it appears
  in the sitemap.

---

## 12. Support widget

A launcher in the bottom-right corner of every dashboard route opens a
panel that sends a message to the team. It is a form, not a chat: the copy
says "We reply by email. There is no live chat." — there is no agent on the
other end, and a typing indicator would be a lie.

`POST /api/support` takes `{ message, pagePath? }`. It requires an active
account, is rate limited to 5 messages per 10 minutes per user, inserts the
message into `support_messages` (`db/migrations/0016_support_messages.sql`),
and emails `CONTACT_INBOX_EMAIL` through Resend with `replyTo` set to the
account's own address and an idempotency key. There is no field for a
different address: the panel has no "Reply to" box, so a message can only
be answered where the account owner reads. A message that could be stored
but not emailed is still a success for the customer — the record is flagged
for review. Only when neither path worked does the request fail, with a
reference and nothing else.

The success panel shows a reference short enough to quote (the first eight
characters of the row id, or the server's `XXXX-XXXX`).

---

## 13. Checkout and the return

**Buying.** The three packs on `/dashboard/credits` and the "Top up" button
on `/dashboard/purchases` post to `POST /api/checkout` with a pack slug.
So does each pack button on the public site (`PackAction`), for a visitor
who is signed in; a signed-out visitor is sent to `/signup` first. The
server validates the pack against the catalogue, creates a `pending` row in
`checkout_orders`, asks Dodo Payments for a checkout session and returns its
URL. If the provider refuses, the row is closed as `failed` before the error
is returned — an order with no session can never be paid and must not sit
pending on the customer's list — and the panel shows "The payment provider
did not accept that request. Nothing was charged."

**Returning.** A successful payment returns to
`/dashboard?order=<id>&from=checkout`, where the same `CheckoutReturn` panel
waits for the webhook and then refreshes the balance. Dodo appends `status`,
`payment_id` and `email` to the return URL. `CheckoutReturn` treats all
three as a hint and polls `GET /api/checkout/[orderId]`, which reads the
order from the database. It never grants credits. The four outcomes read:

| State | Text |
| --- | --- |
| waiting | "Confirming your payment…" → "Still confirming your payment." |
| paid | "Payment confirmed." |
| declined | "That payment did not go through." |
| unknown | "We could not find that order on this account." |

**Granting.** Credits are granted only by the signed webhook
(`POST /api/webhooks/dodo`). It verifies the signature, records the event
id for idempotency, and updates the order only while `fulfilled_at` is null,
keying the ledger entry `purchase:<paymentId>`. A refund or dispute queues a
reconciliation task; it does not reverse credits automatically.

`Purchase.status` is the database's own `order_status` — `pending`, `paid`,
`failed`, `refunded`, `disputed` — so a row needs no translation on the way
to the screen. A paid order is labelled "Paid"; the filter offers the same
five words.
