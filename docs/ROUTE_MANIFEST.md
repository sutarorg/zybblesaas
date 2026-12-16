# Route Manifest

All 49 public marketing routes, 6 authentication routes, 13 dashboard
routes, 19 administration routes, 30 route handlers under `/api` and the
utility outputs. `next build` generates 113 static pages.

Every page under the marketing, dashboard and administration layouts is
Partial Prerender, because each of those layouts reads the session — the
header's call to action, the dashboard's sign-in gate, the administration's
access gate — inside a Suspense boundary, so the rest of the page is still
prerendered. The 12 fully static routes are the authentication pages, the
metadata images and the utility outputs. The 30 route handlers render on
demand.

Phase 1 built routes 1–14. Phase 2 added 25 search-intent routes. Phase 3
added the authentication group. Phase 4 added the dashboard group. Phase 5
added the administration group.

The 39 public pages were rebuilt in December 2026 at the same URLs, with new
copy and components; five more blog articles and five more comparison pages
were added on 8 December 2026, which is what takes the public total to 49.
They share one page kit
(`src/components/site/primitives.tsx`),
one set of drawings (`src/components/site/illustrations.tsx`) and structured
content in `src/content/pages/` and `src/content/articles/`. The tables below
describe the pages as they are now.

## Route groups

Pages are organised into three groups. **Route groups do not appear in the
URL**, so every public path is unchanged from Phase 2 — verified by comparing
the build output before and after each move.

| Group | Layout | Chrome |
| --- | --- | --- |
| `(marketing)` | `app/(marketing)/layout.tsx` | `SiteHeader` + `SiteFooter` |
| `(auth)` | `app/(auth)/layout.tsx` | `AuthShell` — logo, "Back to home", centred column, thin footer |
| `(dashboard)` | `app/(dashboard)/layout.tsx` | Session gate (`SignInRequired` when nobody is signed in), then `DashboardShell` — sidebar, top bar, backend notice |
| `(admin)` | `app/(admin)/layout.tsx` | Access gate (an `admin_roles` grant is required, or `AdminAccessGate` is shown instead), then `AdminShell` — admin rail, top bar, status notices |

`app/layout.tsx` is now the document shell only: fonts, skip link, `<main>`
and the site-wide `Organization` / `WebSite` JSON-LD. `app/not-found.tsx`
renders its own header and footer because it sits outside both groups.

Keep this file, `src/app/sitemap.ts` and the footer/nav in sync. A route in one
and not the others is a bug.

---

## Public pages

