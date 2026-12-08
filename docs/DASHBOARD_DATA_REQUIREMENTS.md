# Dashboard Data Requirements

What Phase 6 has to supply for the dashboard to work, and the exact seam it
plugs into.

Phase 4 built the whole interface against a typed boundary that currently
returns nothing. Connecting the backend is a change to **one module** —
`src/lib/dashboard/data.ts` — plus the credential plumbing. No component
needs to change, because every component already handles every state.

---

## 1. The boundary

```
src/lib/dashboard/
├── types.ts      domain shapes + Query<T> + STATUS_META
├── data.ts       ← the only file Phase 6 rewrites
├── clipsdk.ts    provider constraints, verified 2 Dec 2026
├── credits.ts    pricing policy + estimator + the six rules
├── schemas.ts    Zod validation shared with Server Actions
└── format.ts     display helpers; every one returns "—" rather than guessing
```

### `Query<T>` — the five states

```ts
type Query<T> =
  | { state: "loading" }
  | { state: "unavailable"; reason: string }
  | { state: "error"; message: string }
  | { state: "empty" }
  | { state: "ready"; data: T };
```

`QueryView` switches over all five, so a page physically cannot ship without
handling one. `unavailable` falls through to the empty renderer unless a
surface overrides it — the reason is explained once by the shell notice
rather than thirteen times.

**Phase 6 should stop returning `unavailable` entirely.** It exists because
there is no backend; once there is one, the honest states are `loading`,
`error`, `empty` and `ready`.

### `ActionResult<T>` — writes

```ts
type ActionResult<T = undefined> =
  | { status: "ok"; data: T }
  | { status: "error"; message: string }
  | { status: "unavailable"; message: string };
```

---

## 2. Reads

Each entry below lists the call, the shape it must return, and the query the
database has to answer. Every one is scoped to the signed-in user — the
dashboard never passes a user id, because the server derives it from the
session.

| Function | Returns | Must answer |
| --- | --- | --- |
| `account()` | `Account` | the signed-in user's profile row |
| `overview()` | `OverviewSummary` | balance + lifetime generation/clip counts + count of jobs currently running |
| `credits()` | `CreditBalance` | available, reserved, lifetime purchased, lifetime spent |
| `creditTransactions()` | `CreditTransaction[]` | ledger, newest first |
| `projects()` | `Project[]` | projects with source/generation/clip counts and latest job status |
| `project()` | `Project` | one project, 404 when not owned |
| `sourceVideos()` | `SourceVideo[]` | recordings attached to one project |
| `generations()` | `Generation[]` | jobs, newest first, with the source video joined |
| `generation()` | `Generation` | one job with its full stage timeline |
| `clips()` | `Clip[]` | clips, newest first |
| `clip()` | `Clip` | one clip with transcript and caption |
| `purchases()` | `Purchase[]` | payment records reconciled with Dodo Payments |

Signatures currently take no arguments. Phase 6 adds the parameters each page
already has available (`projectId`, `generationId`, `clipId`, plus pagination);
the call sites pass them through from the route params.

### Shapes

```ts
Account         { id, fullName, email, avatarUrl, createdAt, emailConfirmedAt }
CreditBalance   { available, reserved, lifetimePurchased, lifetimeSpent }
CreditTransaction
                { id, kind, amount /* signed */, balanceAfter, createdAt,
                  description, generationId, orderId }
Project         { id, name, createdAt, updatedAt, sourceVideoCount,
                  generationCount, clipCount, latestStatus }
SourceVideo     { id, projectId, filename, durationSeconds, sizeBytes,
                  uploadedAt, origin: "upload" | "url", sourceUrl, posterUrl }
Generation      { id, projectId, projectName, sourceVideo, status,
                  createdAt, completedAt, params, clipCount,
                  creditsReserved, creditsCharged, failure, timeline }
Clip            { id, generationId, projectId, projectName, title, score,
                  scoreReason, startSeconds, endSeconds, durationSeconds,
                  aspect, posterUrl, mp4Url, srtUrl, vttUrl, transcript,
                  caption, createdAt }
Purchase        { id, orderReference, packName, amountUsd, creditsGranted,
                  status, createdAt, receiptUrl }
```

Nullable fields are nullable on purpose. `durationSeconds` is null until
something measures it; `creditsCharged` is null until the job settles;
`score`, `scoreReason`, `transcript`, `caption` and the three URLs are null
when the provider did not supply them. The UI renders `—` or "Not available"
for each — **do not substitute zero or an empty string to avoid a null.**

---

## 3. Writes

| Action | Must do | UI already handles |
| --- | --- | --- |
| `createProject()` | insert a project, return its id | redirect to the detail page |
| `deleteProject()` | delete project + storage objects + cancel running jobs | typed `DELETE` confirmation, result message |
| `startUpload()` | return a presigned R2 PUT URL + object key | progress bar, cancel, complete, failure |
| `createGeneration()` | validate, reserve credits, submit to ClipSDK, return job id | submitting state, honest failure |
| `cancelGeneration()` | cancel upstream, release the reservation | button + released-credits sentence |
| `retryGeneration()` | create a new job with the same params | shown only when `failure.retryable` |
| `recutClip()` | re-render one segment at a new ratio/caption style | estimate, then submit |
| `updateProfile()` | update the profile row | success / warning / error message |
| `deleteAccount()` | delete all data, retain payment records per policy | typed `DELETE MY ACCOUNT` confirmation |

All nine are already wired to real buttons that validate their input first.
Replacing the body is the whole job.

---

## 4. Services

### Supabase — auth + database

Carried forward from `AUTH_FLOW.md` and still binding:

