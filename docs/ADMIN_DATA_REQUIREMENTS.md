# Admin Data Requirements

What Phase 6 must supply for the administration panel to work, and the exact
seam it plugs into.

Phase 5 built the whole interface against a typed boundary that returns
nothing operational. Connecting the backend is a change to **one module** —
`src/lib/admin/data.ts` — plus credential plumbing and authorization. No
component needs to change: every one already handles every `Query` state.

---

## 1. The boundary

```
src/lib/admin/
├── types.ts     domain shapes + Query<T> re-export + status metadata
├── data.ts      ← the only file Phase 6 rewrites
├── metrics.ts   metric definitions with source + formula
├── settings.ts  settings specification + the secret inventory
├── permissions.ts  roles, permission matrix, explainAccess
```

### Two classes of record, and they differ on purpose

| Class | Examples | Today |
| --- | --- | --- |
| **Operational** | users, payments, generations, jobs, webhooks, audit log | every query `unavailable` |
| **Content** | showcase clips, testimonials, brand logos | **real rows** read from `src/content/` |

Content reads are real because that is the actual state of the inventory and
the administrator's job is to see it. Their **writes** report honestly that
nothing was stored, because there is no write path back to those files.

`Query<T>` and `applyPreview`/`previewFrom` are re-exported from
`lib/dashboard/data.ts` so both applications use one definition and one
dev-only QA override.

---

## 2. Reads

Every call is scoped to the signed-in administrator's permissions. The panel
never passes an actor id — the server derives it from the session.

| Function | Returns | Must answer |
| --- | --- | --- |
| `users(filters)` | `Page<AdminUser>` | paginated accounts with balances and attributed provider cost |
| `user(userId)` | `AdminUserDetail` | one account, 404 when absent |
| `userNotes(userId)` | `AdminNote[]` | administrative notes, newest first |
| `userLedger(userId)` | `AdminCreditTransaction[]` | that account's credit movements |
| `userPayments(userId)` | `AdminPayment[]` | that account's payments |
| `generations()` | `Page<AdminGeneration>` | every job with its cost and outcome |
| `generation(id)` | `AdminGenerationDetail` | one job + provider payload + timeline |
| `generationAssets(id)` | `AdminAsset[]` | storage records for the job |
| `generationWebhooks(id)` | `AdminWebhookEvent[]` | events for the job |
| `clips()` | `Page<AdminClip>` | generated media with copy status and ownership |
| `payments()` | `Page<AdminPayment>` | Dodo records matched to ours |
| `creditTransactions()` | `Page<AdminCreditTransaction>` | the complete ledger |
| `jobs()` | `Page<AdminJob>` | the work queue |
| `webhooks()` | `Page<AdminWebhookEvent>` | inbound provider events |
| `contactSubmissions()` | `Page<ContactSubmission>` | contact-form messages |
| `auditLogs()` | `Page<AuditLogEntry>` | the audit trail |
| `settings()` | `AdminSetting[]` | current configuration values |

`Page<T> = { items, total, page, pageSize }`. **`total` must be the
unfiltered-to-filtered count the UI shows in "Showing 21–40 of 137"** — an
approximation there is a lie about the size of the data set.

Sub-collections scoped to one record return arrays, not pages: they are
bounded and small.

### Nullable fields are nullable on purpose

`durationSeconds`, `processingSeconds`, `billableMinutes`, `actualCostUsd`,
`creditsSettled`, `score`, `posterUrl`, `srtUrl`, `receiptUrl`, `lastError`,
`nextRetryAt`, `requestIp` are all nullable. The UI renders `—` or "Not
available" for each.

**Do not substitute zero or an empty string to avoid a null.** `0` is a
claim about a record; `—` is the absence of one.

---

## 3. Writes

Nine actions, all wired to real buttons that validate input first. Replacing
the body is the whole job.

| Action | Must do | Must write an audit entry |
| --- | --- | --- |
| `suspendUser()` | block sign-in and processing; preserve credits | yes |
| `reactivateUser()` | restore access | yes |
| `grantCredits()` | post a `promotional_grant` ledger row | yes |
| `adjustCredits()` | post an `adjustment` ledger row | yes |
| `addNote()` | store the note verbatim | yes |
| `retryGeneration()` | create a **new** job with identical params | yes |
| `reconcileGeneration()` | re-read the provider and correct cost/status | yes |
| `deleteAsset()` | remove a storage object | yes |
| `replayWebhook()` | re-process an event idempotently | yes |
| `recordRefund()` | mark the payment and post the reversal | yes |
| `updateShowcaseItem()` | persist order/feature/publish/asset | yes |
| `updateTestimonial()` | persist quote correction + gates | yes |
| `updateBrandLogo()` | persist alt text, gates, asset, order | yes |
| `updateSetting()` | persist the configuration change | yes |
| `markContactRead()` | flag read/unread | yes |