| Route | Title (`<title>`) | Description | Key sections |
| --- | --- | --- | --- |
| `/` | `AI Video Repurposing Tool for Short Clips` | Turn podcasts, interviews, webinars and long videos into short clips with AI highlight detection, speaker focused framing and automatic captions. | Hero · sample carousel (`#examples`) · 3-step workflow (`#how-it-works`) · 3 feature panels (`#features`) · testimonials · pricing (`#pricing`) · FAQ (`#faq`) · final CTA |
| `/features` | `ZYBBLE Features — AI Highlights, Captions and Exports` | Explore AI highlight detection, multiple clip generation, automatic captions, speaker focused framing and flexible video exports in one simple workflow. | Hero · 6 capability tabs (`#capabilities`) · controls table (`#controls`) · what comes back (`#outputs`) · source material (`#formats`) · what it does not do (`#not-doing`) · FAQ · related · CTA |
| `/how-it-works` | `How ZYBBLE Works — Upload, Generate, Download` | Discover how to upload a long video, let AI find engaging moments and download captioned short clips ready for your preferred social platforms. | Hero · 5-step walkthrough (`#walkthrough`) · what happens while a job runs (`#inside`) · what each stage needs (`#inputs`) · four failure modes (`#failures`) · first-recording checklist (`#checklist`) · FAQ · related · CTA |
| `/examples` | `ZYBBLE Examples — AI Clips From Long Videos` | Explore examples of AI generated podcast, interview and short video clips with vertical framing and captions created from long form recordings. | Hero · clip anatomy (`#anatomy`) · three worked recordings (`#worked-examples`) · caption styles (`#captions`) · reframe comparison (`#reframe`) · pre-post checklist (`#before-you-post`) · related · CTA |
| `/pricing` | `AI Video Repurposing Pricing` | Explore affordable one time credit packs for turning long videos into short clips with AI powered highlight detection, captions and video reframing. | Hero · 3 packs (`#packs`) · credit planner (`#planner`) · credit rules (`#credits`) · no subscription (`#no-subscription`) · refund summary (`#refunds`) · FAQ · CTA |
| `/about` | `About ZYBBLE — The AI Video Repurposing Tool` | Learn about Zybble and our mission to help creators and teams turn long recordings into valuable short form video content with AI. | Hero · essay · 4 principles · decisions that shaped the product · what is not on the page · facts · related · CTA |
| `/blog` | `ZYBBLE Blog — AI Video Clipping and Repurposing` | Explore practical advice on AI video clipping, podcast repurposing, short form content creation, automatic captions and efficient video editing workflows. | Hero · category chips · featured article · grid (`#articles`) · CTA |
| `/contact` | `Contact ZYBBLE — Support, Billing and Questions` | Contact the Zybble team for assistance with video uploads, credit packs, AI clip generation, exports, account questions and billing enquiries. | Hero · form (`#write`) · 4 routing topics (`#support`) · FAQ · CTA. A link saved from before checkout was connected (`?intent=purchase&pack=<id>`) shows a note pointing at `/pricing` and names the pack in the subject line |
| `/guides` | `ZYBBLE Guides — Video Repurposing How-Tos` | Explore practical video repurposing guides to upload long recordings, find engaging highlights and create better short form videos. | Hero · 4 reading paths (`#start-here`, `#by-format`, `#choosing-tools`, `#after-the-cut`) · CTA |
| `/tutorials` | `ZYBBLE Tutorials — Upload, Captions and Exports` | Learn how to upload recordings, understand generation credits, preview AI clips, customize captions and export finished videos with Zybble. | Hero · 7 interactive tutorials (`#tutorials`) · related · CTA |
| `/help-center` | `ZYBBLE Help Center — Answers and Support` | Find answers about getting started, video uploads, generation credits, automatic captions, clip exports, account management and billing. | Hero · search and topic browser (`#browse`): 5 topics, 20 answers · tutorials link · CTA |
| `/privacy` | `ZYBBLE Privacy Policy` | Read how Zybble collects, processes, stores and protects account information, uploaded videos, generated clips and personal data. | Hero · draft notice · 12 sections · sticky TOC |
| `/terms` | `ZYBBLE Terms of Service` | Review the terms governing Zybble accounts, video uploads, AI processing, credit usage, generated content, payments and service responsibilities. | Hero · draft notice · 15 sections · sticky TOC |
| `/refund-policy` | `ZYBBLE Refund Policy` | Understand Zybble refund conditions for one time credit purchases, failed video generations, duplicate payments, billing errors and applicable consumer rights. | Hero · draft notice · 9 sections · sticky TOC |

The three legal pages are working drafts. Each carries a notice saying so, and
the items marked "to be confirmed" (retention period, processor regions,
liability cap, governing law, consumer-law wording) must be settled by the
owner before launch.

## Phase 2 — search-intent routes

### Solution pages

