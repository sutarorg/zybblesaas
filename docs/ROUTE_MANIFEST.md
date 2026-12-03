# Route Manifest

All 39 public marketing routes, 6 authentication routes, 13 dashboard
routes, 19 administration routes and the utility outputs. `next build`
reports 85 outputs; the only non-prerendered entries are the five dynamic
segments, which are Partial Prerender.

Phase 1 built routes 1–14. Phase 2 added 25 search-intent routes. Phase 3
added the authentication group. Phase 4 added the dashboard group. Phase 5
added the administration group.

## Route groups

Pages are organised into three groups. **Route groups do not appear in the
URL**, so every public path is unchanged from Phase 2 — verified by comparing
the build output before and after each move.

| Group | Layout | Chrome |
| --- | --- | --- |
| `(marketing)` | `app/(marketing)/layout.tsx` | `SiteHeader` + `SiteFooter` |
| `(auth)` | `app/(auth)/layout.tsx` | `AuthLayout` — logo, centred card, minimal footer |
| `(dashboard)` | `app/(dashboard)/layout.tsx` | `DashboardShell` — sidebar, top bar, backend notice |
| `(admin)` | `app/(admin)/layout.tsx` | `AdminShell` — admin rail, top bar, authorization + data notices |

`app/layout.tsx` is now the document shell only: fonts, skip link, `<main>`
and the site-wide `Organization` / `WebSite` JSON-LD. `app/not-found.tsx`
renders its own header and footer because it sits outside both groups.

Keep this file, `src/app/sitemap.ts` and the footer/nav in sync. A route in one
and not the others is a bug.

---

## Public pages

| Route | Title (`<title>`) | Description | Key sections |
| --- | --- | --- | --- |
| `/` | `Zybble — Turn long videos into short clips with AI` | Zybble turns podcasts, interviews and long-form videos into short-form clips. Upload once, generate multiple clips and download content ready to share. | Hero · trust band · sample carousel · 3-step workflow · 3 feature panels · 9 testimonials · pricing · FAQ · final CTA |
| `/features` | `Features \| Zybble` | Highlight detection, multiple clip generation, automatic captions, supported reframing and MP4 exports — everything Zybble does with one long video. | Page hero · 6 capability cards · 3 feature panels · "what it does not do" · final CTA |
| `/how-it-works` | `How it works \| Zybble` | Upload a long recording, let Zybble find the moments worth cutting, then preview and download short clips. Three steps, explained end to end. | Page hero · 3-step workflow · detailed step breakdown · scoped FAQ · final CTA |
| `/examples` | `Examples \| Zybble` | Short-form clips cut from long-form recordings with Zybble — vertical framing, burned-in captions and verified durations. | Page hero · carousel · clip detail table · provenance note · final CTA |
| `/pricing` | `Pricing \| Zybble` | Three one-time credit packs from $9. No subscription, no renewals, no feature tiers — every pack includes the complete Zybble product. | Centred hero · 3 packs · credit explainer · 3 reassurance cards · scoped FAQ · final CTA |
| `/about` | `About \| Zybble` | Why Zybble exists, what it is deliberately not, and the principles behind how it is priced and built. | Page hero · essay · 4 principles · get-in-touch · final CTA |
| `/contact` | `Contact \| Zybble` | Ask a question about Zybble, credits, exports or your account. Send a message and a person will reply. | Page hero · contact form · 4 routing cards (`#support` anchor) |
| `/blog` | `Blog \| Zybble` | Notes on repurposing long-form video — what we are writing about, and where to find practical Zybble documentation in the meantime. | Page hero · honest empty state · 3 planned topics |
| `/guides` | `Guides \| Zybble` | Practical walkthroughs of the Zybble workflow: your first clip, recording better source audio, choosing what to keep and planning a credit budget. | Page hero · 4 guides, each a 6-step checklist · final CTA |
| `/tutorials` | `Tutorials \| Zybble` | Short, single-task lessons on using Zybble: uploading, reading the credit cost, previewing clips, adjusting captions and exporting. | Page hero · 6 tutorials in 3 levels · publication note · final CTA |
| `/help-center` | `Help Center \| Zybble` | Answers on uploads, credits, generations, captions, exports and your account — written as straight answers, not deflections. | Page hero · sticky topic nav · 5 topics / 16 answers |
| `/privacy` | `Privacy Policy \| Zybble` | What Zybble collects, why, how long uploaded video is kept, who processes it, and the rights you have over your data. | Page hero · review notice · 14 sections · sticky TOC |
| `/terms` | `Terms of Service \| Zybble` | The terms you agree to when using Zybble: accounts, credits, acceptable use, ownership of your content and the limits of our liability. | Page hero · review notice · 15 sections · sticky TOC |
| `/refund-policy` | `Refund Policy \| Zybble` | Zybble sells one-time credit packs and does not offer discretionary refunds. What is always put right, and the consumer rights this policy cannot override. | Page hero · review notice · 8 sections · sticky TOC |

