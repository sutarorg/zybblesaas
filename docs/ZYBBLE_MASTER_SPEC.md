# Zybble — Master Specification

Living document for the six-phase build. **All six phases are complete**: the
public marketing website, the SEO content layer, the authentication
experience, the customer dashboard, the administration control panel, and the
backend that connects them — database, APIs, payments and the processing
pipeline. Everything is implemented and awaiting provider credentials; see
`FINAL_REPORT.md` §15 for what that still blocks. Every decision recorded here is binding
on later phases unless the owner changes it explicitly.

---

## 1. Product

Zybble is an AI video repurposing SaaS. A user uploads one long-form recording
(podcast, interview, webinar, panel, course recording, livestream replay) and
Zybble returns several short-form vertical clips with automatically generated
captions, ready to preview and download.

**Zybble deliberately does not:**

- publish, schedule or post to any social platform
- connect to a user's social accounts
- act as a general timeline video editor
- write scripts or captions from nothing

This boundary is stated on `/features` and `/about` and must not be softened in
marketing copy without a corresponding product change.

### Positioning statement

> Turn long videos into short clips with AI.

### Primary audience

People who already record long-form video weekly or near-weekly and do not have
time to cut it down: solo creators, podcasters, small marketing teams and
agencies handling client recordings.

---

## 2. Phases

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Public marketing website, design system, docs | **Complete** |
| 2 | SEO landing pages, comparisons, blog, free tools | **Complete** |
| 3 | Authentication experience (frontend) | **Complete** |
| 4 | Customer dashboard (frontend) | **Complete** |
| 5 | Administration control panel (frontend) | **Complete** |
| 6 | Backend wiring: Supabase, R2, ClipSDK, Dodo Payments | Not started |

### The frontend boundary, Phases 1–5

No backend integrations, no API routes, no fake API responses, no database.
Everything is prerendered or Partial Prerender. Four deliberate seams are
left for later phases, each a typed boundary rather than a stub:

- `CONTACT.endpointReady` in `src/content/site.ts` — flip to `true` in Phase 6
  and the contact form's real POST / success / error path activates.
- `CAPABILITIES` in `src/content/site.ts` — flip each capability to
  `implemented: true` as the ClipSDK integration lands, and tighten the hedged
  marketing wording with it.
- `AUTH_BACKEND.ready` in `src/lib/auth/types.ts` — every auth method resolves
  to `not-implemented` until the Supabase calls replace them.
- `DASHBOARD_BACKEND.ready` in `src/lib/dashboard/data.ts` — every dashboard
  read resolves to `unavailable` and every write reports that nothing was
  sent. See `docs/DASHBOARD_DATA_REQUIREMENTS.md`.
- `ADMIN_BACKEND.ready` in `src/lib/admin/data.ts` — the same for the
  administration panel, with one exception: **content inventory reads are
  real**, because the showcase clips, testimonials and brand entries are
  genuine owner-supplied records whose governance state an administrator has
  to see. Their writes are still inert. See `docs/ADMIN_DATA_REQUIREMENTS.md`.

**`/dashboard/*` and `/admin/*` still need the session gate deployed.** The
checks live in `lib/authz` and every route handler runs them; what is missing
is the `proxy.ts` redirect, which is convenience rather than the boundary. See
`SECURITY.md` §11.

---

## 3. Commercial model — non-negotiable

- **One-time credit packs only.** No subscription, no renewal, no billing-period
  toggle anywhere in the UI.
- **Three packs**: Starter $9 / 100 credits, Creator $19 / 250 credits
  (marked "Most popular"), Studio $39 / 600 credits.
- **Identical feature list on every pack.** The list lives in a single array
  (`INCLUDED_IN_EVERY_PACK`) that all three cards render. Forking it per tier is
  a specification violation, not a styling choice.
- Packs differ **only** in credit quantity and the resulting effective price per
  credit (shown as "About X¢ per credit").
- **No "unlimited" claim** anywhere.
- Credit cost of a job is shown **before** the user confirms it.
- Credits consumed by a generation that fails on Zybble's side are returned.

---

## 4. Honesty rules applied to the site

These are implemented, not aspirational. Breaking one is a bug.

1. **No fabricated metrics.** No user counts, revenue, generation counts,
   processing statistics, customer counts or ratings appear anywhere.
2. **No invented people.** Testimonials carry only the name the owner supplied —
   no job titles, employers, headshots, handles, locations or star ratings.
3. **No unverified endorsement.** Third-party brand names are gated behind
   per-entry verification and licensing flags (§6).
4. **No fake API responses.** The contact form reports honestly that delivery is
   not connected rather than showing a fake success screen.
5. **Hedged capability language.** Where a capability is not yet confirmed by the
   implemented product, copy uses the owner-approved hedges ("supported …",
   "… where available"). The pricing feature list uses the owner's exact wording.