| Route | Title | Description | Key sections |
| --- | --- | --- | --- |
| `/ai-video-repurposing` | `AI Video Repurposing Tool for Long Videos` | Repurpose podcasts, interviews, webinars and long recordings into multiple short vertical videos with AI highlight detection, captions and reframing. | Hero · the same job in six steps · six habits · what repurposes well · what an hour costs · FAQ · where next · CTA |
| `/ai-clip-generator` | `AI Clip Generator for Video Highlights` | Upload long recordings and let AI identify meaningful highlights, create short clips, process conversations and add captions for social media. | Hero · six kinds of moment · prompt builder (`#prompt`) · starting settings · what it cannot do · three things to try · FAQ · CTA |
| `/long-video-to-shorts` | `Turn Long Videos Into Shorts With AI` | Convert long landscape recordings into vertical short videos with AI speaker focused reframing, highlight selection and captions for short form platforms. | Hero · frame and limit table, dated · two-hour plan · what makes a good Short · which sources work · FAQ · related · CTA |
| `/podcast-clip-maker` | `AI Podcast Clip Maker` | Turn full podcast episodes and interviews into engaging short clips with AI highlight selection, speaker focused framing and automatic captions. | Hero · starting settings table · six moments · what helps before uploading · FAQ · related · CTA |
| `/webinar-to-clips` | `Turn Webinars Into Short Clips With AI` | Repurpose webinar recordings into short videos for audience engagement, content marketing, lead nurturing and reusable sales resources with AI. | Hero · segment table · five decisions · slides or speaker · where clips do the most work · FAQ · related · CTA |
| `/for-content-creators` | `AI Video Repurposing for Content Creators` | Turn podcasts, interviews and long videos into multiple short clips without manually editing every moment and spend more time creating content. | Hero · one recording, six posts (`#cadence`) · what a rhythm costs · five habits · what Zybble does not do · FAQ · related · CTA |
| `/for-agencies` | `AI Video Repurposing for Agencies` | Create short form video content for multiple clients with AI highlight detection, flexible credit packs and efficient video repurposing workflows. | Hero · five-step workflow · what it does not have (`#realities`) · handover without a portal · cost per client · when it is the wrong tool · FAQ · related · CTA |

### Comparison

| Route | Title | Description | Notes |
| --- | --- | --- | --- |
| `/compare` | `Compare AI Video Tools` | Compare popular AI video clipping tools by pricing, billing models, clip generation, captions, editing capabilities and supported workflows. | Nine-way table, 8 rows, a verification date under each product's name, source note linking every vendor's pricing page, eight competitor cards, what Zybble does not have, how to run a fair test, FAQ. The table scrolls sideways inside its own focusable region and keeps the first column in place |
| `/compare/opusclip-alternative` | `OpusClip Alternative` | Compare Zybble and OpusClip across pricing, billing models, AI highlight detection, short video generation, captions and content repurposing workflows. | Generated from `generateStaticParams`. Short version (`#summary`), both plan tables (`#plans`), when each is the better choice, deep dive (`#deep-dive`), caveats, FAQ |
| `/compare/klap-alternative` | `Klap Alternative` | Explore how Zybble compares with Klap in video clipping, credit usage, pricing, AI highlight detection, speaker reframing and short form video exports. | Same structure; deep dive is per-clip billing worked through |
| `/compare/vizard-alternative` | `Vizard Alternative` | Compare Zybble and Vizard to understand their pricing, billing models, video clipping workflows, captions and export capabilities. | Same structure; deep dive is rollover and tiers |
| `/compare/2short-ai-alternative` | `2short.ai Alternative` | Compare Zybble and 2short.ai on pricing, monthly analysis hours versus one-time credit packs, caption requirements, languages and clip exports. | Same structure, plus a Sources list; deep dive is what each product states about its billing unit and what it leaves open |
| `/compare/descript-alternative` | `Descript Alternative` | Compare Zybble and Descript on pricing, per-person media hours and AI credits versus one-time packs, what Create clips costs, exports and seats. | Same structure, plus a Sources list; deep dive is the two allowances side by side |
| `/compare/riverside-alternative` | `Riverside Alternative` | Compare Zybble and Riverside on pricing, recording and Magic Clips versus one-time credit packs, track download limits, publishing and exports. | Same structure, plus a Sources list; deep dive is one hour of conversation under each product |
| `/compare/submagic-alternative` | `Submagic Alternative` | Compare Zybble and Submagic on pricing, per-member credits versus one-time packs, what Magic Clips costs, caption styles, publishing and exports. | Same structure, plus a Sources list; deep dive is what one month of credits covers on each plan |
| `/compare/veed-alternative` | `VEED Alternative` | Compare Zybble and VEED on pricing, per-seat subscriptions and AI credits versus one-time packs, the Clips tool, export resolution and captions. | Same structure, plus a Sources list; deep dive is the Creator plan's meters next to a one-time pack |

Unknown slugs under `/compare/` return a real 404. The route sets
`export const unstable_paramMatching = { slug: "not-found" } as const`, so a
slug that `generateStaticParams` did not build is a 404 on its first request.