`AdminActionResult` is a three-way union where the `ok` branch carries no
message, so a call site cannot read `.message` without narrowing. The
`actionMessage()` helper exists for sites that only want the text.

### The audit entry is written **before** the effect

The dialog states this to the operator, so it has to be true: log first, then
act. If the action fails after the log, that is correct and visible.

"Before the effect" is not "before the checks". A route reads the record and
confirms the action is possible first, so the log carries no attempt that was
refused before it began — `not_found`, `not_retryable`, `already_refunded`,
`not_refundable`. An attempt that was logged and then failed is followed by a
second entry whose action ends in `_failed` (or `_incomplete`), so the log
never reads as a change that happened when it did not.

---

## 4. The metric definitions

`lib/admin/metrics.ts` declares each figure's **record set** and
**arithmetic**. Phase 6 must compute against exactly these; changing the
source changes the meaning of the number.

| Metric | Source | Formula |
| --- | --- | --- |
| Registered users | `profiles` + auth timestamps | `COUNT(profiles)` |
| Active users | same | `COUNT(last_sign_in_at > now() − 30d)` |
| Successful payments | settled Dodo records | `COUNT(purchases WHERE status='succeeded')` |
| Gross revenue | same | `SUM(amount_usd WHERE status='succeeded')` |
| Generations run | `generations`, `clips` | `COUNT(generations)` |
| Clips generated | same | `COUNT(clips WHERE asset_status='copied')` |
| Failed generations | same | `COUNT(generations WHERE status='failed')` |
| Credits sold | `credit_transactions` | `SUM(amount WHERE kind='purchase')` |
| Credits consumed | same | `ABS(SUM(amount WHERE kind='settlement'))` |
| ClipSDK expenditure | provider job records | `SUM(billable_minutes × rate)` |
| Contribution margin | all three | `gross revenue − ClipSDK − storage` |

**Invariants:**

- `promotional_grant` must never be summed into `purchase`. One is a cost,
  the other is revenue. They are distinct ledger kinds precisely so this
  cannot be lost after the fact.
- Contribution margin is an **upper bound** until payment fees, refunds and
  tax are deducted. The UI says so in three places; if Phase 6 adds those
  deductions, remove the caveat in the same commit.
- Storage expenditure is only present where R2 reports it. Where it does
  not, the series stays empty and says so — never an estimate.

The ten analytics series follow the same rule. Each carries an
`unavailableReason` that is rendered verbatim in its empty state.

---

## 5. The credit ledger

The kinds, from `lib/dashboard/credits.ts` (shared with the customer
dashboard so the two applications cannot disagree):

| `kind` | Sign | When |
| --- | --- | --- |
| `purchase` | + | Dodo webhook confirms payment |
| `promotional_grant` | + | an administrator grants credits |
| `reservation` | − | a generation starts |
| `settlement` | − | the job settles against confirmed usage |
| `release` | + | reserved minus settled returned, or a job ends early |
| `refund` | + | a payment is refunded or charged back |
| `adjustment` | ± | a manual correction, always with a reason |

`balanceAfter` is **stored, not derived**, so the ledger can be audited
against the balance and a disagreement becomes visible rather than silent.

### No silent balance edit, anywhere

There is no code path in this application that writes to a balance column
directly. Every change posts a transaction carrying the actor and a written
reason. If a change cannot be justified, it cannot be made. The UI states
this on `/admin/credits`, and the QA suite asserts the statement is present.

### Same invariants the customer UI promises

1. A job never charges more than its reservation.
2. Reserved credits are held, not spent.
3. A failed, cancelled or empty job releases the whole reservation.
4. Settlement uses provider-confirmed duration, not client-measured.
5. Rate changes apply forwards only.

---

## 6. Services

### Supabase — auth, database, audit

- `@supabase/ssr`, `createServerClient` server-side. `auth-helpers` is
  deprecated.
- `getUser()` on the server, never `getSession()`.
- **Row-level security keyed to `auth.uid()` on every table.** The panel
  never sends an actor id, so RLS is the only thing separating two accounts.
- **Server-side permission checks mirroring `lib/admin/permissions.ts`.**
  Rendering a tick in the matrix grants nothing. The UI is the *third*
  layer, after the API and the database.
