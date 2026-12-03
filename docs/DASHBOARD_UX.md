# Dashboard UX

Phase 4. The authenticated customer application at `/dashboard` — thirteen
routes, one shell, no invented data.

Built on the Phase 1–3 system: the same tokens, the same `Button`/`Section`
primitives, the same `(group)` route convention, the same Zod validation
approach. Nothing in this phase introduces a second design language.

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
│  232 px    ├──────────────────────────────────────────┤
│  (76 px    │  backend notice                          │
│  collapsed)├──────────────────────────────────────────┤
│            │  <main> — max-w-[82rem], 24–32 px gutter  │
└────────────┴──────────────────────────────────────────┘
```

### Sidebar

| Property | Value |
| --- | --- |
| Expanded width | 232 px — **16.1 % of 1440, 15.1 % of 1536**, inside the 15–16 % the reference calls for |
| Collapsed width | 76 px, icons only, expand control on its own centred row |
| Below `lg` | Off-canvas drawer, 272 px, `-translate-x-full` when closed |
| Surface | `#FFFFFF` with a 1 px `--color-line` right border |
| Selected item | `bg-violet-light` + `text-ink` + violet icon, `rounded-control` |
| Icons | 18 px line icons from `ui/Icons.tsx`, never filled |

Order is fixed in `content/dashboard-nav.ts`:

```
Zybble ▸ Search (⌘K / Ctrl K)

WORKSPACE   Overview · Projects · New Video · Generations · Clips
ACCOUNT     Credits · Purchases · Settings

            Help & Support
            Your profile
            Sign out
```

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

The credit chip shows `—`, with an `sr-only` "Credit balance:" prefix so the
em dash is announced with context rather than as a stray character.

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
| `/dashboard/projects/new` | **The upload workflow** | n/a — it is the creation surface |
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

Every list page is statically prerendered; the three detail routes are
Partial Prerender with `export const instant = false`, so Phase 6 can call
`notFound()` and get a real 404 rather than a soft one.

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
   Generate Clips
```

### Source

**File.** Drag-and-drop or browse. On selection the browser reads the real
duration and pixel dimensions from a local object URL — no upload, no
guess. That measured duration is what the credit estimate is computed from.
When a container cannot be parsed locally the panel says the estimate is
unavailable until the provider measures it, rather than inventing a length.

Accepted formats, size cap and duration cap are all rendered from
`CLIPSDK.source`, so the copy cannot drift from the validator.

**Link.** Only the sources ClipSDK documents: YouTube, TikTok, Twitch, and
direct links to a video file. `validateSourceUrl()` requires `https:` and an
allow-listed host or a known video extension. Arbitrary URLs are rejected
with a reason, and the field says so before anything is typed.

### Settings

Every control's bounds come from `lib/dashboard/clipsdk.ts`, which records
the documented limits and the date they were verified (2 December 2026).
There are no hard-coded numbers in the form.

| Control | Range |
| --- | --- |
| Number of clips | slider, 1–20, default 5 |
| Shortest clip | 10–85 s, default 20 |
| Longest clip | 15–90 s, default 60, ≥ 5 s above shortest |
| Aspect ratio | 9:16 · 1:1 · 4:5 · 16:9 |
| Reframing | Auto · Centre · None |
| Caption style | Bold · Karaoke · Minimal · None |
| Spoken language | detect + 9 languages |
| Steer the selection | free text, 500 characters, counted |

### Cost

Shown before submission, with the arithmetic on screen:

```
Source length        1 h 24 min
Billed minutes       84
Rate                 1 credit / min
Reserved while running  89 credits
```

and four sentences next to it stating that the provider bills on source
length rather than clip count, that starting a job reserves rather than
spends, that settlement uses the duration ClipSDK confirms it processed, and
that a failed or cancelled job releases the whole reservation.

`Generate Clips` is unavailable until a source exists and the settings
validate, with the reason stated underneath — never a silently dead button.

### Upload progress

Progress, success and failure are real components driven by `uploadState`.
The controller stops at the point where it would request a presigned URL,
because that endpoint does not exist, and says so. **No progress bar is
animated against a request that is not happening.** The four phases can be
opened for review in development with `?__upload=preparing|uploading|complete|failed`.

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

### Failure

The failure block is the first thing on the page, above the timeline:

- the mapped message (never a raw provider string)
- the provider code, shown as reference
- confirmation that the reservation was released and nothing was charged
- **Run it again** when `failure.retryable`, **Contact support** always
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

- native `<video>` with controls, poster, and the VTT track attached
- where it came from: start → end in the source, project, created
- why it scored what it scored, when the provider supplies a reason
- ready-to-post caption with copy-to-clipboard
- transcript in a scrollable panel
- MP4 / SRT / VTT downloads, each stating "Not available" rather than
  offering a dead link
- re-render at a different ratio or caption style, which is explained as a
  new billable job rather than a free edit

---

## 7. Credits

`lib/dashboard/credits.ts` is the single source of truth. The same module
generates the estimate on the upload page and the rules on `/dashboard/credits`,
so the promise and the arithmetic cannot drift.

| Rule | Behaviour |
| --- | --- |
| Estimate | 1 credit per **started source minute**, rounded up, minimum 1 |
| Reservation | estimate + min(5, 10 % of estimate) |
| Settlement | against the duration the provider confirms it processed |
| Overage | never deducted — Zybble absorbs anything above the reservation |
| Failure | whole reservation released, nothing charged |
| Expiry | none |

> **Open commercial decision.** `creditsPerSourceMinute` is a pricing choice,
> not a technical one. `CREDIT_POLICY.rateConfirmedBy` and `rateConfirmedAt`
> are both `null` and must be filled in by the owner before launch. The rate
> is displayed on `/dashboard/credits` so it is never hidden, and the UI
> states that a change applies to jobs started afterwards, never
> retroactively.

ClipSDK bills on source length, not output count. The public pricing copy in
`content/pricing.ts` previously said cost scaled with "the number of clips you
generate"; that sentence has been corrected so the marketing site and the
in-product estimator agree.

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
