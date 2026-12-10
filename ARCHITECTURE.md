# Architecture

Zybble is a modular monolith: one Next.js application, one PostgreSQL
database, and four external services. There is no queue broker, no second
database, no service mesh — each of those would add a failure mode without
solving one.

---

## 1. Shape

```
                      ┌───────────────────────────────┐
   browser ──────────▶│  Next.js App Router           │
                      │  Server Components + handlers │
                      └───────┬───────────────────────┘
                              │
        ┌─────────────────────┼──────────────────────┐
        │                     │                      │
        ▼                     ▼                      ▼
 ┌─────────────┐      ┌──────────────┐       ┌──────────────┐
 │ Supabase    │      │ Cloudflare R2│       │ ClipSDK      │
 │ Auth + DB   │      │ media        │       │ AI processing│
 │ RLS, Realtime│      └──────────────┘       └──────────────┘
 └─────────────┘
        │                                           
        │            ┌──────────────┐              
        └───────────▶│ task_queue   │◀── worker ── kick + cron
                     │ (Postgres)   │
                     └──────────────┘
                              │
                              ▼
                     ┌────────────────┐
                     │ Dodo Payments  │  Resend
                     └────────────────┘
```

---

## 2. Why each piece is here

| Choice | Reason | What was rejected |
| --- | --- | --- |
| **PostgreSQL task queue** | Credit reservation and the job that spends it must commit together. A separate broker puts a window between "reserved" and "started" where one exists and the other does not. `FOR UPDATE SKIP LOCKED` claims atomically with no coordination. | Redis + BullMQ, SQS, Supabase Queues |
| **Next.js Route Handlers** | The API is the same deployable as the UI, so a type change moves both at once. | A separate API service |
| **Supabase Postgres + RLS** | Row-level security is enforced where the data lives. A bug in the API cannot leak a row the database refuses to return. | Application-level checks alone |
| **Cloudflare R2** | S3-compatible, no egress fees, and a public bucket for showcase media that a CDN can serve. | S3 (egress), Cloudinary (cost at video scale) |
| **ClipSDK** | Does the video work. Nothing in this application encodes video — a Vercel function cannot and should not. | Self-hosted ffmpeg |
| **Dodo Payments** | One-time purchases without a merchant account, with a Checkout Sessions API and Standard Webhooks. | Stripe (not available to this business) |
| **Resend** | Transactional email with a typed SDK that returns errors rather than throwing. | SMTP (deliverability), SES (setup) |

**Not added:** Redis, Kubernetes, a custom rendering farm, a second database,
a message broker. Each would need a reason this scale does not have.

---

## 3. Layers

```
route handler        auth → validate → authorize → act → respond
        │
service module       lib/{credits,generation,payments,storage,mail}
        │
data boundary        lib/{dashboard,admin}/data.ts   →  Query<T>
        │
Supabase clients     lib/supabase/{server,admin,client}.ts
```

| Layer | Rule |
| --- | --- |
| **Route handlers** | Thin. Authenticate, validate with Zod, call one service, return one response shape. No business logic. |
| **Service modules** | Own one concern each. Never import a React component. |
| **Data boundaries** | The only modules pages import. Every read returns `Query<T>`; every write returns `ActionResult<T>`. |
| **Supabase clients** | Three, with different trust levels. `client` is browser-safe; `server` is cookie-based and RLS-scoped; `admin` holds the secret key and bypasses RLS. |

The client/server split is enforced by the module graph, not by convention: a
client component that imported `lib/supabase/server` would drag `next/headers`
into the browser bundle and fail the build. That is why `capabilities.ts` and
`actions.ts` exist as separate modules with no server dependencies.

---

## 4. Data model

17 tables. Full schema in `db/migrations/`; the compiled types are in
`src/lib/supabase/database.types.ts`.

| Area | Tables |
| --- | --- |
| Identity | `profiles`, `admin_roles` |
| Projects | `projects`, `source_videos` |
| Processing | `generations`, `clips`, `clip_assets` |
| Money | `credit_accounts`, `credit_ledger`, `checkout_orders` |
| Plumbing | `webhook_events`, `task_queue` |
| Marketing | `showcase_clips`, `testimonials`, `brand_logos` |
| Contact | `contact_submissions` |
| Governance | `admin_audit_logs` |

Two design decisions worth knowing:

**`admin_roles` is separate from `profiles`.** An administrative flag on an
editable profile would let a user grant themselves one. The table has no
user-writable policy.

**`credit_ledger` and `admin_audit_logs` are append-only**, enforced by
triggers. Corrections are new compensating rows.

---

## 5. The money path

```
POST /api/generations
  ├─ validate settings against ClipSDK's documented ranges
  ├─ preflight the source's resolution / frame rate / bitrate
  ├─ estimate credits (conservative: elevated rate unless proven standard)
  ├─ reserve_credits()         ── atomic, ledger row + balance in one txn
  └─ insert generation, enqueue submit

POST /api/webhooks/clipsdk
  ├─ verify Clipsdk-Signature (HMAC, constant-time, 300s window)
  ├─ persist webhook_events (unique on provider event id)
  └─ enqueue generation.processed  → respond 2xx within 15s

worker
  ├─ generation.processed  → normalise clips, enqueue asset copies
  ├─ generation.copy_assets → download from provider → store in private R2
  └─ generation.settle      → cost from pricing.basis → settle_credits()
                              └─ never charges more than was reserved
```

Billing follows ClipSDK's actual rule: a job costs **whichever is greater** of
source minutes × $0.03 and clip minutes × $0.03 (or $0.08 for a high-cost
source), and the provider's `pricing.basis` says which applied. Credits are
`ceil(cost / 0.03)`.

---

## 6. The data boundary contract

```ts
type Query<T> =
  | { state: "loading" }
  | { state: "unavailable"; reason: string }   // we cannot look
  | { state: "error"; message: string }        // it failed
  | { state: "empty" }                         // there is genuinely nothing
  | { state: "ready"; data: T };
```

`unavailable` and `empty` are different answers to different questions, and
the UI treats them differently. A customer who cannot be told apart from a
customer with nothing is the failure this type exists to prevent.

Every page handles all five states, which is why Phase 6 replaced the bodies
of one module and changed nothing above it.

---

## 7. Where things are

| Path | Holds |
| --- | --- |
| `src/app/(marketing)` | Public site |
| `src/app/(auth)` | Sign-in and email links |
| `src/app/(dashboard)` | Customer application |
| `src/app/(admin)` | Administration panel |
| `src/app/api` | Route handlers |
| `src/lib/supabase` | Clients + generated types |
| `src/lib/credits` | The ledger |
| `src/lib/generation` | The processing pipeline |
| `src/lib/payments` | Catalogue, Dodo, reconciliation |
| `src/lib/storage` | R2 + the video probe |
| `src/lib/clipsdk` | Provider client, billing, webhooks |
| `src/lib/queue` | Task queue |
| `src/lib/mail` | Resend + templates |
| `src/lib/authz` | Authorization and rate limiting |
| `db/migrations` | Versioned schema and RLS |
| `tests` | Vitest unit and integration tests |