## Phase 2 — search-intent routes

### Solution pages

| Route | Title | Description | Key sections |
| --- | --- | --- | --- |
| `/ai-video-repurposing` | `AI video repurposing software \| Zybble` | Turn one long recording into several short clips with AI. How Zybble's repurposing workflow works, what it produces, and what one-time credit packs cost. | Prose split · workflow steps · clip carousel · manual-vs-automated table · full pricing · FAQ · related |
| `/ai-clip-generator` | `AI clip generator \| Zybble` | How automatic clip selection works: transcription, moment scoring, cutting and captioning. What the generation settings control and what they cannot. | 4-stage pipeline · settings panel (real UI) · selection signals · failure modes · carousel · FAQ |
| `/long-video-to-shorts` | `Long video to Shorts \| Zybble` | Turn a long horizontal video into multiple vertical shorts. Aspect ratios, platform specifications, and what changes between the source and the clip. | Conversion table · platform specs · ratio table · carousel · FAQ |
| `/podcast-clip-maker` | `AI podcast clip maker \| Zybble` | Cut podcast and interview episodes into short clips with captions. Built for speech-led, multi-speaker recordings. | Prose split · episode workflow · source-material columns · carousel · FAQ |
| `/webinar-to-clips` | `Turn webinars into short clips \| Zybble` | Get more out of a webinar recording than one gated replay. Practical workflows for demand generation, sales enablement and post-event follow-up. | Use-case grid · 30-day plan · clips-well/badly · callout · FAQ |
| `/for-content-creators` | `Zybble for content creators \| Zybble` | For creators and YouTubers who already record long-form and cannot find the hours to cut it down. | Weekly rhythm · objections · pricing table · carousel · FAQ |
| `/for-agencies` | `Zybble for agencies and content teams \| Zybble` | Clip production across a client roster without a per-seat subscription. | Prose split · billing comparison · explicit limitations · FAQ |

### Comparison

| Route | Title | Notes |
| --- | --- | --- |
| `/compare` | `Compare AI video clipping tools \| Zybble` | Four-way matrix, 14 rows, verification note |
| `/compare/opusclip-alternative` | `OpusClip alternative \| Zybble` | Generated from `generateStaticParams` |
| `/compare/klap-alternative` | `Klap alternative \| Zybble` | — |
| `/compare/vizard-alternative` | `Vizard alternative \| Zybble` | — |

Unknown slugs under `/compare/` return a real 404.

### Free tools

| Route | Title |
| --- | --- |
| `/tools` | `Free video tools \| Zybble` |
| `/tools/video-aspect-ratio-calculator` | `Video aspect ratio calculator \| Zybble` |
| `/tools/clip-duration-calculator` | `Clip duration calculator \| Zybble` |
| `/tools/video-repurposing-calculator` | `Video repurposing calculator \| Zybble` |

### Blog

`/blog` is now a real index with a featured article and category grouping —
it replaced the Phase 1 empty state.