- `middleware.ts` must protect `/admin/*` **and** `/dashboard/*`. Neither is
  protected today because there is no session to check. This is a hard
  prerequisite.
- Tables implied: `admin_roles`, `admin_role_grants` (with `granted_by`,
  `granted_at`), `profiles`, `projects`, `source_videos`, `generations`,
  `generation_stages`, `clips`, `credit_transactions`, `purchases`,
  `audit_log`, `admin_notes`, `contact_submissions`, `webhook_events`,
  `jobs`, `app_settings`.

### Cloudflare R2

- Presigned PUT for source upload; the browser uploads directly.
- Signed GET for posters, MP4, SRT, VTT. They expire — refresh server-side on
  each read rather than caching a stale signature in the UI.
- Storage metadata (key, size, content type, checksum) feeds `AdminAsset`.
- `copyStatus` is what the "output copy" panel reads.

### ClipSDK

`lib/dashboard/clipsdk.ts` holds the documented constraints with source URLs
and the verification date. **Re-verify before launch.** The submission
payload mirrors `Generation["params"]` exactly.

Webhook or poll drives the status transitions. **Every transition appends a
`GenerationStage` with its real timestamp** — the timeline renders those and
says "Not reached" for the rest. Do not synthesise a percentage.

`billableMinutes` and `actualCostUsd` come from the provider's confirmation,
which is what settlement is computed against.

### Dodo Payments

- Merchant of record; it issues `receiptUrl`.
- `providerPaymentId` and `checkoutReference` are shown verbatim and side by
  side, because reconciliation is matching the two against ours.
- **Credits are granted by webhook, not by the browser returning from
  checkout.**
- Pending and failed payments must still appear with their status. A missing
  row means the payment never reached Zybble, which is what the UI says.

### Background worker and webhooks

- Jobs carry queue, task type, status, retry count, max retries, last error,
  next retry, timings and the related record.
- Webhooks carry provider, event id, type, **signature verdict**, processing
  status, retry count, timestamps and the related record.
- **`signatureStatus` is a verdict, never the key.** The UI asserts no
  credential-shaped string is rendered.

---

## 7. Content read/write path

Content is currently read from `src/content/{clips,testimonials,brands}.ts`.
Phase 6 should move it to the database while keeping the same shapes, and
provide writes.

**Reads can change source; the governance gates must not change meaning:**

| Field | Meaning |
| --- | --- |
| `verifiedGenuine` | the quote is genuinely what that person said |
| `authorisedByAuthor` | they agreed to their name being published |
| `relationshipVerified` | a real, current customer/client/partner relationship |
| `assetLicensed` | written permission to use the brand's own wordmark |
| `rightsCleared` | the footage is licensed for public use |

Publication must be rejected server-side when the relevant gate is false. The
UI refuses and explains; the server must also refuse.

**Never generate a logo, never synthesise a quote.** These are hard product
constraints, not preferences. The managers state them on the page and the QA
suite asserts the statements are present.

---

## 8. What to delete in Phase 6

| Item | Where |
| --- | --- |
| `ADMIN_BACKEND.ready = false` | flip to `true`; the shell notices disappear |
| `unavailable()` / `unavailablePage()` / `WRITE_UNAVAILABLE` | `data.ts` |
| `"unavailable"` arm of `Query<T>` | `types.ts`, once nothing returns it |
| `resolvePreviewState` / `previewFrom` / `applyPreview` | already inert in production; remove with the QA harness |
| `DataNotice` on the overview, showcase, testimonials, brands, credits, settings | all explain a gap that closes |

Everything else in `components/admin/` and `app/(admin)/` is production code.

---

## 9. Open decisions for the owner

| Decision | Blocking | Where it lands |
| --- | --- | --- |
| Credits per source minute | every cost figure | `CREDIT_POLICY`, then set `rateConfirmedBy` |
| Source and clip retention periods | privacy policy + deletion copy | `retention.*` settings, `/privacy` |
| Whether to build a dedicated YouTube import route (link import itself is approved for marketing copy, 8 December 2026) | `/youtube-to-shorts` | `URL_IMPORT`, `DEFERRED_ROUTES` |
| Rights position for the 4 showcase clips | what the public site shows | `docs/ASSET_REGISTER.md` |
| Verification and consent for the 9 testimonials | a live claim about real people | testimonial gates |
| Relationship and licence for the 7 brands | whether a brand strip can run | brand gates |
| Who may hold each admin role | who can reach this panel | `admin_role_grants` |

The last four are not engineering questions and cannot be settled by code.
All of them are visible in the UI, so a wrong answer is a wrong promise to
the public.