6. **No dark patterns.** No countdown timers, fake scarcity, fake discounts,
   pre-ticked boxes, roach-motel cancellation or confirmshaming. Conversion is
   pursued through clarity, visible pricing, a single repeated primary CTA, and
   reduced friction.
7. **Legal pages are marked as drafts** pending owner and legal review, with
   placeholders explicitly identified rather than silently invented.

---

## 5. Open items requiring owner action

| # | Item | Where | Risk if ignored |
| --- | --- | --- | --- |
| 1 | Sample clip rights clearance | `docs/ASSET_REGISTER.md` | Third-party copyright + personality rights exposure |
| 2 | Brand strip verification + wordmark licensing | `src/content/brands.ts` | False endorsement / trade mark claim |
| 3 | Testimonial authenticity + author authorisation | `src/content/testimonials.ts` | Misleading-advertising exposure |
| 4 | "Start Creating Free" CTA wording | `src/components/marketing/Hero.tsx` | Implies a free allowance; the cheapest pack is $9 |
| 5 | Legal review of `/privacy`, `/terms`, `/refund-policy` | those pages | Unreviewed legal text published |
| 6 | Operating entity, governing law, sub-processor list | `/privacy`, `/terms` | Policies are unenforceable / incomplete |
| 7 | Real support email address | `SITE.supportEmail` | Contact route points nowhere |
| 8 | Concrete data retention periods | `/privacy` | Vague retention commitments |
| 9 | **Credits per source minute** | `CREDIT_POLICY` in `src/lib/dashboard/credits.ts` | A placeholder rate is shown to customers and used for every cost estimate. `rateConfirmedBy` and `rateConfirmedAt` are both `null` |
| 10 | Reservation buffer (10 %, capped at 5 credits) | same file | Sets how often a job is under-reserved and Zybble absorbs the gap |
| 11 | Whether to market a YouTube import workflow | `URL_IMPORT` in `src/lib/dashboard/clipsdk.ts`; `/youtube-to-shorts` in `docs/SEO_STRATEGY.md` | Link import is switched on in the dashboard (December 2026): a customer can paste a link and start a job, with credits held for the three-hour maximum. The owner approved mentioning it in marketing copy on 8 December 2026: the features, help-centre, how-it-works, privacy and terms pages already do, and so do the OpusClip, 2short.ai, Submagic and VEED comparisons |
| 12 | Re-verify ClipSDK constraints before launch | `CLIPSDK.verifiedOn` (3 December 2026) | One object drives the whole upload form; stale limits mean rejected jobs. The `from_job` rule in `src/lib/clipsdk/follow-up.ts` and the link limits in `src/lib/clipsdk/billing.ts` were read from the same document on the same day |
| 13 | **Rights clearance for the 4 showcase clips** | `src/content/clips.ts`, `docs/ASSET_REGISTER.md` | Third-party footage is live on the public site without a confirmed licence |
| 14 | **Verification and consent for the 9 testimonials** | `src/content/testimonials.ts` | Live quotes about real people with neither authenticity nor consent confirmed |
| 15 | **Relationship and licence for the 7 brand names** | `src/content/brands.ts` | A brand strip is a public endorsement claim; nothing is cleared, so all seven stay unpublished |
| 16 | Which administrators may hold which role | `lib/admin/permissions.ts` | The model is defined; nobody has been assigned to it |
| 17 | **Whether to sell up to 50 clips of up to 180 s** | `CLIPSDK.clips`, `CLIPSDK.maxSeconds` in `src/lib/dashboard/clipsdk.ts` | ClipSDK's OpenAPI document widened both ranges on 3 December 2026 and answers 402 for "this many clips, or clips this long" on an account that has not paid, with a `billing_url` to top up. Zybble sells 1–20 clips of 10–90 s, which every account can run. Offering the wider range is a pricing decision *and* requires Zybble's own processing account to be paid; a banner promising it before then would be a promise the provider refuses |

---

## 6. Content governance model

Three content types ship with an approval state in code rather than a CMS,
because Phase 1 has no backend. Each is a plain TypeScript array that a Phase 2+
admin surface can read from or replace.

### Brand strip — `src/content/brands.ts`

Each entry carries `relationshipVerified`, `assetLicensed`, `assetPath`,
`approvedBy`, `approvedAt`, `published`. `publishableBrands()` returns only
entries passing **all** checks. All seven supplied names are stored with exact
spelling (`mamaearth`, `boat`, `plam`, `derma`, `beardo`, `wow`,
`the man company`) and all are currently gated.

While gated, `<TrustBand />` renders the same dark-violet band with
`BUILT_FOR` — the recording formats Zybble handles. That is a statement about
the product, not a claim about who uses it, so it is safe to publish today. The
moment entries pass verification the component switches to the monochrome
wordmark strip with no further code change.

