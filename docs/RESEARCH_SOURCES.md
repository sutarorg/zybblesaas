# Research sources

Everything read before implementation, what was verified from it, and where
that landed in the code. Accessed **3 December 2026**.

Official documentation first throughout. Where a third-party guide was used,
it was checked against the official source before anything was written.

---

## ClipSDK — the central integration

| Source | URL | Verified | Where it landed |
| --- | --- | --- | --- |
| Create clips | https://clipsdk.com/docs/clips | 3 Dec 2026 | `lib/clipsdk/client.ts` request types |
| Get a job | https://clipsdk.com/docs/jobs | 3 Dec 2026 | `ProviderJob` type, stage names, `poll_url` |
| Webhooks | https://clipsdk.com/docs/webhooks | 3 Dec 2026 | `lib/clipsdk/webhook.ts`, `/api/webhooks/clipsdk` |
| Pricing | https://clipsdk.com/pricing/ | 3 Dec 2026 | `lib/clipsdk/billing.ts`, `lib/dashboard/credits.ts` |

**Verified and acted on:**

- **Billing is `max(source cost, clip cost)`, not source length alone.** $0.03
  per source minute with every clip included, *or* $0.03 per clip minute —
  **$0.08** when the source exceeds 1920×1080, runs above 60 fps, or averages
  above 55 Mb/s for H.264 (20 Mb/s otherwise). The provider returns
  `pricing.basis` and `pricing.reason` and **no dollar amount**, so the cost is
  derived from those fields plus the published rate table. This is the single
  most consequential finding in the research: charging `ceil(source_minutes)`
  for every job would undercharge high-cost sources.
- **`usage.source_minutes`** is the authoritative billable quantity, and is `0`
  for a failed job — a failed job costs nothing.
- **Partial render failure bills only the share that rendered.**
- **`quality_multiplier` is always `1`.** The brief warned against assuming
  this field exists; it does exist and is documented as constant.
- **Idempotency-Key** header, 1–255 ASCII, honoured for 24 hours. Same key
  with a different body returns `409 IDEMPOTENCY_CONFLICT`.
- **3 concurrent jobs per account**, 200/day UTC, 20 GB uploads/day. A 4th
  gets `429` with `Retry-After`.
- **Webhook signature**: `Clipsdk-Signature: t=<unix>,v1=<hex>` where `v1` is
  HMAC-SHA256 of `"<t>.<raw body>"` keyed with the **whole** secret including
  its `whsec_` prefix. Constant-time compare; reject if `t` is more than 300 s
  from the clock.
- **Webhook retry schedule**: 5 attempts at 0 s, 10 s, 1 min 10 s, 6 min 10 s,
  36 min 10 s. Reply 2xx within **15 seconds** or it counts as failed.
- **`Idempotency-Key: <job id>:<outcome>`** is identical on every retry — the
  dedup key.
- **Files are deleted after 7 days.** Outputs must be copied into our own
  storage; nothing customer-facing may depend on a provider URL.
- **A job still open after 12 hours fails with `JOB_EXPIRED`.**
- Job failure codes: `INPUT_FETCH_FAILED`, `INPUT_UNSUPPORTED`,
  `INPUT_TOO_LONG`, `INPUT_TOO_SHORT`, `INPUT_TOO_LARGE`, `INPUT_CHANGED`,
  `NO_SPEECH`, `INSUFFICIENT_CREDIT`, `TIMEOUT`, `JOB_EXPIRED`, `INTERNAL`.

---

## Supabase

| Source | URL | Verified | Where it landed |
| --- | --- | --- | --- |
| API keys | https://supabase.com/docs/guides/getting-started/api-keys | 3 Dec 2026 | `lib/supabase/admin.ts`, `ENVIRONMENT_VARIABLES.md` |
| Migrating to new keys | https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys | 3 Dec 2026 | same |
| Auth with SSR (Next.js) | https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs | 3 Dec 2026 | `lib/supabase/server.ts` |
| Row Level Security | https://supabase.com/docs/guides/database/postgres/row-level-security | 3 Dec 2026 | every policy in `db/migrations/` |

