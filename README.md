# Zybble

Turn long videos into short clips with AI.

Upload one long recording — a podcast, interview, webinar or talk — and Zybble
finds the moments worth sharing, reframes them to vertical and writes captions.
You see the cost before anything runs, and you keep every clip you download.

---

## What it is

A complete SaaS: marketing site, authentication, customer workspace,
administration panel, payment processing, an AI processing pipeline and a
durable background queue. One Next.js application, one PostgreSQL database,
four external services.

| | |
| --- | --- |
| Frontend | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4 |
| Backend | Next.js Route Handlers, Supabase PostgreSQL |
| Auth | Supabase Auth with `@supabase/ssr` cookie sessions |
| AI processing | ClipSDK |
| Media storage | Cloudflare R2 (private + public buckets) |
| Payments | Dodo Payments — one-time credit packs |
| Email | Resend |
| Background work | PostgreSQL task queue with atomic claiming |

---

## Read next

| Document | What it answers |
| --- | --- |
| **[DEPLOYMENT.md](DEPLOYMENT.md)** | How to configure and launch this from zero, step by step |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Why the system is shaped the way it is |
| [API_DOCUMENTATION.md](API_DOCUMENTATION.md) | Every endpoint |
| [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md) | Every variable, its source and its scope |
| [SECURITY.md](SECURITY.md) | What protects this, and what does not yet |
| [docs/RESEARCH_SOURCES.md](docs/RESEARCH_SOURCES.md) | What was verified, from where, and where it landed |

The design system, route manifest, phase specs and the full build history are
in [`docs/`](docs/).

---

## Running it

**This application does not work without configuration.** It reads Supabase,
R2, ClipSDK, Dodo Payments and Resend credentials from the environment, and
every one of them is required. A deployment without them will build and then
fail at the first request — by design, because a half-configured payment or
credit system is worse than one that refuses to start.

```bash
cp .env.example .env.local   # then fill in every value
npm install
npm run dev
```

The first run also needs the database:

```bash
# apply db/migrations/*.sql in order, through the Supabase SQL editor
# or `psql` against the project's connection string
```

`DEPLOYMENT.md` walks through getting each value from its provider.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type check |
| `npm test` | Vitest unit and integration tests |
| `node --experimental-strip-types scripts/generate-content-seed.ts` | Regenerate the marketing content seed from `src/content/` |

---

## What this product is not

Stated publicly and binding:

- It does **not** publish, schedule or post to any social platform.
- It does **not** connect to your social accounts.
- It is **not** a general timeline video editor.
- It does **not** write scripts or captions from nothing.

There is no subscription, no renewal and no feature tier. Credit packs are
one-time purchases and every pack includes the whole product.

---

## Honest state

- **Nothing is a mock.** There are no sample users, no fabricated
  transactions, no placeholder webhooks and no invented statistics anywhere in
  the interface. Empty states say a set is empty rather than filling it.
- **The credit rate is confirmed** against ClipSDK's published pricing. See
  `lib/clipsdk/billing.ts` for the rule, including the higher rate that applies
  to high-resolution, high-frame-rate and high-bitrate sources.
- **The ten sample clips are unlicensed third-party footage** of identifiable
  people. This is a production blocker and is tracked in
  `docs/ASSET_REGISTER.md`.
- **Testimonial avatars are illustrations, not photographs** of the named
  people. See `docs/ASSET_REGISTER.md` §6.
- **Seven brand names are unverified** and unpublished, because a brand strip
  is a public endorsement claim and nothing has been confirmed.

---

## Licence

Proprietary. Not for redistribution.