Competitor figures come from `src/content/pages/competitors.ts`. Each record
carries its own `verifiedOn` date: the three original vendors are dated
`COMPETITORS_VERIFIED_ON` (3 December 2026) and the five added on 8 December
2026 carry that date. Zybble's own column is dated `ZYBBLE_VERIFIED_ON`
(8 December 2026). The pages show the date, link to each vendor's pricing
page and say when something was not stated rather than guessing. The five new
pages also list the vendor pages each figure was read from. There are no
comparative adjectives.

### Free tools

| Route | Title | Description | What it computes |
| --- | --- | --- | --- |
| `/tools` | `Free Video Tools` | Use free video calculators to check aspect ratios, calculate clip durations and estimate how much time you can save through video repurposing. | Index of the three calculators |
| `/tools/video-aspect-ratio-calculator` | `Video Aspect Ratio Calculator` | Calculate video aspect ratios, compare vertical and landscape dimensions, estimate cropping and find suitable export sizes for different video platforms. | Centre crop and letterboxed fit for 9:16, 4:5, 1:1 and 16:9, picture kept, export size |
| `/tools/clip-duration-calculator` | `Clip Duration Calculator` | Calculate video duration, convert seconds into minutes and frames, estimate speaking time and check clips against published platform length limits. | Seconds, frames, timecode and ISO 8601, words that fit, platform limits |
| `/tools/video-repurposing-calculator` | `Video Repurposing Calculator` | Estimate how many short videos you could create from your recordings and calculate the editing hours required to produce them manually. | Credits for a schedule, cheapest pack combination, cost per minute and per clip |

Each calculator runs in the browser with nothing uploaded, and each has an
`id="calculator"` section.

### Blog

`/blog` is an index with category chips, a featured article and a grid
(`#articles`). Each article has a table of contents, a key-takeaways box, an
FAQ accordion, related reading and `BlogPosting` structured data.

| Route | Category | Reading time |
| --- | --- | --- |
| `/blog/how-to-turn-long-videos-into-short-clips` | Guide | 9 min |
| `/blog/how-ai-video-clipping-works` | Explainer | 10 min |
| `/blog/how-to-make-podcast-clips` | Guide | 9 min |
| `/blog/multiple-clips-from-one-podcast` | Guide | 8 min |
| `/blog/convert-interviews-into-short-videos` | Guide | 9 min |
| `/blog/how-to-repurpose-youtube-videos` | Guide | 9 min |
| `/blog/how-to-repurpose-webinars` | Guide | 9 min |
| `/blog/how-to-add-captions-to-short-videos` | Guide | 9 min |
| `/blog/short-form-video-seo` | Guide | 13 min |
| `/blog/short-form-video-series` | Guide | 12 min |
| `/blog/short-form-video-analytics` | Explainer | 13 min |
| `/blog/multilingual-short-video-localization` | Guide | 13 min |
| `/blog/product-demo-and-testimonial-videos` | Guide | 14 min |
| `/blog/best-ai-video-repurposing-tools` | Comparison | 11 min |
| `/blog/ai-video-repurposing-cost-guide` | Pricing | 11 min |

Unknown slugs under `/blog/` return a real 404.

---

## Authentication routes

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
| `/auth/callback` | `(auth)/auth/callback/page.tsx` | `Verifying your link \| Zybble` | Every state an email or OAuth link can land in |

### Authentication link graph

```
/login ──┬─► /signup            "Create an account"
         ├─► /forgot-password   "Forgot password?"
         └─► /                  "Back to Zybble"

/signup ─┬─► /login             "Sign in"
         ├─► /terms, /privacy   consent links
         └─► /verify-email      after signup, when the address must be confirmed

/forgot-password ──► /login     "Back to sign in"

/reset-password ─┬─► /login             after success / "Back to sign in"
                 └─► /forgot-password   dead-link state

/verify-email ───┬─► /login     "Return to sign in"
                 └─► /signup    "Create a new account"

/auth/callback ──┬─► /login             most failure states
                 ├─► /forgot-password   expired / invalid
                 ├─► /reset-password    recovery success
                 └─► /dashboard         verified, continue
```

Every auth page also links to `/` ("Back to home") and to `/terms`,
`/privacy`, `/help-center` and `/contact` from the footer. Every link
resolves. No auth page is a dead end.

---

## Phase 4 — dashboard routes

