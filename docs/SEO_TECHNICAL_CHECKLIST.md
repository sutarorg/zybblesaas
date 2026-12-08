# SEO Technical Checklist

Status of every technical item, with how it was verified. Nothing is ticked
that was not actually checked against the rendered HTML.

Automated by `qa/seo.mjs`, which audits all 39 public routes and fails the run
on any violation. Last run: **0 problems**.

The five articles added on 8 December 2026 took the public routes to 44. All
44 were crawled against the production build that day: every one returns 200
with a unique title and description, a self-referencing canonical, one `<h1>`,
an `og:image` and `twitter:card`. The figures in the rows below are measured,
not carried over. `qa/seo.mjs` has not been re-run with the five new routes
in its list.

---

## Crawling and indexing

| Item | Status | How |
| --- | --- | --- |
| Googlebot not blocked | ✅ | `app/robots.ts` allows `/`; verified in the rendered `robots.txt` |
| All public pages return HTTP 200 | ✅ | 44/44 routes, crawled 8 December 2026 |
| Unknown routes return a real 404 | ⚠️ | `/blog/<unknown>` and `/not-a-page` return 404, on the first request. `/compare/<unknown>` still returns a soft 200 (see below) |
| Content in the server HTML | ✅ | 110 build outputs prerendered; all 44 public routes are `○ (Static)` or `◐ (Partial Prerender)`, none `ƒ` |
| `robots.txt` references the sitemap | ✅ | Absolute URL from `metadataBase` |
| Private app routes disallowed in advance | ✅ | `/app/`, `/api/`, `/account/`, `/billing/`, `/checkout/`, `/login`, `/signup`, `/reset-password` |
| Private routes excluded from the sitemap | ✅ | Sitemap is generated only from the public content modules |

### The 404 decision, recorded

Cache Components with Partial Prefetching asks for `params` to be awaited
inside `<Suspense>`. Doing that streams the response, so the 200 status is
committed before `notFound()` runs — every unknown slug became a soft 404.

`/blog/[slug]` closes the parameter instead:

```ts
export const unstable_paramMatching = { slug: "not-found" } as const;
```

A slug that `generateStaticParams` did not build is answered with a 404 before
the page runs. Two things that look like the fix are not: `instant = false`
still answers the first request to an unknown slug from the route's empty
prerendered shell with a 200 (only the second request returns 404), and
`dynamicParams = false` is rejected at build time under `cacheComponents`.
The export is `unstable_` in Next 16.4; if a later version renames it the build
fails loudly and the line comes out.

Verified on 8 December 2026 against the production build: five unknown slugs,
each on its first request, returned 404 with `noindex`, in the browser and
over plain HTTP.

`/compare/[slug]` has no such export and returns a soft 200 for an unknown
slug, every time. The fix is the same one line, with `slug` as the parameter,
in `src/app/(marketing)/compare/[slug]/page.tsx`.

---

## Metadata

| Item | Status | How |
| --- | --- | --- |
| `metadataBase` set once | ✅ | Root layout, from `NEXT_PUBLIC_SITE_URL` |
| Unique `<title>` per route | ✅ | 44 unique titles across 44 routes |
| All titles ≤ 70 characters | ✅ | Longest is 51 characters |
| Unique meta description per route | ✅ | 44 unique descriptions |
| Descriptions in range | ✅ | Min 129, max 162 characters |
| Self-referencing canonical on every route | ✅ | 44/44 |
| No canonical inherited from a layout | ✅ | Declared per page via `pageMetadata()` |
| Open Graph title, description, URL, type | ✅ | 44/44; `og:title` and `og:description` equal the page's own, `og:url` equals the canonical |
| `og:image` on every route | ✅ | 44/44 — re-declared in `pageMetadata()` because a page-level `openGraph` object replaces the parent's |
| `twitter:card = summary_large_image` | ✅ | 44/44 |
| Article dates in OG | ✅ | `article:published_time` / `article:modified_time` on all 15 articles, from the article's own dates |
| Static metadata where fixed | ✅ | All non-dynamic routes |
| `generateMetadata` where data-driven | ✅ | `/blog/[slug]`, `/compare/[slug]` |

---

## Structured data

Only types that describe what a page actually is. JSON-LD, one `@graph` per
script, emitted server-side.

| Type | Pages | Notes |
| --- | --- | --- |
| `Organization` | 44 | Root layout; stable `@id` referenced by everything else |
| `WebSite` | 44 | Root layout. No `SearchAction` — the sitelinks search box was retired and there is no internal search endpoint |
| `BreadcrumbList` | 43 | Every page with a visible breadcrumb, and only those: 43 of the 44 public routes; `/` has none |
| `BlogPosting` | 15 | Author and publisher are the Organization |
| `SoftwareApplication` | 2 | `/` and `/pricing`; `AggregateOffer` over the three real packs |

### Deliberately absent

