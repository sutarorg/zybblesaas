# Final project report — Phase 6

Delivered: 3 December 2026. Backend, database, APIs, payment system, AI
engine and production integration.

**Nothing in this report claims a test passed that did not run.** Where
verification needs a credential this build does not have, that is said
plainly in §15 rather than reported as a pass.

---

## 1. Route inventory

**66 pages. 16 API routes. 3 non-page routes** (sitemap, robots, OG image).

| Area | Count | Routes |
| --- | --- | --- |
| Marketing | 39 | `/`, `/features`, `/how-it-works`, `/examples`, `/pricing`, `/about`, `/contact`, `/guides`, `/tutorials`, `/help-center`, `/privacy`, `/terms`, `/refund-policy`, `/blog` + 10 articles, `/tools` + 3, `/compare` + 3, 7 solution pages |
| Auth | 6 | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`, `/auth/callback` |
| Dashboard | 13 | `/dashboard`, `projects` (+`new`, `[id]`), `generations` (+`[id]`), `clips` (+`[id]`), `credits`, `purchases`, `settings` (+`profile`, `security`) |
| Admin | 19 | `/admin`, `users` (+`[id]`), `generations` (+`[id]`), `clips`, `payments`, `transactions`, `credits`, `showcase`, `testimonials`, `brand-logos`, `jobs`, `webhooks`, `analytics`, `contact-submissions`, `settings`, `roles`, `audit-logs` |

**API routes (16):** `uploads/presign`, `uploads/complete`, `generations`
(POST/GET), `generations/[id]`, `credits`, `credits/transactions`, `checkout`,
`checkout/[orderId]`, `clips`, `clips/[id]`, `contact`, `webhooks/clipsdk`,
`webhooks/dodo`, `internal/worker`, `internal/reconcile`, `admin/users`.
**Plus 9 admin action routes**: `admin/credits/grant`, `admin/credits/adjust`,
`admin/generations/[id]/retry`, `admin/generations/[id]/reconcile`,
`admin/payments/[id]/refund`, `admin/assets/[id]`,
`admin/webhooks/[id]/replay`, `admin/users/[id]/suspend`,
`admin/users/[id]/reactivate`, `admin/users/[id]/notes`.

---

## 2. Database table inventory

18 tables across 14 versioned migrations in `db/migrations/`.

| Area | Tables |
| --- | --- |
| Identity | `profiles`, `admin_roles` |
| Projects | `projects`, `source_videos` |
| Processing | `generations`, `clips`, `clip_assets` |
| Money | `credit_accounts`, `credit_ledger`, `checkout_orders` |
| Plumbing | `webhook_events`, `task_queue` |
| Content | `showcase_clips`, `testimonials`, `brand_logos` |
| Contact | `contact_submissions` |
| Governance | `admin_audit_logs`, `admin_notes` |

Plus 6 SQL functions: `reserve_credits`, `settle_credits`, `release_credits`,
`grant_credits`, `adjust_credits`, `claim_tasks`, `reclaim_stale_tasks`,
`has_admin_role`, `is_admin`, `is_super_admin`, `current_user_id`.

---

## 3. API endpoint inventory

See `API_DOCUMENTATION.md` for the full contract. Coverage against the brief:

| Required | Status |
| --- | --- |
| `POST /api/uploads/presign` | built |
| `POST /api/uploads/complete` | built |
| `POST /api/uploads/multipart` | **partially** — `startMultipart`, `presignUploadPart`, `completeMultipart` exist in `lib/storage/r2.ts`; no route file wraps them yet |
| `POST/GET /api/generations` | built |
| `GET /api/generations/[id]` | built |
| cancellation / retry routes | retry built as an **admin** action. No customer cancellation — ClipSDK documents none |
| `GET /api/credits`, `/transactions` | built |
| `POST /api/checkout`, `GET /api/checkout/[id]` | built |
| `GET /api/clips`, `/api/clips/[id]`, download | built |
| `POST /api/contact` | built |
| `POST /api/webhooks/clipsdk`, `/dodo` | built |
| `POST /api/internal/worker`, `/reconcile` | built |
| Admin endpoints | 10 built |

---

## 4. External service integration status

| Service | Code | Configured in this build | Verified live |
| --- | --- | --- | --- |
| Supabase Auth | complete | **No** | No |
| Supabase Postgres | complete | **No** | No |
| Supabase RLS | complete (14 migrations) | **No** | No |
| Cloudflare R2 | complete | **No** | No |
| ClipSDK | complete | **No** | No |
| Dodo Payments | complete | **No** | No |
| Resend | complete | **No** | No |
| Vercel cron | documented | **No** | No |

Every one of these is implemented against the current official API and needs
credentials to be exercised. See §15.

---

## 5. Environment variable inventory

24 variables, all documented in `ENVIRONMENT_VARIABLES.md` with source,
purpose, scope and public/private designation. Template in `.env.example`;
no real value is committed anywhere.

---

## 6. Security verification

| Check | Result |
| --- | --- |
| RLS enabled on all 18 tables | written in migrations; **not yet run against a live database** |
| `credit_ledger` / `admin_audit_logs` / `admin_notes` append-only | enforced by trigger |
| Credit functions not executable by customers | `REVOKE … FROM anon, authenticated`; `GRANT` to `service_role` only |
| Admin role not self-assignable | `admin_roles` has no user-writable policy |
| Session verified, not decoded | `getUser()` everywhere in server code |
| Secret key never in client code | enforced by the module graph — a client import fails the build |
| Secrets never rendered in admin | asserted by a regex over rendered text |
| Webhook signatures verified | both providers, constant-time |
| Replay window | 300 s on ClipSDK |
| Ownership returns 404, not 403 | `requireOwned` |
| No public admin registration | asserted in QA |

**Automated security tests: 22 assertions** in `tests/security.test.ts`,
covering the permission matrix, the last-owner guard, the rate limiter and
the payment catalogue.

**Not yet protected**, named in `SECURITY.md` §11: no `proxy.ts` session gate
deployed, no shared rate-limit store, no CSP, no secret manager, no
dependency scanning in CI.

---

## 7. Payment verification

| Check | Result |
| --- | --- |
| Server-side catalogue only | pack slug accepted; product id and price resolved server-side |
| Three packs, USD, one-time | $9/100, $19/250, $39/600 |
| No subscription tables | none exist |
| Fulfilment on webhook only | `payment.succeeded` path grants; the redirect grants nothing |
| Product/amount/currency verified before granting | `reconcilePayment` |
| Duplicate webhook grants once | `webhook_events` unique + `purchase:<payment id>` |
| Mismatched payment refused and flagged | order → `disputed` |
| Refund accounting | `recordRefund` posts a reversal ledger row |

**Not verified live.** No real or test payment was made — no Dodo credentials.

---

## 8. ClipSDK generation verification

| Check | Status |
| --- | --- |
| Request shape matches the published schema | typed from the docs |
| `Idempotency-Key` sent on create | yes |
| `Prefer: respond-async` used | yes — no synchronous wait in a function |
| Job normalised into `clips` / `clip_assets` | implemented |
| Webhook signature protocol implemented exactly | implemented + **12 automated assertions** |
| Outputs copied into private R2 | implemented |
| Billing from `pricing.basis` | implemented + **20 automated assertions** |
| `whsec_` prefix preserved in the signing key | implemented + tested |
| Files copied within the 7-day retention | the copy step is a task, not part of the webhook |

**Not verified live.** No ClipSDK key, so no real generation was run.

---

## 9. Credit accounting test results

**20 automated assertions** in `tests/billing.test.ts`, all passing:

- source-minute and clip-minute bases both priced correctly
- the elevated rate applies for `above_1080p`, `above_60fps`, `high_bitrate`
- `volume_floor` does **not** raise the clip rate
- the monthly volume rate applies past 2,000 source minutes
- an unknown month-to-date is priced at the **higher** rate
- a failed job (zero usage) costs nothing
- credits round up to whole units and never go negative
- preflight flags 4K, 120 fps, high bitrate (H.264 > 55 Mb/s, other codecs
  > 20 Mb/s), truncation past 3 hours, and refusal past 48 hours

**One bug found by these tests and fixed:** H.264 is `avc1` in an MP4, not
`h264`. The codec check tested only the common name, so every real H.264
file was classified as "something else" and took the tighter 20 Mb/s
threshold — over-reserving credits on every ordinary upload.

**Concurrency** — `reserve_credits` locks the credit account row
(`SELECT … FOR UPDATE`) and posts the ledger row in the same transaction, so
two simultaneous generations cannot reserve the same credits. The atomic
claim (`FOR UPDATE SKIP LOCKED`) means two workers cannot take the same task.
These are enforced by the database; **they need a live database to test** and
are listed in §15 rather than reported as verified.

---

## 10. Contact email delivery test

**Not run.** No Resend key and no verified sending domain. The implementation
stores the message, emails `tejassutar.business@gmail.com` through
`CONTACT_INBOX_EMAIL`, sends the sender an acknowledgement, and reports
`deliveredToTeam` separately from `received` so a failed send is never
reported as success.

---

## 11. Admin functionality verification

| Surface | Built | Data | Audited |
| --- | --- | --- | --- |
| Overview, metrics, service status | yes | real content inventory | — |
| Users, user detail | yes | needs database | suspend, reactivate, notes, grant, adjust |
| Generations, generation detail | yes | needs database | retry, reconcile |
| Payments, credit ledger | yes | needs database | refund |
| Showcase, testimonials, brand logos | yes | **real — the actual owner-supplied records** | edit, publish, gate |
| Jobs, webhooks | yes | needs database | replay (owner only) |
| Analytics | yes | 10 series, all honestly empty | — |
| Contact submissions | yes | needs database | — |
| Settings, roles, audit logs | yes | specifications + permissions matrix | setting change |

**No sample records. No fabricated analytics.** Every operational table shows
its honest empty state.

---

## 12. Mobile responsiveness report

168 screens captured at 390 / 768 / 1024 / 1440 across all four areas.
**168/168 clean**: correct status, exactly one `h1`, no horizontal scroll, no
overflowing element, no console error, no failed request.

Screenshots in `docs/screenshots/`; machine-readable results in
`docs/screenshots/screenshot-report.json`.

Three defects found and fixed during the audit:

1. The brand cards overflowed at 390 px — a grid track widening to its
   content's intrinsic width. `min-w-0` fixes it.
2. The audit itself counted the off-canvas drawer as overflow, because
   Tailwind v4 writes translations to the `translate` property rather than
   `transform`. The check now reads both.
3. The audit measured overflow *after* applying its screenshot stylesheet,
   which repositions the header and drawer — so the skip rule could never
   fire. Measurement now happens first.

---

## 13. Screenshot QA report

`docs/screenshots/` holds 168 full-page captures:

| Group | Screens |
| --- | --- |
| Public | 10 routes × 4 widths |
| Auth | 6 routes × 4 widths |
| Dashboard | 10 routes × 4 widths |
| Admin | 16 routes × 4 widths |

Each was captured from the running production build — not from source and not
from a generated image.

---

## 14. Build and test results

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` (ESLint) | clean — 0 errors, 0 warnings |
| `npm run build` | **102 outputs**, no prerender errors |
| `npm test` (Vitest) | **76/76 passed** across 4 files |
| Screenshot audit | **168/168 clean** |