**Verified and acted on:**

- **`anon` and `service_role` are deprecated for removal in early 2027.** The
  publishable key (`sb_publishable_…`) and secret key (`sb_secret_…`) are the
  current form, and this application uses them.
- **Those keys are not JWTs and must travel on the `apikey` header only.**
  Sending one on `Authorization: Bearer` as well makes the platform try to
  parse it as a JWT and reject the request with `Invalid JWT`. This is why
  `lib/supabase/admin.ts` has a fetch wrapper that strips the header — it is
  required for the new key model to work, not a workaround for our own bug.
- **Secret keys return 401 from a browser** (matched on User-Agent). Real
  protection is still never sending one there.
- **`getUser()` revalidates the JWT; `getSession()` does not.** In server code
  only `getUser()` is used.
- **`cookies()` is async since Next.js 15** and required as `await` in 16.
- **SECURITY DEFINER is required** for a function that reads `admin_roles`
  inside an RLS policy, or the policy recurses on itself. This is why
  `has_admin_role` / `is_admin` are `SECURITY DEFINER` with a locked
  `search_path`.

---

## Next.js

| Source | URL | Verified | Where it landed |
| --- | --- | --- | --- |
| Middleware → Proxy | https://nextjs.org/docs/messages/middleware-to-proxy | 3 Dec 2026 | `SECURITY.md` §2, deployment guide |
| Proxy file convention | https://nextjs.org/docs/app/api-reference/file-conventions/proxy | 3 Dec 2026 | same |
| Upgrade to version 16 | https://nextjs.org/docs/app/guides/upgrading/version-16 | 3 Dec 2026 | `next.config.ts` cache components |
| Proxy getting started | https://nextjs.org/docs/app/getting-started/proxy | 3 Dec 2026 | `SECURITY.md` §2 |

**Verified and acted on:**

- **`middleware.ts` is deprecated and renamed to `proxy.ts` in Next.js 16.**
  The project is on 16.4.6, so the deployment guide specifies `proxy.ts` with
  an exported `proxy` function. Shipping both files is a hard build error.
- **Proxy runs on Node.js only**; `runtime` is not configurable and setting it
  fails the build.
- **Proxy is not an authorization boundary.** Next.js says so directly: "it
  should not be used as a full session management or authorization
  solution", and "always verify authentication and authorization inside each
  Server Function rather than relying on Proxy alone". This is why
  `lib/authz` re-checks on every route.
- **`cacheComponents` forbids the `dynamic` segment config.** API routes mark
  themselves request-scoped with `await connection()` from `next/server`
  instead. This cost a build cycle to discover and is worth knowing.

---

## Cloudflare R2

| Source | URL | Verified | Where it landed |
| --- | --- | --- | --- |
| R2 overview | https://developers.cloudflare.com/r2/ | 3 Dec 2026 | `lib/storage/r2.ts` |
| Presigned URLs | https://developers.cloudflare.com/r2/api/s3/presigned-urls/ | 3 Dec 2026 | `presignUpload`, `presignDownload` |
| aws-sdk-js-v3 examples | https://developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3/ | 3 Dec 2026 | client construction |

**Verified and acted on:**

- **The S3 client needs `region: "auto"`** and
  `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` as the endpoint.
- **Presigned URLs cover GET, PUT, HEAD and DELETE only.** HTML form POST is
  **not** supported, so large uploads go through the S3 multipart API rather
  than a form post.
- **Expiry runs 1 second to 7 days** (604,800 s). Upload URLs are issued at
  30 minutes; download URLs at 10.
- **Specifying `ContentType` in `PutObjectCommand`** binds the content type
  into the signature, so a file cannot be uploaded as one type and served as
  another.
- **The R2 Workers binding cannot generate presigned URLs** — an S3 client is
  required.

---

## Dodo Payments