Thirteen routes in the `(dashboard)` group. All carry
`noindex, nofollow, nocache` from `app/(dashboard)/layout.tsx`, none appear
in `sitemap.xml`, and `/dashboard/` **is** disallowed in `robots.txt` —
unlike the auth pages, there is nothing here a crawler should spend budget
fetching, and every route will redirect to `/login` once middleware exists.

| Route | File | Title | Render | Purpose |
| --- | --- | --- | --- | --- |
| `/dashboard` | `(dashboard)/dashboard/page.tsx` | `Dashboard` | Static | Overview: 4 stats, recent generations, recent projects (at most 2) · payment confirmation panel when returning from checkout (`?order=<id>&from=checkout`) |
| `/dashboard/projects` | `…/projects/page.tsx` | `Projects · Zybble` | Static | Card grid, search + 4 sorts |
| `/dashboard/projects/new` | `…/projects/new/page.tsx` | `New clips · Zybble` | Static | New clips: source, generation settings, cost, submit |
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

The three dynamic routes set `export const instant = false`: streaming the
shell commits a 200 before `notFound()` can run, which would turn an unknown
or unowned id into a soft 404. They block instead and keep the correct status
code.

`/blog/[slug]` and `/compare/[slug]` do not use `instant = false`. Both set
`export const unstable_paramMatching = { slug: "not-found" } as const`, so a
slug that `generateStaticParams` did not build is a 404 on its first request;
`instant = false` alone still answered that first request with a 200. See
`SEO_TECHNICAL_CHECKLIST.md` for the measurements.

`searchParams` is read inside each page's `<Suspense>` boundary, never at the
top of the component. Reading it at the top opts the route out of
prerendering under Cache Components — which is how `/dashboard/clips` failed
its first production build.

### Dashboard link graph

```
sidebar (every route)
  Overview · Projects · New clips · Generations · Clips
  Credits · Purchases · Settings
  Help & Support → /help-center
  Your profile   → /dashboard/settings/profile
  Sign out       → /login

/dashboard ──┬─► /dashboard/projects/new   "New clips" (primary)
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

## Administration routes

Nineteen routes in the `(admin)` group. `app/(admin)/layout.tsx` resolves the
session and the `admin_roles` grant on every request: without an active
`admin` or `super_admin` grant the panel is not rendered at all and
`AdminAccessGate` is shown instead — a sign-in prompt, a "restricted" screen
or "could not verify", depending on what was found. The routes under
`/api/admin` check again per action, with `requirePermission`.

The operational reads behind these pages are not implemented: `adminData.*`
returns `unavailable`, so each page shows its unavailable state rather than
invented rows. The content pages (showcase clips, testimonials, brand logos)
read the real records through the audited admin API and fall back to
`src/content/`.

| Route | Title | Purpose |
| --- | --- | --- |
| `/admin` | `Dashboard` | The state of the business, and the things that need a decision |
| `/admin/users` | `Users` | Every registered account, its standing and what it has cost to serve |
| `/admin/users/[userId]` | `User` | Standing, balances, history and the actions an administrator can take |
| `/admin/generations` | `Generations` | Every job sent to the provider, what it cost and what came back |
| `/admin/generations/[generationId]` | `Generation` | Provider job metadata, cost, history and safe recovery options |
| `/admin/clips` | `Clips` | Generated media assets, their ownership and their copy status |
| `/admin/jobs` | `Background Jobs` | The work queue: waiting, retrying, given up on |
| `/admin/payments` | `Payments` | Dodo Payments records, matched to our own |
| `/admin/transactions` | `All transactions` | Every credit movement across every account |
| `/admin/credits` | `Credit Ledger` | Adjust or grant a balance through an auditable transaction |
| `/admin/webhooks` | `Webhooks` | Events arriving from the processing, payment and storage providers |
| `/admin/audit-logs` | `Audit Logs` | Every administrative action, with actor, target, reason and values |
| `/admin/contact-submissions` | `Contact Submissions` | Messages sent through the public contact form |
| `/admin/roles` | `Admin Roles` | The roles, the powers each holds, and the provenance of every grant |
| `/admin/analytics` | `Analytics` | Revenue, cost, reliability and conversion |
| `/admin/settings` | `Settings` | Application configuration, and an inventory of the secrets this panel never shows |
| `/admin/showcase` | `Showcase Clips` | What appears in the public sample carousel |
| `/admin/testimonials` | `Testimonials` | The customer quotes as supplied, with verification and consent |
| `/admin/brand-logos` | `Brand Logos` | Names supplied for the brand strip, with licence position |

---

## Utility outputs

| Output | Source | Notes |
| --- | --- | --- |
| `/sitemap.xml` | `src/app/sitemap.ts` | Public routes only, with priority and change frequency. Contains zero `/dashboard` or `/admin` entries — asserted in QA |
| `/robots.txt` | `src/app/robots.ts` | Allow all, points at the sitemap. Disallows `/admin/`, `/dashboard/`, `/app/`, `/api/`, `/account/`, `/billing/`, `/checkout/`, `/auth/` |
| `/opengraph-image` | `src/app/opengraph-image.tsx` | 1200 × 630, generated from brand tokens via `next/og` |
| `/_not-found` | `src/app/not-found.tsx` | 404 with four recovery links, `robots: noindex` |

---

## Search metadata

Title, meta description and meta keywords are set per route and rendered
exactly as written. No brand suffix is appended to a title, and the same
string is used for `<title>`, `og:title` and `twitter:title`, so the three
cannot drift apart.

| Where | Routes it covers |
| --- | --- |
| Each page's `export const metadata` | The 26 static public routes |
| `COMPARE_META` in `src/content/pages/compare.ts` | The eight `/compare/[slug]` pages |
| `ARTICLE_META` in `src/content/articles/meta.ts` | The fifteen `/blog/[slug]` pages |

The comparison and article entries are separate from the page copy on purpose:
a change to the title tag does not move the H1 or the lede.

Meta keywords are published because the owner asked for them. Google and Bing
ignore the tag; it is harmless and costs nothing.

## Internal link graph

Every link below resolves to a real page. There are no dead links, no `#`
placeholders and no "coming soon" stubs.