Test files: `billing.test.ts` (20), `webhooks.test.ts` (15),
`security.test.ts` (22), `validation.test.ts` (19).

---

## 15. Known remaining issues

### Requires external credentials — cannot be completed in this build

Every one of these is **implemented and waiting**, not skipped. Each needs a
value from a provider dashboard that this build does not have.

| # | What | Why it is blocked | Required action |
| --- | --- | --- | --- |
| 1 | **Migrations applied to a live database** | No Supabase project | Run the 14 files in order. DEPLOYMENT.md §1.7 |
| 2 | **RLS policies exercised** | Same | Query as two users and confirm isolation. §1.8 |
| 3 | **A real generation** | No ClipSDK key | §2.4 |
| 4 | **Credit settlement against real usage** | Same | Compare the ledger to ClipSDK's usage page. §2.5 |
| 5 | **A real purchase** | No Dodo account | §4.6, then §4.7.7 for a live one |
| 6 | **Webhook delivery** | No public URL in this sandbox | §8.3 |
| 7 | **Contact email delivery** | No Resend key or verified domain | §5.5 |
| 8 | **Concurrency at the database level** | Needs Postgres | Two simultaneous `reserve_credits` calls |
| 9 | **`proxy.ts` session gate** | Written but not committed — it needs the Supabase env to run at all | DEPLOYMENT.md §1.6 + `SECURITY.md` §11 |