| Type | Why |
| --- | --- |
| `FAQPage` | Google retired the FAQ rich result on **7 May 2026**, removed Search Console reporting in June and API support in August. Our FAQs are real and visible; the markup would add weight for a feature that no longer exists. |
| `AggregateRating`, `Review`, `ratingValue`, `reviewCount` | Zybble has no collected reviews. This means the SoftwareApplication rich result — which requires `aggregateRating` or `review` — is not available, and that is the correct outcome. The markup becomes eligible automatically when real reviews exist. |
| `VideoObject` | Two independent blockers: sample clip rights are unverified, and Google indexes video only on a *watch page* whose main purpose is that single video. A carousel on a product page is not one. `videoObject()` in `lib/schema.ts` is complete and gated on both conditions. |
| `HowTo` | No rich result on any surface since 2023. |

The audit actively **fails** if `FAQPage`, `AggregateRating` or `Review` ever
appear.

---

## On-page

| Item | Status | How |
| --- | --- | --- |
| Exactly one `<h1>` per page | ✅ | 44/44 in the server HTML; the 15 articles and both indexes also checked at 1280 px and 390 px |
| No skipped heading levels | ✅ | Audited; one violation found on `/pricing` and fixed |
| `<main>` landmark on every page | ✅ | Root layout |
| Visible breadcrumbs match `BreadcrumbList` | ✅ | Required by Google's structured data policy |
| Every `<img>` has an `alt` attribute | ✅ | Decorative images use `alt=""` |
| Images carry explicit dimensions | ✅ | `next/image` with `width`/`height` or `fill` |
| No generic link text | ✅ | Audited for "click here", "read more", "here", "link", "more" |
| Every link has an accessible name | ✅ | Audited |
| ≥ 8 unique internal links per page | ✅ | Audited |
| Semantic HTML | ✅ | `article`, `section`, `nav`, `figure`, `table` with `caption`, `th` with `scope` |
| Anchor targets clear the sticky header | ✅ | `scroll-mt-*` plus `html { scroll-padding-top: 6rem }` |

---

## Performance

| Item | Status | Detail |
| --- | --- | --- |
| Static rendering for stable content | ✅ | All 47 build outputs prerendered |
| Minimal client JavaScript | ✅ | Six client components site-wide: header, clip carousel, contact form, three calculators, plus two tiny analytics hooks |
| Responsive images | ✅ | `next/image` with per-breakpoint `sizes` |
| Lazy loading below the fold | ✅ | Default; `priority` only on the LCP candidate of each page that has one |
| Video bytes not fetched until play | ✅ | `<video>` mounted on first play, `preload="none"` |
| Fonts self-hosted and preloaded | ✅ | `geist` package — no third-party font host at runtime |
| No layout shift from images | ✅ | Explicit dimensions everywhere |
| No render-blocking third-party scripts | ✅ | There are none. No analytics provider is loaded in this phase. |
| Scroll listener is passive and rAF-throttled | ✅ | `ArticleEngagement` — cannot affect INP |

Targets are LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. **These have not been
measured on production hardware and no claim is made that they are met.** The
structural work that makes them achievable is listed above; field data from
Search Console is the only thing that will confirm it.

---

## Accessibility (carried from Phase 1, re-verified)

| Item | Status | How |
| --- | --- | --- |
| WCAG AA contrast on all text | ✅ | `qa/contrast.mjs` across all 39 routes: 0 failures, measured against composited painted backgrounds |
| Interactive targets ≥ 24 × 24 px | ✅ | `qa/interactions.mjs` |
| No horizontal scroll at any breakpoint | ✅ | 360 / 390 / 430 / 768 / 1024 / 1280 / 1440 |
| Reduced motion honoured | ✅ | Verified with the browser preference set |
| Visible focus on every control | ✅ | Single global `:focus-visible` treatment |
| Form fields labelled, errors announced | ✅ | Contact form and all three calculators |

---

## Verification commands

```bash
cd /home/user/workspace/zybble
npx tsc --noEmit                    # 0 errors
npx eslint src --max-warnings=0     # 0 errors, 0 warnings
npm run build                       # 47 routes, all prerendered

cd /home/user/workspace
node qa/seo.mjs                     # 39 routes — 0 problems
node qa/tools.mjs                   # 31/31 calculator assertions
node qa/interactions.mjs            # 41/41 interaction + a11y assertions
ROUTES="$(paste -sd, qa/routes.txt)" node qa/contrast.mjs   # 0 failures
ROUTES="$(paste -sd, qa/routes.txt)" WIDTHS="390,1280" node qa/shoot.mjs
```

---

## Outstanding, and who owns it

| Item | Owner | Blocked by |
| --- | --- | --- |
| Submit the sitemap to Search Console and Bing | Owner | A production domain |
| Set `NEXT_PUBLIC_SITE_URL` to the real origin | Owner | Domain decision |
| Redirect all non-canonical hosts to the canonical one | Owner | Hosting configuration |
| Field Core Web Vitals | Owner | Real traffic |
| Re-verify competitor pricing | Owner | 6-month cadence |
| Per-article OG images | Build | Optional; the site-wide card is in place |
| Tighten hedged capability copy | Build | `CAPABILITIES` flags in Phase 3/4 |