| Route | Category |
| --- | --- |
| `/blog/how-to-turn-long-videos-into-short-clips` | Guide |
| `/blog/how-ai-video-clipping-works` | Explainer |
| `/blog/how-to-make-podcast-clips` | Guide |
| `/blog/multiple-clips-from-one-podcast` | Guide |
| `/blog/convert-interviews-into-short-videos` | Guide |
| `/blog/how-to-repurpose-youtube-videos` | Guide |
| `/blog/how-to-repurpose-webinars` | Guide |
| `/blog/how-to-add-captions-to-short-videos` | Guide |
| `/blog/best-ai-video-repurposing-tools` | Comparison |
| `/blog/ai-video-repurposing-cost-guide` | Pricing |

Unknown slugs under `/blog/` return a real 404.

---

## Phase 3 — authentication routes

All six are `noindex, nofollow, nocache` and absent from `sitemap.xml`.
They are **not** disallowed in `robots.txt` — a crawler has to fetch a page
to see its `noindex`. `/auth/` is disallowed, because the callback is
transactional and its URLs carry link tokens.

| Route | File | Title | Purpose |
| --- | --- | --- | --- |
| `/login` | `(auth)/login/page.tsx` | `Sign in \| Zybble` | Email + password sign-in |
| `/signup` | `(auth)/signup/page.tsx` | `Create your account \| Zybble` | Account creation with password strength |
| `/forgot-password` | `(auth)/forgot-password/page.tsx` | `Forgot your password \| Zybble` | Enumeration-safe reset request |
| `/reset-password` | `(auth)/reset-password/page.tsx` | `Set a new password \| Zybble` | New password, or the dead-link state via `?error=` |
| `/verify-email` | `(auth)/verify-email/page.tsx` | `Verify your email \| Zybble` | Explain verification, resend with a 60s cooldown |
| `/auth/callback` | `(auth)/auth/callback/page.tsx` | `Verifying your link \| Zybble` | Six states for every email and OAuth link |

### Authentication link graph

```
/login ──┬─► /signup            "Create an account"
         ├─► /forgot-password   "Forgot password?"
         └─► /                  "Back to Zybble"

/signup ─┬─► /login             "Sign in"
         ├─► /terms, /privacy   consent links
         └─► /verify-email      after signup (Phase 6)

/forgot-password ──► /login     "Back to sign in"

/reset-password ─┬─► /login             after success / "Back to sign in"
                 └─► /forgot-password   dead-link state

/verify-email ───┬─► /login     "Return to sign in"
                 └─► /signup    "Create a new account"

/auth/callback ──┬─► /login             most failure states
                 ├─► /forgot-password   expired / invalid
                 └─► /reset-password    recovery success
```

Every link resolves. No auth page is a dead end.

---

## Phase 4 — dashboard routes

Thirteen routes in the `(dashboard)` group. All carry
`noindex, nofollow, nocache` from `app/(dashboard)/layout.tsx`, none appear
in `sitemap.xml`, and `/dashboard/` **is** disallowed in `robots.txt` —
unlike the auth pages, there is nothing here a crawler should spend budget
fetching, and every route will redirect to `/login` once middleware exists.

| Route | File | Title | Render | Purpose |
| --- | --- | --- | --- | --- |
| `/dashboard` | `(dashboard)/dashboard/page.tsx` | `Dashboard` | Static | Overview: 4 stats, recent generations, recent projects |
| `/dashboard/projects` | `…/projects/page.tsx` | `Projects · Zybble` | Static | Card grid, search + 4 sorts |
| `/dashboard/projects/new` | `…/projects/new/page.tsx` | `New Video · Zybble` | Static | Upload workflow: source, settings, cost, submit |
| `/dashboard/projects/[projectId]` | `…/projects/[projectId]/page.tsx` | `Project · Zybble` | PPR, `instant = false` | Source videos, generations, clips, settings, delete |
| `/dashboard/generations` | `…/generations/page.tsx` | `Generations · Zybble` | Static | Row list, 3 filters + 4 sorts |
| `/dashboard/generations/[generationId]` | `…/generations/[generationId]/page.tsx` | `Generation · Zybble` | PPR, `instant = false` | Timeline, settings used, credits, clips, recovery |
| `/dashboard/clips` | `…/clips/page.tsx` | `Clips · Zybble` | Static | Card gallery, grid/list, 2 filters + 4 sorts |
| `/dashboard/clips/[clipId]` | `…/clips/[clipId]/page.tsx` | `Clip · Zybble` | PPR, `instant = false` | Player, caption, transcript, downloads, re-render |
| `/dashboard/credits` | `…/credits/page.tsx` | `Credits · Zybble` | Static | Balance, ledger, the six rules, packs |
| `/dashboard/purchases` | `…/purchases/page.tsx` | `Purchases · Zybble` | Static | Payment table + receipts |
| `/dashboard/settings` | `…/settings/page.tsx` | `Settings · Zybble` | Static | Index + account summary |
| `/dashboard/settings/profile` | `…/settings/profile/page.tsx` | `Profile · Zybble` | Static | Name, email, verification status |
| `/dashboard/settings/security` | `…/settings/security/page.tsx` | `Security · Zybble` | Static | Password, sessions, account deletion |