- `@supabase/ssr`, `createServerClient` on the server. `@supabase/auth-helpers-nextjs`
  is deprecated.
- `getUser()` on the server, never `getSession()` — the latter does not verify
  the JWT.
- Row-level security on every table, keyed to `auth.uid()`. The dashboard
  never sends a user id, so RLS is the only thing standing between two
  accounts.
- `middleware.ts` refreshes the session and redirects unauthenticated
  requests on `/dashboard/*` to `/login?next=…`. It does not exist yet
  because there was no protected route to protect.

Tables implied by the shapes above: `profiles`, `projects`, `source_videos`,
`generations`, `generation_stages`, `clips`, `credit_transactions`,
`purchases`.

### Cloudflare R2 — storage

- Presigned PUT for the source upload; the browser uploads directly, so the
  file never passes through the application server.
- The upload controller reports real `XMLHttpRequest.upload.onprogress`
  bytes into the `uploading` phase. The phase component already exists and
  takes `{ sentBytes, totalBytes }`.
- Rendered outputs are copied from the provider into the customer's own
  storage — that copy is what the `copying` status represents.
- Signed GET URLs for `posterUrl`, `mp4Url`, `srtUrl`, `vttUrl`. They expire;
  the UI handles a null URL but not an expired one, so refresh them server-side
  on each read.

### ClipSDK — processing

`lib/dashboard/clipsdk.ts` holds the documented constraints and the date they
were verified, with source URLs in the header comment. **Re-verify before
launch** and update `verifiedOn` in the same commit — the upload form, the
settings labels, the validators and the generation-detail labels all read
from that one object, so correcting it corrects the product.

Submitted parameters mirror `Generation["params"]` exactly, so a job's detail
page shows precisely what was sent.

Webhook or poll must drive the status transitions. Every transition should
append a `GenerationStage` with its real timestamp — the timeline renders
those timestamps and says "Not reached" for the rest. **Do not synthesise a
percentage.**

### Dodo Payments — billing

- Merchant of record; it issues the receipt that `receiptUrl` points to.
- `orderReference` is the provider's reference, displayed verbatim so a
  customer can quote it to support.
- Credits are granted by a webhook, not by the browser returning from
  checkout.
- A purchase that is pending or failed must still appear in the table with
  that status. A missing row means the payment never reached Zybble, which is
  what the page tells the customer.

---

## 5. The credit ledger

Every movement is a row. Nothing changes a balance without one.

| `kind` | Sign | When |
| --- | --- | --- |
| `purchase` | + | Dodo webhook confirms payment |
| `reservation` | − | a generation starts |
| `settlement` | − | the job finishes; the final charge |
| `release` | + | reserved-minus-settled returned, or a job fails/cancels |
| `refund` | + | a payment is refunded |
| `adjustment` | ± | manual correction, with a description |

`balanceAfter` is stored, not derived, so the ledger can be audited against
the balance and a disagreement is visible rather than silent.

### Invariants the UI has already promised the customer

1. **A job never charges more than its reservation.** If actual usage exceeds
   it, Zybble absorbs the difference. The copy on `/dashboard/credits` says
   this in those words.
2. **Reserved credits are held, not spent.** They leave `available` and
   appear in `reserved`; two jobs cannot spend the same credit.
3. **A failed, cancelled or empty job releases the whole reservation.**
4. **Settlement uses provider-confirmed duration**, not the client-measured
   duration used for the estimate.
5. **Rate changes apply forwards only.**

Breaking any of these makes the product dishonest, not just wrong.

---

## 6. Validation

`schemas.ts` (profile, password change) and `clipsdk.ts`
(`validateParams`, `validateSourceUrl`, `validateSourceFile`) are written to
run on both sides. Phase 6 must call them in the Server Action too — client
validation is a convenience, never a control.

`validateSourceUrl` is the security-relevant one: https only, host
allow-list, or a known video extension. It must gate the server-side fetch,
not just the input field.

---

## 7. What to delete in Phase 6

| Item | Where |
| --- | --- |
| `DASHBOARD_BACKEND.ready = false` | flip to `true`; `BackendNotice` disappears on its own |
| `unavailable()` helper and `WRITE_UNAVAILABLE` | `data.ts` |
| `"unavailable"` arm of `Query<T>` | `types.ts` — once nothing returns it |
| `resolvePreviewState` / `previewFrom` / `applyPreview` | already inert in production; remove with the QA harness that uses them |
| `?__upload=` override | `projects/new/page.tsx` |
| `forcedUploadPhase` prop and `previewUploadState` | `UploadWorkspace.tsx` |

Everything else in `components/dashboard/` is production code.

---

## 8. Open decisions for the owner

| Decision | Blocking | Where it lands |
| --- | --- | --- |
| Credits per source minute | Pricing, estimates, every cost figure | `CREDIT_POLICY.creditsPerSourceMinute`, then set `rateConfirmedBy` / `rateConfirmedAt` |
| Reservation buffer (currently 10 %, capped at 5) | How often a job is under-reserved and Zybble absorbs the gap | `CREDIT_POLICY` |
| Source retention period | Privacy policy and the deletion copy | Privacy policy + `deleteAccount` |
| Whether to build a dedicated route for linked imports (mentioning link import in marketing copy was approved on 8 December 2026) | A YouTube workflow is marketed separately from supporting one | `URL_IMPORT.enabled`, `DEFERRED_ROUTES` |
| Refund handling for failed jobs beyond credit release | Refund policy | Refund policy |

None of these can be settled by engineering. All of them are visible in the
UI, so a wrong answer is a wrong promise to a customer.
