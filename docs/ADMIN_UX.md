# Admin UX

Phase 5. The administration control panel at `/admin` — nineteen routes,
one shell, no invented operational data and no fake access control.

Built on the Phase 1–4 system: same tokens, same `ui/` primitives, same
`(group)` route convention, same typed-boundary honesty. It is nonetheless a
**separate application** from the customer dashboard, and that separation is
deliberate rather than incidental — see §1.

---

## 1. Why this is not a page in the customer dashboard

An operations console and a customer workspace answer different questions,
to different people, under different risks:

| | Customer dashboard | Admin panel |
| --- | --- | --- |
| Reader | The account owner | An employee |
| Data | Their own | Everyone's |
| Wrong click cost | Their own money | A stranger's account |
| Failure mode | Frustration | Disclosure |

Sharing a shell would invite the two to grow into each other, and the
navigation model would compromise both. So the frame and navigation are
independent; the tokens, icons, type scale and motion are not. The two
applications are visually one product and structurally two.

---

## 2. The two things stated before every page

Every admin route carries a persistent two-line notice above the content,
generated from `ADMIN_BACKEND.services`:

> **Frontend only — nothing is access-controlled.** Server-side authorization,
> role verification and row-level security are not connected in this build.
> Hiding a control is ergonomics, not access control, so treat every action
> you see here as if it were already available to everyone.

> **No operational records are connected.** Supabase, Cloudflare R2, ClipSDK,
> Dodo Payments, Background worker, Provider webhooks are wired in the backend
> phase, so users, payments, generations, jobs and webhooks have no rows to
> show. Content inventory is read from the real files in this repository. No
> revenue, user counts or records have been invented.

Both are structural facts that apply to everything below, so they are said
once where they are impossible to miss rather than hedged into nineteen
pages. The first is the honest reading of §P of the brief: **a UI that hides
a button has not secured anything**, and pretending otherwise is the failure
mode worth designing against.

---

## 3. Shell

```
┌─────────────┬──────────────────────────────────────────────┐
│ sidebar     │  top bar (64px, sticky)                      │
│ 248px       ├──────────────────────────────────────────────┤
│ (76px       │  authorization + data notices                │
│ collapsed)  ├──────────────────────────────────────────────┤
│             │  <main> — max-w-[92rem]                       │
└─────────────┴──────────────────────────────────────────────┘
```

### Sidebar

Wider than the customer rail (248 vs 232 px) because the labels are
operational — "Contact Submissions", "Background Jobs" — and truncating a
name that identifies a system surface is worse than spending sixteen
pixels.

**Scroll region.** Only the nav groups scroll. Brand, search and the pinned
footer sit outside the scroll area, because "Back to Customer App" and
"Logout" must never be below a scroll fold. This was a real defect caught in
visual QA: with the whole rail scrolling, four of seventeen items and the
entire footer were unreachable at a 900 px viewport.

**Collapsed rail.** 76 px. As with the customer rail, a 76 px column cannot
hold a logo, a gap and a toggle on one row, so the expand control moves to
its own centred row underneath.

Groups, exactly as specified:

```
OVERVIEW    Dashboard
BUSINESS    Users · Payments · Credit Ledger · Analytics
PROCESSING  Generations · Clips · Background Jobs · Webhooks
CONTENT     Showcase Clips · Testimonials · Brand Logos
OPERATIONS  Contact Submissions · Settings · Admin Roles · Audit Logs

            Back to Customer App
            Logout
```

Labels are nouns, not verbs — "Users", not "Manage Users". The work is
implied by the surface.

### Top bar

Sidebar toggle (mobile) · breadcrumb · search (mobile) · **administrator
profile menu**.

The profile menu shows the identity when a session exists. Today it says
plainly that no administrator is signed in and therefore no role can be
checked — it does not render a plausible operator.

### Command palette

⌘K over the static destinations, with arrow-key navigation. The footer
states that record search — customers, payment references, provider job ids
— arrives with the data layer. A search that silently returns nothing
teaches an operator that the record does not exist, which is worse than not
offering the search.

---

## 4. Overview

Ordered **status → context → investigation**, not card → card → card.

| Layer | Content |
| --- | --- |
| Status | **Needs attention** — governance gaps computed from the real inventory |
| Context | **System status**, then **Business metrics** in three groups |
| Investigation | **Recent administrative activity**, then **Where to look next** |

Principal action: **Reconcile payments** → `/admin/payments`. The money
follow-up is the highest-frequency thing an operator does after reading
revenue.

### Needs attention is computed, not scripted

This panel reads the actual state of `src/content/` and lists what is really
open. Today it reports the three genuine gaps sitting in this repository:

- **9 testimonials are live without verification** — published as customer
  feedback with neither authenticity nor consent confirmed.
- **4 showcase clips have no rights clearance** — third-party footage on the
  public site whose licence has not been confirmed.
- **7 brand names are unverified** — no confirmed relationship, no wordmark
  licence.

That is not a demonstration of what a gap looks like. Those are the real
findings, and closing them is the administrator's job.

### Business metrics