The three dynamic routes set `export const instant = false` for the same
reason `/blog/[slug]` and `/compare/[slug]` do: streaming the shell commits
a 200 before `notFound()` can run, turning an unknown or unowned id into a
soft 404. They block instead and keep the correct status code.

`searchParams` is read inside each page's `<Suspense>` boundary, never at the
top of the component. Reading it at the top opts the route out of
prerendering under Cache Components — which is how `/dashboard/clips` failed
its first production build.

### Dashboard link graph

```
sidebar (every route)
  Overview · Projects · New Video · Generations · Clips
  Credits · Purchases · Settings
  Help & Support → /help-center
  Your profile   → /dashboard/settings/profile
  Sign out       → /login

/dashboard ──┬─► /dashboard/projects/new   "Upload New Video" (primary)
             ├─► /dashboard/credits        both credit stat cards
             ├─► /dashboard/generations    "View all" + stat card
             ├─► /dashboard/clips          stat card
             └─► /how-it-works             empty-state secondary

/dashboard/projects ─────► /dashboard/projects/new
                      └──► /dashboard/projects/[projectId]   card

/dashboard/projects/[projectId] ─┬─► /dashboard/projects/new
                                 ├─► /dashboard/generations
                                 └─► /dashboard/clips

/dashboard/generations ──► /dashboard/generations/[generationId]   row

/dashboard/generations/[generationId] ─┬─► /dashboard/projects/[projectId]
                                       ├─► /dashboard/credits
                                       ├─► /dashboard/clips/[clipId]
                                       └─► /contact        failure recovery

/dashboard/clips ────────► /dashboard/clips/[clipId]

/dashboard/clips/[clipId] ─┬─► /dashboard/generations/[generationId]
                           └─► /dashboard/projects/[projectId]

/dashboard/credits ──┬─► /pricing            "Buy Credits" + 3 packs
                     └─► /dashboard/generations/[id]   ledger rows

/dashboard/purchases ─┬─► /pricing
                      ├─► /refund-policy
                      └─► /contact

/dashboard/settings ─┬─► /dashboard/settings/profile
                     ├─► /dashboard/settings/security
                     └─► /dashboard/credits

/dashboard/settings/security ─┬─► /forgot-password
                              ├─► /privacy
                              └─► /login        "Sign out"
```

Every link resolves. The ⌘K palette offers the same destinations plus
`/help-center` and `/contact`; record search arrives with the data layer and
the palette footer says so.

---

## Utility outputs

| Output | Source | Notes |
| --- | --- | --- |
| `/sitemap.xml` | `src/app/sitemap.ts` | Public routes only, with priority and change frequency. Contains zero `/dashboard` or `/admin` entries — asserted in QA |
| `/robots.txt` | `src/app/robots.ts` | Allow all, points at the sitemap. Disallows `/admin/`, `/dashboard/`, `/app/`, `/api/`, `/account/`, `/billing/`, `/checkout/`, `/auth/` |
| `/opengraph-image` | `src/app/opengraph-image.tsx` | 1200 × 630, generated from brand tokens via `next/og` |
| `/_not-found` | `src/app/not-found.tsx` | 404 with four recovery links, `robots: noindex` |

---

## Internal link graph

Every link below resolves to a real page. There are no dead links, no `#`
placeholders and no "coming soon" stubs.

