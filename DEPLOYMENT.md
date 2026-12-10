# Deployment guide

Configuring and launching Zybble from zero, step by step. Written for someone
who has not used these services before: every click is named, and every value
says where to find it.

**Read this first.** The application needs all five services. It will build
without them and then fail at the first request — deliberately, because a
half-configured payment or credit system is worse than one that refuses to
start. Nothing here takes real money until step 8 says so.

Estimated time: 2–3 hours for the first run, most of it waiting on account
verification.

---

## Table of contents

1. [Supabase](#1-supabase)
2. [ClipSDK](#2-clipsdk)
3. [Cloudflare R2](#3-cloudflare-r2)
4. [Dodo Payments](#4-dodo-payments)
5. [Resend](#5-resend)
6. [GitHub](#6-github)
7. [Vercel](#7-vercel)
8. [Local setup and testing](#8-local-setup-and-testing)
9. [Launch checklist](#9-launch-checklist)
10. [Rollback](#10-rollback)

---

## 1. Supabase

Supabase holds every account, every project, every clip record and every
credit movement.

### 1.1 Create an account

1. Go to **https://supabase.com** and click **Start your project**.
2. Sign in with GitHub — this makes step 7 easier later.
3. If asked for an organisation name, use your company name. You cannot change
   it easily afterwards.

### 1.2 Create a development project

1. From the dashboard, click **New project**.
2. **Name:** `zybble-dev`.
3. **Database password:** generate a strong one and save it in a password
   manager. There is no way to recover it, and you will need it for step 1.7.
4. **Region:** choose the one closest to your users. This cannot be changed
   later without creating a new project.
5. Click **Create new project**. Wait about two minutes.

### 1.3 Create a production project

Repeat step 1.2 with the name `zybble-production`. Keep the two apart from the
start — a development key pointed at production is the most expensive
mistake in this guide.

### 1.4 Find the project URL and keys

For **each** project:

1. In the left sidebar, click the **project** to open it.
2. Click **Settings** (the gear, bottom left) → **API**.
3. Copy these three values:

| What | Where it appears | Goes into |
| --- | --- | --- |
| Project URL | "Project URL" | `NEXT_PUBLIC_SUPABASE_URL` |
| Publishable key | "Publishable key" — starts `sb_publishable_` | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| Secret key | "Secret keys" — starts `sb_secret_` | `SUPABASE_SECRET_KEY` |

> **Use the publishable and secret keys, not `anon` and `service_role`.**
> Supabase is removing the older keys in early 2027. If your project shows
> only `anon` and `service_role`, click **Create new API keys** first.

The **secret key must never be pasted into a browser, a client component or a
public repository.** It bypasses every permission the database has.

### 1.5 Configure authentication

1. In the sidebar click **Authentication** → **Sign In / Providers**.
2. Under **Email**, confirm **Email** is enabled (it is by default).
3. Set **Confirm email** to **Enabled** for production. For development you
   may disable it to skip the verification step — but re-enable it before
   launch.
4. Under **Password length**, set at least **8** characters. The application's
   client-side rule matches this.

### 1.6 Configure redirect URLs

Email links need to know where to send the user back.

1. **Authentication** → **URL Configuration**.
2. **Site URL**: `http://localhost:3000` for development, `https://yourdomain.com`
   for production.
3. **Redirect URLs** — add every one of these:
   - `http://localhost:3000/auth/callback`
   - `https://yourdomain.com/auth/callback`
   - Your Vercel preview URL pattern: `https://*-your-project.vercel.app/auth/callback`
4. Click **Save**.

A link that lands anywhere else returns the user to Supabase's own page, which
looks like a failure.

### 1.7 Apply the database migrations

The schema is in `db/migrations/` and must be applied **in number order**.
Each file depends on the ones before it.

**From the dashboard:**

1. In the sidebar click **SQL Editor**.
2. Open `0001_extensions_and_helpers.sql`, copy its contents, paste into the
   editor, and click **Run**. Confirm it reports success.
3. Repeat for `0002` through `0020`, in order. Do not skip one.

**From the command line** (faster for 20 files):

```bash
# install psql if you do not have it
# the connection string is in Settings → Database → Connection string
for file in db/migrations/*.sql; do
  psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f "$file"
done
```

`ON_ERROR_STOP=1` matters: without it `psql` carries on after a failed
statement and applies the rest of the file to a half-changed schema.

**Verify it worked:**

1. In the dashboard click **Table Editor**.
2. You should see all 19 tables: `profiles`, `admin_roles`, `credit_accounts`,
   `projects`, `source_videos`, `generations`, `clips`, `clip_assets`,
   `credit_ledger`, `checkout_orders`, `webhook_events`, `task_queue`,
   `showcase_clips`, `testimonials`, `brand_logos`, `contact_submissions`,
   `admin_audit_logs`, `admin_notes`, `support_messages`.
3. Click **`testimonials`** → **Select rows**. You should see 9 rows with real
   names. Click **`showcase_clips`** and you should see 10.

If those tables are empty, `0010_seed_content.sql` did not run.

**Confirm the last four migrations are in place.** The SQL editor keeps no
migration history, so this looks for what `0017`, `0018`, `0019` and `0020`
each add. Paste it into the SQL Editor and run:

```sql
select
  (select count(*) from information_schema.columns
     where table_schema = 'public' and table_name = 'generations'
       and column_name in ('from_generation_id', 'from_provider_job_id'))
    as follow_up_columns,            -- 0017: expect 2
  (select is_nullable from information_schema.columns
     where table_schema = 'public' and table_name = 'source_videos'
       and column_name = 'size_bytes')
    as size_bytes_nullable,          -- 0017: expect YES
  (select count(*) from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'grant_credits')
    as grant_credits_overloads,      -- 0019: expect 1
  (select pronargs from pg_proc p
     join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'grant_credits')
    as grant_credits_parameters,     -- 0019: expect 10
  has_function_privilege(
    'service_role',
    'public.grant_credits(uuid, integer, ledger_kind, text, text, uuid, jsonb, text, uuid, text)',
    'EXECUTE') as service_role_may_execute,   -- expect true
  has_function_privilege(
    'authenticated',
    'public.grant_credits(uuid, integer, ledger_kind, text, text, uuid, jsonb, text, uuid, text)',
    'EXECUTE') as authenticated_may_execute,  -- expect false
  (select count(*) from pg_policies
     where schemaname = 'public' and tablename = 'credit_accounts')
    as credit_accounts_policies      -- 0020: expect 1
```

`credit_accounts_policies` of 0 means `0020` has not been applied. Until it
is, a signed-in customer cannot read their own balance: `/dashboard` shows
"Not connected" on its credit and generation cards and `/dashboard/credits`
shows "Balance could not be read".

Then run these three calls. None of them writes anything: each is refused by
a rule before it reaches the ledger, and the message is the proof that the
rule is there.

```sql
select * from public.grant_credits(
  '00000000-0000-0000-0000-000000000000', 0, 'purchase', 'verify', 'verification');
-- A movement of zero credits does nothing.

select * from public.grant_credits(
  '00000000-0000-0000-0000-000000000000', 100, 'refund', 'verify', 'verification');
-- A refund reversal must be a negative amount.        (0018)

select * from public.grant_credits(
  '00000000-0000-0000-0000-000000000000', 100, 'promotional_grant', 'verify', 'verification');
-- A promotional grant must record who made it.       (0019)
```

"Grant must be a positive number of credits." means `0018` has not been
applied. "No credit account exists for this user." from the third call means
`0019` has not.

### 1.8 Verify row-level security

1. **Authentication** → **Policies**.
2. Every table above should show **"RLS enabled"** with at least one policy.
3. The five most important checks:
   - `credit_accounts` has **exactly one policy, and it is SELECT** — a
     customer reads their own balance and nothing else. With none, the
     balance is invisible to its owner (see `0020`).
   - `credit_ledger` has **no INSERT/UPDATE/DELETE policy** — only SELECT.
   - `admin_roles` has **no INSERT/UPDATE/DELETE policy**.
   - `admin_audit_logs` has **no INSERT/UPDATE/DELETE policy**.
   - `contact_submissions` has **no write policy**.

If any of those has a write policy, do not continue: something is wrong with
the migration order.

### 1.9 Create your administrator account securely

There is no admin sign-up page, by design. Do this instead:

1. Go to the site and register normally through **/signup**. Verify the email.
2. In the Supabase dashboard, **Authentication** → **Users**, find yourself and
   copy your **User ID**.
3. **SQL Editor**, and run:

```sql
insert into public.admin_roles (user_id, role, operational_role, granted_by, reason)
values ('YOUR-USER-ID-HERE', 'super_admin', 'owner', 'YOUR-USER-ID-HERE', 'Initial owner grant at deployment');
```

4. Sign out and back in. `/admin` should now load.

`role` is the privilege tier (`admin` or `super_admin`); `operational_role` is
what you actually do there (`owner`, `finance`, `support`, `content`,
`auditor`). A `super_admin` holds every permission regardless.

---

## 2. ClipSDK

ClipSDK does the AI work: transcription, moment ranking, reframing and
caption rendering.

### 2.1 Create an account

1. Go to **https://clipsdk.com/signup** and register.
2. New accounts start with **$1 of free credit** (33 minutes of video), enough
   to run a real end-to-end test before paying anything.

### 2.2 Get an API key and webhook secret

1. Open the ClipSDK dashboard and go to **API keys**.
2. Click **Create key**. Give it a name like `zybble-production`.
3. Copy the **API key** → `CLIPSDK_API_KEY`.
4. Copy the **webhook signing secret** → `CLIPSDK_WEBHOOK_SECRET`.
   It starts with `whsec_` and **the prefix is part of the value** — do not
   strip it, and do not base64-decode it. The verification code signs with the
   whole string exactly as issued.

These two are a pair. Each API key has its own signing secret; rotating one
without the other stops webhook verification.

### 2.3 Configure the callback URL

ClipSDK sends the finished job to the `webhook_url` in each request rather
than a dashboard setting, so the application tells it where to call. There is
nothing to configure here — but the URL must be:

```
https://yourdomain.com/api/webhooks/clipsdk
```

It must be `https`, on the default port, with no username or password.

### 2.4 Test an actual generation

1. Deploy the app (steps 6 and 7) and sign in.
2. Upload a short video — a few minutes is enough, and the free credit covers
   it.
3. Click **Generate Clips**.
4. In the ClipSDK dashboard, look at **Jobs**. You should see the job appear
   and move through `fetching` → `transcribing` → `ranking` → `rendering`.
5. When it finishes, your dashboard should show clips within a minute or two.

If the job succeeds in ClipSDK but no clips appear in Zybble, the webhook is
not reaching your endpoint. Check **Vercel → Deployments → Functions → Logs**
for `/api/webhooks/clipsdk` and confirm the request is arriving.

### 2.5 Inspect provider usage and verify pricing

1. In the ClipSDK dashboard, open **Usage**.
2. Compare the billed amount against the job's source length:
   - $0.03 per source minute, with every clip included up to 1080p60 and 20 Mb/s.
   - **$0.08 per clip minute** if the source is above 1080p, above 60 fps, or
     above 55 Mb/s for H.264 (20 Mb/s for other codecs).
   - $0.02 per source minute past 2,000 minutes in a UTC month.
3. A job costs **whichever of the two is greater**. The job's `pricing.basis`
   field says which was applied.

If their pricing has changed since 3 December 2026, update
`RATE_TABLE` in `src/lib/clipsdk/billing.ts` and `CREDIT_POLICY.usdPerCredit`
in `src/lib/dashboard/credits.ts` before launch. Both record the date they were
last verified.

---

## 3. Cloudflare R2

Two buckets with different rules: one that is never public, one that is.

### 3.1 Create the buckets

1. Go to **https://dash.cloudflare.com** and sign in (or create an account).
2. In the sidebar click **R2**. If prompted, enable R2 — there is a free tier.
3. Click **Create bucket**, name it `zybble-private`, region closest to your
   users, **Storage class: Standard**. Click **Create**.
4. Repeat for `zybble-showcase`.

**The private bucket must stay private.** Do not connect a custom domain to it
and do not enable public access. Every file a customer uploads lives there.

### 3.2 Get the account ID

1. In the R2 sidebar, click **Overview**.
2. On the right, copy **Account ID** → `R2_ACCOUNT_ID`.
3. `R2_ENDPOINT` is derived automatically: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`.
   You only need to set it explicitly if you use a custom endpoint.

### 3.3 Create bucket-scoped credentials

1. In R2, click **Manage R2 API Tokens** (top right of the Overview page).
2. Click **Create API token**.
3. **Token name:** `zybble-app`.
4. **Permissions:** Object Read & Write.
5. **Specify buckets:** select `zybble-private` **and** `zybble-showcase`.
   Do not select "Apply to all buckets" — a scoped token limits the damage if
   it leaks.
6. Click **Create API token**.
7. Copy **Access Key ID** → `R2_ACCESS_KEY_ID` and **Secret Access Key** →
   `R2_SECRET_ACCESS_KEY`. The secret is shown once.

### 3.4 Configure CORS

The browser uploads directly to R2 with a presigned URL, so R2 must accept
cross-origin requests from your domain.

1. Open a terminal and create `r2-cors.json`:

```json
[
  {
    "AllowedOrigins": ["https://yourdomain.com", "http://localhost:3000"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3600
  }
]
```

2. Apply it with the AWS CLI (R2 is S3-compatible):

```bash
aws s3api put-bucket-cors \
  --bucket zybble-private \
  --cors-configuration file://r2-cors.json \
  --endpoint-url https://<ACCOUNT_ID>.r2.cloudflarestorage.com
```

Without this, every upload fails with a CORS error in the browser console and
the server never sees the file.

### 3.5 Public showcase custom domain

1. In R2, click the `zybble-showcase` bucket → **Settings**.
2. Under **Public Development URL** or **Custom Domains**, click **Connect**.
3. Enter `media.yourdomain.com` and follow the DNS instructions Cloudflare
   gives you (a CNAME record).
4. Wait for it to show **Active**, then copy the URL → `R2_PUBLIC_BASE_URL`
   (including `https://`).

This bucket holds only approved marketing media. Customer video never goes in
it.

### 3.6 Test presigned uploads and downloads

1. Deploy the app and sign in.
2. Upload a short video through the dashboard.
3. In the R2 dashboard, open `zybble-private` → `users/…/sources/…`. The file
   should be there.
4. Generate clips. When they finish, `users/…/clips/…` should contain MP4s.
5. Click **Download** on a clip. It should download and the link should stop
   working after about ten minutes.

---

## 4. Dodo Payments

Sells the three credit packs. **Nothing takes real money in test mode.**

### 4.1 Create an account

1. Go to **https://dashboard.dodopayments.com** and register.
2. Keep the **Live Mode** switch in the sidebar **off** while building.

### 4.2 Complete business verification

Dodo requires verification before live payments. Start it now — it can take
days:

1. Click your organisation → **Verification** (or **Business details**).
2. Submit the requested identity and business documents.
3. Wait for approval. You can build and test everything else meanwhile.

### 4.3 Create the three one-time products

For each of Starter, Creator and Studio:

1. In the sidebar click **Products** → **Create product**.
2. **Type:** One-time.
3. **Name:** `Zybble Starter` / `Zybble Creator` / `Zybble Studio`.
4. **Price:** 9 / 19 / 39, currency **USD**.
5. **Description:** `100 Zybble credits` / `250 Zybble credits` / `600 Zybble credits`.
6. Click **Create**.
7. Copy the **Product ID** (starts `pdt_`) into:
   `DODO_PRODUCT_STARTER` / `DODO_PRODUCT_CREATOR` / `DODO_PRODUCT_STUDIO`.

### 4.4 Create a test API key

1. **Developer** → **API keys** → **Create key**.
2. Make sure **Live Mode is off** — a test key starts with a different prefix
   and works only in test mode.
3. Copy it → `DODO_PAYMENTS_API_KEY`.
4. Set `DODO_PAYMENTS_ENVIRONMENT=test_mode`.

### 4.5 Create a test webhook

1. **Developer** → **Webhooks** → **Create endpoint**.
2. **URL:** `https://yourdomain.com/api/webhooks/dodo` (use your ngrok or
   preview URL while testing).
3. Select the events: `payment.succeeded`, `payment.failed`,
   `payment.processing`, `payment.cancelled`, and the refund/dispute events.
4. Click **Create**.
5. Open the endpoint's **Overview** tab and copy the **signing secret** →
   `DODO_PAYMENTS_WEBHOOK_KEY`. It starts with `whsec_`.

### 4.6 Verify a successful purchase

1. Deploy, sign in, go to **Pricing** and click **Buy credits** on any pack.
2. You are sent to Dodo's hosted checkout. Use Dodo's **test card** — the
   dashboard lists current test numbers under **Developer** → **Testing**.
3. Complete the payment. You are returned to `/dashboard/purchases`.
4. Within a few seconds the order should show **Paid** and your credit balance
   should rise by the pack's credits.
5. Check **Dodo → Webhooks** for a `payment.succeeded` delivery with a 2xx
   response.
6. Check the app's `/admin/webhooks` for the same event.

If the order stays **Pending**: the webhook is not arriving. Check the
endpoint URL and the signing secret.

If the webhook arrives but credits do not increase: look at
`/admin/webhooks` for a rejected signature, and confirm
`DODO_PAYMENTS_WEBHOOK_KEY` is the secret from **this** endpoint.

### 4.7 Go live

Only after 4.3–4.6 pass in test mode:

1. In Dodo, turn **Live Mode** on.
2. Create the three products again in live mode and copy the **new** product
   ids — test ids do not work in live mode.
3. **Developer** → **API keys** → **Create key** with Live Mode on. Copy it.
4. **Developer** → **Webhooks** → **Create endpoint** for
   `https://yourdomain.com/api/webhooks/dodo`. Copy its signing secret.
5. Update all six values: `DODO_PAYMENTS_API_KEY`,
   `DODO_PAYMENTS_WEBHOOK_KEY`, `DODO_PAYMENTS_ENVIRONMENT=live_mode`, and the
   three `DODO_PRODUCT_*` ids.
6. Redeploy (environment changes need a redeploy to take effect).
7. Make one **real small purchase** — the $9 pack — and confirm the money
   lands and the credits arrive. Refund it from the Dodo dashboard afterwards
   if you like.

**Do not skip 4.7.7.** A live payment path that has never been exercised is
the most common launch-day failure.

---

## 5. Resend

Sends contact notifications, purchase receipts and generation updates.

### 5.1 Create an account

1. Go to **https://resend.com** and register.

### 5.2 Add and verify a sending domain

1. Click **Domains** → **Add domain**.
2. Enter `yourdomain.com`. Click **Add**.
3. Resend shows DNS records: typically **DKIM** (a TXT or CNAME) and **SPF**
   (a TXT). Your DNS host is Cloudflare if you followed step 3.5 — open
   **Cloudflare → DNS → Add record** and add each one exactly as shown.
4. Click **Verify DNS records**. It can take an hour to propagate.

> The default sender `onboarding@resend.dev` is a sandbox that only delivers
> to your own account email. **Verify your own domain before launch.**

### 5.3 Create a restricted sending key

1. **API keys** → **Create key**.
2. **Permission:** Sending only. Do not grant full access to a key this
   application uses.
3. Copy it → `RESEND_API_KEY`.

### 5.4 Configure the sender

Set `RESEND_FROM_EMAIL` to an address on the verified domain, in this form:

```
Zybble <no-reply@yourdomain.com>
```

The domain part must match a verified domain exactly, or delivery returns 403.

### 5.5 Test contact form delivery

1. Deploy and open **/contact**.
2. Fill in the form and submit.
3. Check **`zybblesupport@gmail.com`** — the message should arrive within
   a minute.
4. Check your own inbox for the acknowledgement.
5. Check `/admin/contact-submissions`: the row should show **Delivered**.

If the submission is stored but shows **Failed**, the Resend call was
rejected — almost always an unverified domain or a mismatched sender.

---

## 6. GitHub

### 6.1 Create a private repository

1. Go to **https://github.com/new**.
2. **Repository name:** `zybble`.
3. **Private** — this code contains payment and processing logic.
4. Click **Create repository**.

### 6.2 Push the source

```bash
cd zybble
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-ORG/zybble.git
git push -u origin main
```

> **Before you commit, confirm `.env.local` is not in the commit.** It is in
> `.gitignore`, but check:
> ```bash
> git status --ignored | grep env
> ```
> You should see `.env.local` listed as ignored, not staged.

### 6.3 Protect the production branch

1. **Settings** → **Branches** → **Add branch protection rule**.
2. **Branch name pattern:** `main`.
3. Enable **Require a pull request before merging**.
4. Enable **Do not allow force pushes**.
5. Click **Create**.

### 6.4 Never commit secrets

If a secret is ever committed, it is compromised — removing it from the latest
commit does not remove it from history. If it happens: rotate the credential
immediately, then rewrite history. Rotating is the fix; history rewriting is
tidying.

---

## 7. Vercel

### 7.1 Create an account and import

1. Go to **https://vercel.com** and sign in with GitHub.
2. Click **Add New…** → **Project**.
3. Find `zybble` and click **Import**.
4. **Framework preset** should be detected as **Next.js**. If it is not, set it
   manually.
5. Leave the build and output settings at their defaults.

### 7.2 Configure environment variables

Click **Environment Variables** and add every row from
[ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md). For each one, tick the
environments it applies to:

- **Development** — your dev values.
- **Preview** — dev or staging values. **Use test-mode Dodo credentials here.**
- **Production** — production values.

Two that commonly cause trouble:

| Variable | Wrong | Right |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | `https://zybble.vercel.app` in production | `https://yourdomain.com` |
| `DODO_PAYMENTS_ENVIRONMENT` | `live_mode` while using a test key | Must match the key's mode |

**Secret keys must not be marked as `NEXT_PUBLIC_`.** Only three variables
carry that prefix and none of them is a secret.

### 7.3 Set the production branch and deploy

1. **Settings** → **Git** → **Production Branch** → `main`.
2. Click **Deploy**.
3. Watch the build log. A clean build ends with `✓ Generating static pages`.

### 7.4 Connect the custom domain

1. **Settings** → **Domains** → **Add**.
2. Enter `yourdomain.com`. Click **Add**.
3. Vercel shows the DNS records to add at your registrar — either an **A**
   record or a **CNAME**. Add them in Cloudflare → DNS.
4. Wait for the status to read **Valid Configuration**.

### 7.5 Schedule the worker and the reconciliation sweep

The background worker must run on a schedule or generations never finish when
nobody has a browser open: submitting a job to ClipSDK, copying the finished
clips into storage and settling the credits are all queue tasks, and nothing
else drains the queue.

The schedule is the backstop, not the main driver. A request that queues work
— a job started, a provider webhook, a receipt — drains the queue itself once
it has answered, and a job page that is still open keeps draining while the
job is in flight (`src/lib/queue/kick.ts`). That is what finishes a job while
the customer is watching it. The schedule is still needed for work left
behind when nobody is looking: a browser closed half way through, a webhook
that arrived while the function was being replaced.

Both routes answer `POST` and `GET` under the same `CRON_SECRET`, compared in
constant time. Vercel Cron sends `GET` with `Authorization: Bearer
$CRON_SECRET`; an external scheduler can send either.

**This project is on the Hobby plan, so the schedules are GitHub Actions
workflows** in `.github/workflows/`:

| Workflow | Schedule (UTC) | Calls |
| --- | --- | --- |
| `worker.yml` | every 5 minutes | `POST /api/internal/worker?batch=25` |
| `reconcile.yml` | every 15 minutes | `POST /api/internal/reconcile` |

**Nothing runs until two things are done:**

1. **Add the secret.** GitHub → the repository → **Settings** → **Secrets and
   variables** → **Actions** → **New repository secret**. Name it
   `CRON_SECRET` and give it the same value as the `CRON_SECRET` variable in
   Vercel.
2. **Merge the workflows into `main`.** A scheduled workflow runs from the
   default branch only; a copy on a feature branch is never scheduled.

Then open the **Actions** tab. "Reconciliation sweep" should show a green run
within fifteen minutes and "Queue worker" every five after that. A run that
fails with `401 unauthorised` means the two `CRON_SECRET` values differ.

**GitHub's scheduler is not reliable enough to be the only driver.** Through
2026 it created scheduled runs hours late or not at all. This repository's
five-minute worker ran four times in the two days after it was merged, and
all four failed with an HTTP error from the endpoint — which answers `503
not_configured` while any required environment variable is missing. Other
public repositories report the same delays, and GitHub Support's answer is to
start anything that has to run on time from outside GitHub. So: treat the
workflows as a safety net, check the Actions tab for runs that are hours
apart rather than minutes, and use **Run workflow** to confirm the secret is
in place. If the project ever moves to a scheduler you control, point it at
the same two endpoints.

What GitHub's scheduler can and cannot do:

- five minutes is its shortest interval, and a run can start late when
  GitHub is busy, so a job waits a few minutes before it is submitted to the
  provider;
- one run at a time. `concurrency` stops a second run starting while the
  first is still working;
- GitHub disables schedules on a public repository after 60 days without
  activity, and emails the owner first. Push something, or run the workflows
  by hand from the Actions tab, to keep them alive.

If the project moves to **Vercel Pro**, delete the two workflows and use
`vercel.json` instead — cron jobs can run once a minute there:

```json
{
  "crons": [
    { "path": "/api/internal/worker", "schedule": "* * * * *" },
    { "path": "/api/internal/reconcile", "schedule": "*/15 * * * *" }
  ]
}
```

On Hobby that file fails the deployment: an expression that runs more than
once a day is refused.

### 7.6 Check deployment logs

1. **Deployments** → click the latest → **Functions**.
2. Look for errors in `/api/webhooks/*` and `/api/internal/*`.
3. After step 8.3, confirm webhook requests are arriving here.

### 7.7 Redeploy after environment changes

Environment variables are baked in at build time. After changing any of them:

1. **Deployments** → **⋯** on the latest → **Redeploy**.
2. Tick **Use existing Build Cache** *off* if the change affects a
   `NEXT_PUBLIC_` variable.

---

## 8. Local setup and testing

### 8.1 Run it locally

```bash
cp .env.example .env.local    # fill in every value with DEVELOPMENT values
npm install
npm run dev
```

Open `http://localhost:3000`. The marketing site loads without any backend;
the dashboard and admin pages will report that nothing is connected until
`SUPABASE_SECRET_KEY` and the rest are set.

### 8.2 Run the tests

```bash
npm test               # Vitest: unit and integration
npx tsc --noEmit       # type check
npm run lint           # ESLint
npm run build          # production build — must finish with no errors
```

The security tests are the ones that matter most: they assert the
server-side checks and the database policies, not the visibility of buttons.

### 8.3 Verify webhooks

| Provider | How |
| --- | --- |
| ClipSDK | Run a generation and watch `/api/webhooks/clipsdk` in the Vercel function logs |
| Dodo | Make a test purchase and watch `/api/webhooks/dodo` |

Both must return 2xx. A 400 means the signature did not verify — the secret
does not match the endpoint.

### 8.4 Test the purchase flow

Covered in step 4.6. In short: test card → checkout → order shows Paid →
credits increase → email arrives.

### 8.5 Test a generation

Covered in step 2.4. In short: upload → generate → clips appear → download
works.

### 8.6 Check email delivery

Covered in step 5.5. Three messages should be verified: contact notification,
contact acknowledgement, purchase receipt.

---

## 9. Launch checklist

Work through every line. Unticked is not launched.

**Configuration**
- [ ] Production Supabase project with `Confirm email` **enabled**
- [ ] All 20 migrations applied to production, in order
- [ ] 19 tables present; RLS enabled on each
- [ ] `credit_ledger`, `admin_roles`, `admin_audit_logs` have no write policies
- [ ] Production redirect URLs include `/auth/callback`
- [ ] All 24 environment variables set in production
- [ ] No `NEXT_PUBLIC_` variable holds a secret

**Payments**
- [ ] Dodo business verification approved
- [ ] Live-mode products created and ids copied
- [ ] Live-mode API key and webhook secret set
- [ ] `DODO_PAYMENTS_ENVIRONMENT=live_mode`
- [ ] **One real purchase completed end to end**
- [ ] Refund policy visible to customers

**Processing**
- [ ] ClipSDK paid balance available (not just the free credit)
- [ ] One real generation completed and billed as expected
- [ ] Clips copy into R2 and download correctly
- [ ] Webhook retry behaviour observed once

**Content**
- [ ] Contact form delivers to the owner inbox
- [ ] Purchase receipt email arrives
- [ ] Generation emails arrive

**Operational**
- [ ] Worker and reconciliation workflows running in GitHub Actions (green
      runs in the Actions tab)
- [ ] `/admin` reachable by the owner account only
- [ ] Vercel function logs show no recurring errors for 24 hours

**Legal and content blockers** — these are real and are **not** resolved by
deployment:
- [ ] **Sample clips are unlicensed third-party footage.** Obtain a licence or
      replace them. See `docs/ASSET_REGISTER.md`.
- [ ] **Testimonials are unverified.** Confirm each quote and the author's
      consent before leaving them published.
- [ ] **Brand names are unverified.** Nothing should appear in a brand strip
      until the relationship and wordmark licence are both confirmed.
- [ ] **Legal pages need review** by an owner and a lawyer.

---

## 10. Rollback

### 10.1 Roll back a deployment

1. **Vercel** → **Deployments**.
2. Find the last good deployment → **⋯** → **Promote to Production**.
3. This is instant and does not need a rebuild.

Keep the last known-good deployment identifiable — name your releases.

### 10.2 Roll back a database migration

There is no automatic `down` migration. For a schema change:

1. **Restore from a point-in-time backup**: Supabase → **Database** →
   **Backups** → restore to a timestamp before the change.
2. For a bad seed or data change, fix forward with a new migration that
   corrects it. The ledger is append-only on purpose: a bad credit entry is
   corrected by posting a compensating row, never by editing the original.

**Take a backup before every migration in production.** Supabase → Database →
Backups → **Backup now**.

### 10.3 Roll back environment variables

1. **Vercel** → **Settings** → **Environment Variables**.
2. Restore the previous value.
3. **Redeploy** — the change does not take effect until you do.

### 10.4 If payments are wrong

1. Turn **`DODO_PAYMENTS_ENVIRONMENT`** to `test_mode` and redeploy. This
   stops live purchases immediately.
2. Investigate in `/admin/payments` and `/admin/webhooks`.
3. Correct any credit imbalance with a **compensating ledger entry** through
   `/admin/credits`, never by editing a row.