| Source | URL | Verified | Where it landed |
| --- | --- | --- | --- |
| Integration guide | https://docs.dodopayments.com/developer-resources/integration-guide | 3 Dec 2026 | `lib/payments/dodo.ts` |
| TypeScript SDK | https://docs.dodopayments.com/developer-resources/sdks/typescript | 3 Dec 2026 | `dodo()` client |
| Webhooks | https://docs.dodopayments.com/developer-resources/webhooks | 3 Dec 2026 | `verifyWebhook` |
| Next.js adaptor | https://docs.dodopayments.com/developer-resources/nextjs-adaptor | 3 Dec 2026 | route handler shape |

**Verified and acted on:**

- **Checkout Sessions, not the legacy payment-creation endpoints.**
  `client.checkoutSessions.create({ product_cart, customer, return_url })` →
  `{ session_id, checkout_url }`.
- **`checkout_url` is single-use and expires in 24 hours** — 15 minutes with
  `confirm: true`.
- **`environment` is `test_mode` or `live_mode`** and must match the key. A
  test key only works with `test_mode`.
- **Webhooks follow the Standard Webhooks spec.** Signature covers
  `{webhook-id}.{webhook-timestamp}.{raw body}`; the secret is base64-decoded
  after removing its `whsec_` prefix. **All three headers are required** —
  passing only the body does not verify. The SDK's `unwrap` implements this,
  so the code uses the SDK rather than a hand-rolled copy.
- **30-second webhook timeout.** Acknowledge fast, work in the background.
- **Event names**: `payment.succeeded`, `payment.failed`, `payment.processing`,
  `payment.cancelled`, `license_key.created`.
- **"Always fulfill on `payment.succeeded` from the webhook, not on the browser
  redirect."** Quoted because it is the rule the whole credit-grant path is
  built on.
- **Store `webhook-id`** to detect and skip duplicates.

---

## Resend

| Source | URL | Verified | Where it landed |
| --- | --- | --- | --- |
| Send with Node.js | https://resend.com/docs/send-with-nodejs | 3 Dec 2026 | `lib/mail/resend.ts` |
| Node.js | https://resend.com/nodejs | 3 Dec 2026 | same |

**Verified and acted on:**

- **The SDK returns `{ data, error }` and does not throw.** Every call checks
  `error` explicitly; try/catch is used only for genuinely unexpected throws.
- **`from` must be on a verified domain** or delivery returns 403. The
  sandbox sender `onboarding@resend.dev` only delivers to the account's own
  address.
- **The API does not support CORS**, by design — it is called server-side only.
- **Idempotency keys** are supported on `send`, which is what stops a retried
  task sending the same email twice.

---

## Search, performance and accessibility

| Source | URL | What it informed |
| --- | --- | --- |
| Google Search Central | https://developers.google.com/search/docs | Technical SEO; no ranking promises |
| SaaS data table patterns (2026) | https://www.saasui.design/blog/saas-data-table-ux-patterns | Sticky headers, visible scale, empty vs no-results |
| Admin panel design principles | https://taqwah.agency/blog/saas-admin-panel-design-guide | Information hierarchy, audit trail fields |
| RBAC UX | https://delbuenostudio.com/rbac-ux-permissions-design/ | Explain-access provenance, sensitive-first ordering |

Performance targets follow current Core Web Vitals (LCP ≤ 2.5 s, INP ≤ 200 ms,
CLS ≤ 0.1). The application is measured rather than assumed to meet them, and
no page claims a sub-second response time.

---

## Not used

| Source | Why not |
| --- | --- |
| Older ClipSDK snippets found in blog posts | Superseded by the official docs, which describe a `pricing` object with no dollar amount and a clip-minute rate those posts omit |
| `@supabase/auth-helpers-nextjs` | Deprecated in favour of `@supabase/ssr` |
| Dodo legacy payment-creation endpoints | Superseded by Checkout Sessions for new integrations |
| Third-party "best video API" comparisons | Marketing, not documentation |
