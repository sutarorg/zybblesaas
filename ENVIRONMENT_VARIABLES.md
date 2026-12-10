# Environment variables

Every variable the application reads, what it is for, where it comes from and
who may see it. This table is generated from `ENV_REFERENCE` in
`src/lib/env.ts`, which is the single place the code reads configuration — so
if a variable is not here, the code does not use it.

Never commit real values. `.env.local` is for development; production values
live in the hosting provider's environment settings.

---

## The table

| Variable | Required | Source | Purpose | Public / Private |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Yes | Deployment | Canonical site URL. Canonical tags, Open Graph URLs, absolute links. | **Public** |
| `APP_BASE_URL` | Yes | Deployment | Server-side base URL. Builds absolute webhook callback URLs. | Private |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase → Settings → API | Supabase project URL. | **Public** |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase → Settings → API | Publishable key (`sb_publishable_…`). Low privilege, everything gated by RLS. | **Public** |
| `SUPABASE_SECRET_KEY` | Yes | Supabase → Settings → API | Secret key (`sb_secret_…`). Bypasses RLS. Trusted server code only. | Private |
| `CLIPSDK_API_KEY` | Yes | ClipSDK → API keys | Creates and reads clip jobs. | Private |
| `CLIPSDK_WEBHOOK_SECRET` | Yes | ClipSDK → API keys | Verifies `Clipsdk-Signature`. Includes the `whsec_` prefix. | Private |
| `R2_ACCOUNT_ID` | Yes | Cloudflare → R2 | Cloudflare account id, used to build the S3 endpoint. | Private |
| `R2_ENDPOINT` | No | Derived | S3 endpoint. Defaults to `https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com`. | Private |
| `R2_ACCESS_KEY_ID` | Yes | Cloudflare → R2 API tokens | Bucket-scoped token access key. | Private |
| `R2_SECRET_ACCESS_KEY` | Yes | Cloudflare → R2 API tokens | Bucket-scoped token secret. | Private |
| `R2_PRIVATE_BUCKET` | Yes | Cloudflare → R2 | Uploads, generated clips, private posters and subtitles. Keep private. | Private |
| `R2_PUBLIC_BUCKET` | Yes | Cloudflare → R2 | Approved showcase media only. | Private |
| `R2_PUBLIC_BASE_URL` | Yes | Cloudflare → R2 custom domain | Public URL serving the showcase bucket. | Private |
| `DODO_PAYMENTS_API_KEY` | Yes | Dodo → Developer → API keys | Payment API. Mode must match `DODO_PAYMENTS_ENVIRONMENT`. | Private |
| `DODO_PAYMENTS_WEBHOOK_KEY` | Yes | Dodo → Developer → Webhooks | Standard Webhooks signing secret. | Private |
| `DODO_PAYMENTS_ENVIRONMENT` | Yes | Configuration | `test_mode` while building, `live_mode` in production. | Private |
| `DODO_PRODUCT_STARTER` | Yes | Dodo → Products | Product id for the $9 / 100 credit pack. | Private |
| `DODO_PRODUCT_CREATOR` | Yes | Dodo → Products | Product id for the $19 / 250 credit pack. | Private |
| `DODO_PRODUCT_STUDIO` | Yes | Dodo → Products | Product id for the $39 / 600 credit pack. | Private |
| `RESEND_API_KEY` | Yes | Resend → API keys | Sending key, restricted to sending. | Private |
| `RESEND_FROM_EMAIL` | Yes | Resend → Domains | Verified sender on a configured domain. | Private |
| `CONTACT_INBOX_EMAIL` | Yes | Owner decision | Destination for public contact messages. | Private |
| `CRON_SECRET` | Yes | Generated | Authenticates `/api/internal/*` worker and cron calls. | Private |

---

## What "required" means

A variable is required by the feature it configures, not by the whole
application. Each part of the code reads only its own service's variables, so
a missing `CONTACT_INBOX_EMAIL` stops the contact form and nothing else: a
purchase, an upload and a generation all keep working. The error names the
variable and appears in the server log beside the request that needed it.

Two consequences worth knowing before a launch:

- A payment needs the Dodo variables, the Supabase variables and
  `APP_BASE_URL`. It does not need R2, ClipSDK, Resend or the contact inbox.
- A Dodo product id that is not set does not stop anything else either. That
  pack simply cannot be bought, and checkout says payments are not configured
  instead of failing.

---

## What "public" means

A variable prefixed `NEXT_PUBLIC_` is compiled into the browser bundle and is
readable by anyone who opens the page source. Only three variables are in that
category, and all three are safe by design:

- the app URL,
- the Supabase project URL,
- the Supabase **publishable** key, which carries low privilege and can reach
  only what Row Level Security permits.

**Everything else is server-side.** The Supabase secret key in particular
bypasses RLS entirely, and `src/lib/env.ts` is written so it cannot be read
from a client component without a build error.

---

## Files

| File | Use | Committed? |
| --- | --- | --- |
| `.env.example` | Template with descriptions. Safe to commit — it contains no values. | Yes |
| `.env.local` | Development values. | **Never** |
| `.env.production` | Not used. Production values belong in the host's environment settings. | Never |

Create `.env.local` by copying `.env.example` and filling in the values. The
development values should point at a **development** Supabase project,
**test-mode** Dodo credentials and R2 buckets that are not the production
ones.

---

## Environment scope

| Variable | Development | Preview | Production |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | The preview URL | The live domain |
| `APP_BASE_URL` | `http://localhost:3000` | The preview URL | The live domain |
| `NEXT_PUBLIC_SUPABASE_URL` | Dev project | Dev or staging project | Production project |
| `SUPABASE_SECRET_KEY` | Dev secret | Staging secret | Production secret |
| `CLIPSDK_API_KEY` | Test key | Test key | Live key |
| `CLIPSDK_WEBHOOK_SECRET` | Test webhook secret | Test secret | Live webhook secret |
| `R2_*` | Dev buckets | Staging buckets | Production buckets |
| `DODO_PAYMENTS_ENVIRONMENT` | `test_mode` | `test_mode` | `live_mode` |
| `DODO_PAYMENTS_API_KEY` | Test key | Test key | Live key |
| `DODO_PAYMENTS_WEBHOOK_KEY` | Test webhook secret | Test secret | Live webhook secret |
| `DODO_PRODUCT_*` | Test products | Test products | Live products |
| `RESEND_API_KEY` | Restricted sending key | Same | Production key |
| `RESEND_FROM_EMAIL` | Verified dev domain | Verified domain | Production domain |
| `CONTACT_INBOX_EMAIL` | Owner inbox | Owner inbox | Owner inbox |
| `CRON_SECRET` | `openssl rand -hex 32` | Separate value | Separate value |

**Two rules that matter:**

1. **`DODO_PAYMENTS_ENVIRONMENT` and `DODO_PAYMENTS_API_KEY` must agree.** A
   test-mode key only works with `test_mode`; a live key only with `live_mode`.
   A mismatch produces an authentication failure at checkout, not a confusing
   partial success.
2. **`CLIPSDK_WEBHOOK_SECRET` and `CLIPSDK_API_KEY` come as a pair.** Each API
   key has its own signing secret. Rotating one without the other stops
   webhook verification.

---

## Key rotation

| Key | Rotation | Notes |
| --- | --- | --- |
| Supabase secret key | Create a named key per service, then disable the old one | The new key model supports independent rotation per component |
| ClipSDK API key | Create a new key in the ClipSDK dashboard, deploy, then revoke the old | The webhook secret changes with it |
| R2 credentials | Create a new bucket-scoped token, deploy, then revoke | Keep the token scoped to the two buckets only |
| Dodo API key | Create a new key, deploy, then revoke | Test and live keys are separate |
| Dodo webhook secret | Create a new webhook endpoint or rotate its secret | Deploy before Dodo starts signing with it |
| Resend API key | Create a restricted key, deploy, then revoke | Restrict to sending only |
| `CRON_SECRET` | Generate a new value, update the host and the scheduler together | Brief window where both values work is not possible — update both sides at once |

Rotation is worth rehearsing before it is needed. The deployment guide walks
through the first rotation of each.