### Built but incomplete

| # | Gap | Impact |
| --- | --- | --- |
| 10 | `POST /api/uploads/multipart` has no route file | Large uploads cannot complete end to end. The storage functions exist; the wrapper does not |
| 11 | Server-side video probe is wired but runs no task | `readSourceCharacteristics` reads `source_videos.probe_*`, which nothing writes yet. Unmeasured sources are priced at the **elevated** rate, so customers are over-reserved rather than undercharged — the safe direction |
| 12 | `dashboardActions.createProject`, `deleteProject`, `cancelGeneration`, `retryGeneration`, `recutClip`, `updateProfile`, `deleteAccount` still return `not-implemented` | Nine buttons validate and then say nothing was stored. Named, not hidden |
| 13 | Admin content writes (`updateShowcaseItem`, `updateTestimonial`, `updateBrandLogo`, `updateSetting`, `markContactRead`) return `not-implemented` | The managers render real inventory and their gates work; persisting an edit does not |
| 14 | No `vite` in `devDependencies` | Installed with `--legacy-peer-deps`; the peer conflict should be resolved rather than bypassed |

### Content and legal blockers — deployment does not resolve these

| # | Item | Where |
| --- | --- | --- |
| 15 | Ten sample clips are unlicensed third-party footage of identifiable people | `docs/ASSET_REGISTER.md` §1 |
| 16 | Testimonial avatars are illustrations, not photographs of the named people | `docs/ASSET_REGISTER.md` §6 |
| 17 | Nine testimonials are unverified and unauthorised | `src/content/testimonials.ts` |
| 18 | Seven brand names have no confirmed relationship or wordmark licence | `src/content/brands.ts` |
| 19 | Legal pages need owner and lawyer review | `/privacy`, `/terms`, `/refund-policy` |
| 20 | The `vite` peer conflict is bypassed with `--legacy-peer-deps` | `package.json` |

---

## 16. Deployment instructions location

**[DEPLOYMENT.md](DEPLOYMENT.md)** — 749 lines, click-by-click, covering
Supabase, ClipSDK, Cloudflare R2, Dodo Payments, Resend, GitHub and Vercel,
with an environment variable reference, a launch checklist and a rollback
procedure.

Supporting documents: `README.md`, `ARCHITECTURE.md`, `API_DOCUMENTATION.md`,
`ENVIRONMENT_VARIABLES.md`, `SECURITY.md`, `docs/RESEARCH_SOURCES.md`.