### Header (five links and one action)

| Label | Destination |
| --- | --- |
| Features | `/features` |
| How it works | `/how-it-works` |
| Examples | `/examples` |
| Pricing | `/pricing` |
| FAQ | `/#faq` — the one homepage section with no page of its own |
| Get started | `/signup` — or `Dashboard` → `/dashboard` when the visitor has a session |

The current page is marked `aria-current="page"`. The mobile sheet has the
same five links plus Log in (or a single "Go to dashboard" when signed in).
`HEADER_LINKS` lives in `src/content/nav.ts`. The action is rendered by
`HeaderActions` inside a Suspense boundary, so the pages stay static and only
the button depends on the session.

### Footer (three columns; Product carries a labelled "Solutions" group)

| Product | Solutions | Resources | Company |
| --- | --- | --- | --- |
| `/features` | `/long-video-to-shorts` | `/blog` | `/about` |
| `/how-it-works` | `/podcast-clip-maker` | `/tools` | `/contact` |
| `/pricing` | `/webinar-to-clips` | `/compare` | `/contact#support` |
| `/examples` | `/for-content-creators` | `/guides` | `/login` |
| `/ai-video-repurposing` | `/for-agencies` | `/tutorials` | `/privacy` |
| `/ai-clip-generator` | | `/help-center` | `/terms` |
| | | | `/refund-policy` |

### In-page anchors