### Header (updated in Phase 2 — still five top-level items)

- **Product ▾** → `/features`, `/ai-video-repurposing`, `/ai-clip-generator`, `/long-video-to-shorts`, `/examples`
- **Solutions ▾** → `/podcast-clip-maker`, `/webinar-to-clips`, `/for-content-creators`, `/for-agencies`
- **How it works** → `/how-it-works`
- **Pricing** → `/pricing`
- **Resources ▾** → `/blog`, `/tools`, `/compare`, `/guides`, `/tutorials`, `/help-center`
- **Login** → `/contact?intent=login` *(real auth lands in a later phase)*
- **Start Creating** → `/pricing`

### Footer (four columns, updated in Phase 2)

| Product | Solutions | Resources | Company |
| --- | --- | --- | --- |
| `/features` | `/long-video-to-shorts` | `/blog` | `/about` |
| `/how-it-works` | `/podcast-clip-maker` | `/tools` | `/contact` |
| `/pricing` | `/webinar-to-clips` | `/compare` | `/contact#support` |
| `/examples` | `/for-content-creators` | `/guides` | `/privacy` |
| `/ai-video-repurposing` | `/for-agencies` | `/tutorials` | `/terms` |
| `/ai-clip-generator` | | `/help-center` | `/refund-policy` |

### In-page anchors

| Anchor | Page | Linked from |
| --- | --- | --- |
| `#examples` | `/` | Hero "Watch Examples" |
| `#pricing` | `/` | — (addressable) |
| `#how-it-works`, `#features`, `#testimonials`, `#faq` | `/` | addressable |
| `#support` | `/contact` | footer "Support" |
| `#generation-failed` | `/help-center` | contact page routing card |
| `#getting-started`, `#credits-and-billing`, `#generating-clips`, `#captions-and-export`, `#account-and-data` | `/help-center` | sticky topic nav |
| 14 / 15 / 8 section ids | `/privacy`, `/terms`, `/refund-policy` | sticky TOC |

All anchor targets carry `scroll-mt-24` or `scroll-mt-28`, and
`html { scroll-padding-top: 6rem }` covers keyboard focus.

### Primary conversion path

One primary action, repeated and never competing with itself:

```
any page → "Start Creating Free" / "Start Creating" → /pricing → "Buy N credits"
```

Once the payment backend is wired the pack buttons point at the real
checkout. Until then they route to `/contact?intent=purchase` rather than a
dead link or a fake checkout.

---

## Routes intentionally absent

| Route | Status |
| --- | --- |
| `/youtube-to-shorts` | **Deferred.** The upload workflow now accepts a YouTube link, because ClipSDK documents it as a source — but *marketing* a YouTube workflow is a separate decision that needs Terms of Service review. Tracked in `DEFERRED_ROUTES` in `src/content/solutions.ts`. Nothing links to it. |
| `/login`, `/signup` | **Built in Phase 3** (frontend only — no backend) |
| `/dashboard/*` | **Built in Phase 4** (frontend only — no backend) |
| `/admin/*` | **Built in Phase 5** (frontend only — no backend, no enforced authorization) |
| `/app/*` | Never built. The dashboard lives at `/dashboard`; the `/app/` disallow stays in `robots.txt` as a guard |
| `middleware.ts` session refresh and route protection | **Now needed.** `/dashboard/*` and `/admin/*` are both unprotected because there is no session to check |
| `/billing`, `/checkout` | Backend phase. `/dashboard/credits`, `/dashboard/purchases` and `/admin/credits` route to `/pricing` until it exists |
| `/api/contact`, `/api/upload`, `/api/webhooks/*` | Backend phase |
| `/guides/[slug]`, `/tutorials/[slug]` | When the matching product surface ships |
| Notification centre / bell | No notification source exists. Added with the thing that notifies |
| Admin routes | Out of scope. `DASHBOARD_NAV` deliberately contains no admin group, so one cannot leak to a customer through a logic bug |

All of these are pre-emptively disallowed in `robots.ts` so an authenticated
area can never be accidentally crawled on the day it ships. Nothing public
links to any of them.