**Wordmarks must be the brand's own licensed asset files.** The component
renders `assetPath` through `next/image`; it never recreates a logo in type.

### Testimonials — `src/content/testimonials.ts`

Nine owner-supplied quotes stored verbatim. Each carries `verifiedGenuine`,
`authorisedByAuthor`, `approvedBy`, `approvedAt`, `published`. They are
published as directed by the owner; the verification flags are currently
`false` and must be set before launch.

### Capabilities — `src/content/site.ts`

`CAPABILITIES` records whether each processing capability is actually
implemented. Phase 3/4 flips these; marketing copy tightens alongside.

---

## 7. Technical decisions (binding on later phases)

- **Framework**: Next.js 16.4.6, App Router, React 19.3, TypeScript strict.
- **Styling**: Tailwind CSS v4 with tokens defined in `@theme` inside
  `src/app/globals.css`. No separate tailwind.config file.
- **Fonts**: Geist Sans / Geist Mono via the self-hosted `geist` package — no
  build-time network fetch, no FOUT from a third-party font host.
- **No component library.** Primitives are local, small and own their markup.
- **No animation library.** Transitions are CSS, 150–250 ms, gated behind
  `prefers-reduced-motion`.
- **Client components are the exception.** Interactive surfaces only:
  `SiteHeader`, `ClipCarousel`, `ContactForm`, the auth forms, and the
  dashboard's shell, lists, forms and dialogs. Every page, layout and
  record renderer is a Server Component.
- **Every public route is prerendered.** `next build` reports `○` for all
  static outputs and `◐` for the five dynamic segments, which are Partial
  Prerender.
- **Content lives in `src/content/`**, never inline in JSX, so a later phase
  can swap a module for a data source without touching layout.
- **Each unbuilt backend is a typed boundary**, not a stub: one module
  returns a discriminated "not connected" variant and every consumer handles
  it. Connecting the backend is a change to that one module.

### Directory contract

```
src/
  app/          route segments, metadata, sitemap, robots, OG image
    (marketing)/  public pages            — SiteHeader + SiteFooter
    (auth)/       sign-in and email links — AuthShell
    (dashboard)/  customer application    — DashboardShell
  components/
    layout/     header, footer, page hero, legal chrome
    marketing/  homepage + shared marketing sections
    product/    real rendered product UI used as marketing previews
    contact/    contact form
    seo/        structured data, related links
    blog/       article body and engagement
    auth/       auth layout, card, inputs, password strength
    dashboard/  shell, primitives, lists/, detail/, upload/, settings/
    admin/      shell, primitives, lists/, detail/, content/, charts
    ui/         primitives: Button, Section, Logo, Icons
  content/      all copy and data, with approval state
  lib/          cn(), pageMetadata(), schema, analytics
    auth/       auth contract, client, schemas, password policy
    dashboard/  types, data boundary, clipsdk, credits, schemas, format
    admin/      types, data boundary, metrics, settings, permissions
docs/           this spec and its companions
qa/             Playwright harnesses and captured screenshots
```

---

## 8. Accessibility commitment

Target: **WCAG 2.2 Level AA**. Verified in every phase (see
`docs/BUILD_LOG.md`), most recently across all thirteen dashboard routes:

- All text meets AA contrast, measured against composited painted backgrounds.
- All non-inline interactive targets are ≥ 24×24 CSS px (SC 2.5.8); buttons are
  44–48 px tall.
- Carousel dragging has a non-drag alternative (SC 2.5.7).
- `scroll-padding-top: 6rem` keeps focus clear of the sticky header (SC 2.4.11).
- Single visible focus ring, 2 px violet with 2 px offset, everywhere.
- Skip link is the first tab stop and becomes visible on focus.
- `prefers-reduced-motion: reduce` neutralises transitions and smooth scrolling.
- Exactly one `<h1>` per page; heading order is sequential.
- No autoplaying media. Video plays only on explicit user action.

---

## 9. SEO commitment

- `metadataBase` set once; every page declares its own `alternates.canonical`.
- Unique title and 140–160 character description on all 14 public routes.
- Title template `%s | Zybble`, with an absolute title on `/` (the template does
  not apply to a page in the root layout's own segment).
- Open Graph + Twitter card on every page; OG image generated from brand tokens
  via `next/og`.
- `app/sitemap.ts` and `app/robots.ts` generated from code and kept in sync with
  `docs/ROUTE_MANIFEST.md`.
- Semantic landmarks, descriptive internal links, meaningful alt text,
  decorative images with `alt=""`.
- **No structured data claiming ratings, reviews or offers** — there is nothing
  truthful to mark up yet. Add `Product`/`Offer` schema in Phase 5 when real
  prices are transactable, and never `AggregateRating`.