Eleven figures in three groups. Every card carries its unit, its hint, its
**source record set** and its **arithmetic**. An operations figure that
cannot be checked is decoration; a reviewer should be able to look at a
number and say where it came from.

Values are `null`, so every card renders `—`. **Zero would claim the
business earned nothing; a dash says the measurement is not being taken
yet.** Nothing on the page is a target, forecast or estimate.

Contribution margin carries a caveat in three places: it subtracts provider
and storage cost only, so payment fees, refunds and tax are not deducted. A
margin that quietly omits a cost is worse than no margin.

---

## 5. Data tables

One `DataTable` for every operations table, built to the patterns that make a
long table trustworthy rather than merely present:

- **Sticky header**, so a value is never read away from its column.
- **Sticky first column** on wide tables, so the identifying name stays put.
- **Right-aligned numerics** in tabular figures, so a column compares cleanly.
- **`aria-sort`** with a visible direction indicator, updated on click.
- **Visible scale** — "Showing 21–40 of 137". Hiding the size of a data set
  makes it impossible to judge. Shown even when the set is empty:
  "Showing 0–0 of 0" is the truthful answer, and hiding it there leaves an
  operator guessing whether the filter is at fault.
- **Pagination, not infinite scroll.** Operations work jumps around, and a
  person needs a stable position to return to.
- **Distinct empty and no-results states.** "Nothing has ever been recorded
  here" and "nothing matched what you asked for" are different questions.
  `DataTable` takes `filtered` and answers accordingly; the no-results state
  offers **Clear all filters**.
- **Row actions at the end of the row**, keeping the common one visible.
- **Skeleton rows that mirror the real layout**, not a spinner over blankness.

`FilteredList` holds the search text, filter selections, sort key and page
number for all ten list pages, so no two can drift apart. Changing a filter
resets to page 1 — landing on page 7 of a filter that now returns 3 rows
makes a table feel broken.

`ListSurface` renders `UnavailableState` for the `unavailable` branch rather
than the empty state: **a page must never imply "you have none of these"
when the truth is "we cannot look."**

---

## 6. Audited actions

`ConfirmAction` is the single component behind every write, and three things
are non-negotiable:

1. **A written reason is mandatory** — minimum 12 characters. Not "optional
   context". An audit entry without a reason is not evidence of anything, so
   the confirm button stays unavailable until the reason is worth reading.
2. **The consequence is spelled out**, not implied by the button label.
3. **The change is previewed as a diff** where the current value is known —
   `current value (not connected) → 200 MB` — because a diff is the only way
   to see blast radius before the fact.

The typed phrase is reserved for the destructive end (`SUSPEND`,
`DELETE MY ACCOUNT`). Routine actions rely on the reason alone, so
confirmation stays proportional to risk.

**A failed write keeps the dialog open.** This was a real defect: the honest
message was rendered inside a dialog that closed on the same tick, so nobody
ever read it. A message nobody sees is the same as a false success.

### Deliberately not controls