| Anchor | Page | Linked from |
| --- | --- | --- |
| `#features`, `#how-it-works`, `#examples`, `#pricing`, `#testimonials`, `#faq` | `/` | header "FAQ" |
| `#capabilities`, `#controls`, `#outputs`, `#formats`, `#not-doing`, `#faq` | `/features` | `/ai-clip-generator`, help centre, articles |
| `#walkthrough`, `#inside`, `#inputs`, `#failures`, `#checklist`, `#faq` | `/how-it-works` | — (addressable) |
| `#anatomy`, `#worked-examples`, `#captions`, `#reframe`, `#before-you-post` | `/examples` | articles |
| `#packs`, `#planner`, `#credits`, `#no-subscription`, `#refunds`, `#faq` | `/pricing` | — (addressable) |
| `#write`, `#support`, `#faq` | `/contact` | footer "Support" |
| `#start-here`, `#by-format`, `#choosing-tools` | `/guides` | — (addressable) |
| `#tutorials` | `/tutorials` | — (addressable) |
| `#browse`, `#help-search`, `#help-<topic>` | `/help-center` | — (addressable) |
| `#prompt`, `#faq` | `/ai-clip-generator` | help centre, articles |
| `#cadence`, `#faq` | `/for-content-creators` | — (addressable) |
| `#realities`, `#faq` | `/for-agencies` | — (addressable) |
| `#table`, `#faq` | `/compare` | — (addressable) |
| `#summary`, `#plans`, `#deep-dive`, `#faq` | `/compare/[slug]` | — (addressable) |
| `#calculator` | each `/tools/*` page | — (addressable) |
| `#articles` | `/blog` | — (addressable) |
| every `h2` id, `#faq` | each article | its own table of contents |
| 12 / 15 / 9 section ids | `/privacy`, `/terms`, `/refund-policy` | sticky TOC |

Every anchor target carries `scroll-mt-24` or `scroll-mt-28`, and
`html { scroll-padding-top: 6rem }` covers keyboard focus.

### Primary conversion path

One primary action, repeated and never competing with itself:

```
any page → "Get started" → /signup
any page → "Buy N credits" → pack button → PackAction
```

The pack buttons on `/` and `/pricing` are `PackAction`
(`src/components/marketing/PackAction.tsx`):

- signed out — the button is a link to `/signup`. A purchase needs an
  account, because the credits have to land in one.
- signed in — the button posts the pack slug to `POST /api/checkout` and
  sends the browser to the Dodo Payments checkout. A successful payment
  returns to `/dashboard?order=<id>&from=checkout`, where the confirmation
  panel waits for the webhook to grant the credits and then refreshes the
  balance.

Until the payment product ids are set in the environment `/api/checkout`
answers 503 `not_configured`, and the button says so on the card rather than
leading anywhere else.

## Routes intentionally absent

| Route | Status |
| --- | --- |
| `/youtube-to-shorts` | **Deferred.** The upload workflow accepts a YouTube link, because ClipSDK documents it as a source. The owner approved mentioning link import on 8 December 2026, and the features, help-centre, how-it-works, privacy and terms pages and four comparison pages do; a dedicated route for it is still not built, and nothing links to one. |
| `/login`, `/signup` | **Built**, remade December 2026. The backend is Supabase Auth and needs the environment configured |
| `/dashboard/*` | **Built.** Gated by `app/(dashboard)/layout.tsx`, which resolves the session on every request and shows `SignInRequired` when there is none |
| `/admin/*` | **Built.** Gated by `app/(admin)/layout.tsx` on an active `admin_roles` grant; `/api/admin/*` requires a permission per action. The operational reads are not implemented, so the pages show their unavailable state |
| `/app/*` | Never built. The dashboard lives at `/dashboard`; the `/app/` disallow stays in `robots.txt` as a guard |
| `middleware.ts` / `proxy.ts` | **Not used.** Both private areas are gated in their layouts through `lib/authz`, which is the boundary that matters. A proxy would still be worth adding to refresh the session cookie before a Server Component reads it |
| `/billing`, `/checkout` | Backend phase. `/dashboard/credits`, `/dashboard/purchases` and `/admin/credits` route to `/pricing` until it exists |
| `/api/contact` | **Built.** Stores the message and emails the owner. Returns 503 `not_configured` until the mail and database variables are set, which is why `CONTACT.endpointReady` is still `false` and the public form prepares an email instead of posting |
| `/api/uploads/*`, `/api/webhooks/*` | **Built.** Uploads are presigned to R2; the ClipSDK and Dodo webhooks verify their signatures and are idempotent. Not yet exercised against the live providers |
| `/guides/[slug]`, `/tutorials/[slug]` | When the matching product surface ships |
| Notification centre / bell | No notification source exists. Added with the thing that notifies |
| Admin routes in the customer navigation | Out of scope. `DASHBOARD_NAV` deliberately contains no admin group, so one cannot leak to a customer through a logic bug |

All of these are pre-emptively disallowed in `robots.ts` so an authenticated
area can never be accidentally crawled on the day it ships. Nothing public
links to any of them.