Two operations exist in the backend design and are **not** given buttons:
replaying a webhook (can double-process an event if idempotency is wrong)
and deleting a stored asset (breaks a customer's download links, no undo).
Both are documented on the generation detail page with the reason, and left
out of the UI until authorization can restrict them. The brief's instruction
is to offer retry and reconciliation UI "only for operations that are safe
and actually implemented" — retry is safe because it submits an identical
job and cannot modify one; reconcile is safe because it reads before it
writes and only touches fields the provider is authoritative for.

---

## 7. Content managers

These three read **real rows** from `src/content/` and are the one place the
admin shows genuine data. That is the point: the gap between what is
published and what is cleared is the thing an administrator must see.

Writes still report honestly that nothing was stored — there is no write path
back to the content files.

### Showcase (`/admin/showcase`)

Four real clips with real poster frames, real durations and their real rights
state. Reordering uses **buttons, not drag-and-drop**: drag has no keyboard
equivalent and a poor screen-reader story; up/down buttons are reachable,
announced and undoable one step at a time.

A **live preview** renders the public carousel at phone and desktop widths
from the same component the homepage uses, and the toggle is real state — a
control that does not change what is on screen is a control that lies.

Publication is **gated on rights clearance**. Attempting to publish
unlicensed footage opens an explanatory dialog and refuses. The page also
carries a standing notice: **this screen cannot make a clip private→public
by accident**, and promotion to the public site is the showcase manager's
job precisely because that path records the clearance.

### Testimonials (`/admin/testimonials`)

Nine verbatim quotes. Publication is gated on **two separate facts**:
`verifiedGenuine` (they said it) and `authorisedByAuthor` (they agreed to be
named). Both must hold — a real quote used without permission is still a
problem.

**What this manager will not add:** no job-title field, no employer field,
no photograph upload, no star rating, no location, no handle. Only the name
and the quote are editable, and the quote is a **correction** field for a
mistranscription, not a creative one. That restriction is stated on the page
so the boundary is visible to whoever uses it next.

### Brand logos (`/admin/brand-logos`)

Seven names with **exact spelling preserved** — including "plam" — because
correcting a company name on the owner's behalf is itself a claim about what
they meant. Gates: `relationshipVerified` and `assetLicensed`, plus an asset
on disk. **This manager will never generate a logo.** A generated or redrawn
wordmark is a fabricated trade mark and a fabricated endorsement at once.

---

## 8. Permissions surface (`/admin/roles`)

Three views over one dataset, so they cannot disagree:

1. **The matrix** — rows are actions written as verbs ("Delete a customer
   and their data"), grouped by resource, with **sensitive actions sorted to
   the top of their group**. Columns are the five roles with their power
   counts. Cells are a tick or an em dash.
2. **Explain access** — "why can this person do this?", answered with the
   chain: the role, who granted it, when, and who else holds it. Access
   without provenance is a mystery.
3. **Sensitive actions** — the short list a reviewer needs before signing
   off, with the roles that hold each.

Roles are **named after jobs** ("Finance operator", "Support agent"), not
scopes. A role whose name does not describe its work gets over-granted "to
be safe", which is how privilege creep starts. Each role card states what it
**cannot** do, not only what it can.

The page states at the top that this is a description of the model and does
not enforce anything.

---

## 9. Charts

One rule: **a chart with no data draws nothing.** No flat line at zero, no
axis with invented ticks, no faint gridline suggesting a measurement was
taken. A chart is more persuasive than a table precisely because it looks
like evidence.

The empty state is the chart's own frame with an explanation in it: what this
would show, where the data would come from, and why there is none. When data
exists the axes are derived from the **actual** minimum and maximum — never
from round numbers that happen to look tidy.

Three shapes only: bar, line, horizontal bar. No radial gauge, no sparkline,
no gradient area — none can be filled honestly here and none answers a
question the others cannot.

The analytics page also lists **what is not charted and why**: revenue
forecasts, market share, customer lifetime value, cost per clip. Each is
omitted for a stated reason rather than quietly dropped.

---

## 10. Settings and secrets

Settings are grouped by scope and each field states what it governs and what
it does to someone else when it changes. Non-editable ones are labelled
**Fixed** and say why (e.g. "Require rights clearance to publish" — turning
it off should never be possible).

### Secrets are absent, not masked

`SECRET_KEYS` is a list of **names**, never values: eight credentials with
what each would give an attacker and where it belongs.

> A masked value such as `sk_live_••••4f2a` is still a disclosure: it
> confirms the secret exists, reveals its prefix and narrows the search
> space. A secret that has been rendered once has to be rotated.

So this application does not fetch, type, mask or partially display any of
them. Phase 6 must keep them out of the response payloads entirely — a value
that reaches the browser is compromised whether or not a component renders
it. This is asserted in QA by a pattern match on credential-shaped strings.

---

## 11. Responsive

Verified at 360 / 390 / 430 / 768 / 1024 / 1280 / 1440 on all nineteen
routes (`qa/shots-admin/`, 133 captures).

| Pattern | ≤ 430 | 768–1024 | ≥ 1280 |
| --- | --- | --- | --- |
| Sidebar | drawer, scroll-locked | drawer | fixed 248 px, collapsible to 76 |
| Metrics | 1 col | 2 col | 4 col |
| Role cards | 1 col | 2 col | 3 col |
| Charts | 1 col | 2 col | 2 col |
| Content cards | 1 col | 2 col | 2 col |
| Tables | horizontal scroll in a bordered panel | same | full width |
| Detail pages | stacked | stacked | 1.5–1.6fr / 1fr, facts sticky |

Secondary columns hide below `md` rather than forcing a wall of text onto a
phone. The pattern the research recommended for mobile tables — prioritise
columns and keep the identifying one sticky — is what is implemented.

No horizontal page scroll at any width.

---

## 12. Accessibility

- Exactly one `<h1>` per route; no skipped heading level. Asserted ×19.
- Every form control has a programmatic label. Asserted ×19.
- Every interactive target ≥ 24 × 24 CSS px. Asserted ×19, with the two
  documented exceptions measured properly rather than excused: the skip link
  is `sr-only` until focused, and a visually hidden radio or file input is
  not the target — its label is, and the label is measured.
- All text passes WCAG AA contrast on all nineteen routes. Two real failures
  were found and fixed: `text-muted` on `--color-surface-2` measures 4.47:1,
  just under AA, and was used for the metric unit tags and the credit-flow
  step numerals. Both now use `--color-body` (5.06:1).
- `aria-sort` on sortable headers; `aria-pressed` on every toggle;
  `aria-current="page"` on the active nav item.
- Both dialogs are native `<dialog>` with `showModal()`, so focus trapping,
  Escape and the top layer come from the platform.
- Status is never colour-only — every pill carries text and a dot or icon.
- Keyboard focus is a single 2 px violet ring, asserted on the first tab stop.

---

## 13. Indexing

`noindex, nofollow, nocache` from the `(admin)` group layout; `/admin/` in
the `robots.txt` disallow list; zero admin entries in `sitemap.xml`. All
three asserted.

There is **no public administrator sign-up** anywhere in this application.
A person reaches the panel through a role granted on an existing account —
no registration page, no request-access form, no self-service elevation. The
one thing worse than an over-privileged account is one that can grant itself
privilege.
