# SEO Technical Checklist

Status of every technical item, with how it was verified. Nothing is ticked
that was not actually checked against the rendered HTML.

Automated by `qa/seo.mjs`, which audits all 39 public routes and fails the run
on any violation. Last run: **0 problems**.

---

## Crawling and indexing

| Item | Status | How |
| --- | --- | --- |
| Googlebot not blocked | ✅ | `app/robots.ts` allows `/`; verified in the rendered `robots.txt` |
| All public pages return HTTP 200 | ✅ | 39/39 routes, audited |
| Unknown routes return a real 404 | ✅ | `/blog/nope`, `/compare/nope-alternative`, `/not-a-page` all return 404 — not a soft 200 |
| Content in the server HTML | ✅ | 47 routes prerendered; `next build` reports `○ (Static)` for every one |
| `robots.txt` references the sitemap | ✅ | Absolute URL from `metadataBase` |
| Private app routes disallowed in advance | ✅ | `/app/`, `/api/`, `/account/`, `/billing/`, `/checkout/`, `/login`, `/signup`, `/reset-password` |
| Private routes excluded from the sitemap | ✅ | Sitemap is generated only from the public content modules |

### The 404 decision, recorded

Cache Components with Partial Prefetching asks for `params` to be awaited
inside `<Suspense>`. Doing that streams the response, so the 200 status is
committed before `notFound()` runs — every unknown slug became a soft 404.
Both dynamic segments therefore export `instant = false`, which accepts a
blocking render and keeps the correct status code. Every real slug is
prerendered by `generateStaticParams`, so nothing is lost.

---

## Metadata

| Item | Status | How |
| --- | --- | --- |
| `metadataBase` set once | ✅ | Root layout, from `NEXT_PUBLIC_SITE_URL` |
| Unique `<title>` per route | ✅ | 39 unique titles across 39 routes |
| All titles ≤ 70 characters | ✅ | Audited |
| Unique meta description per route | ✅ | 39 unique descriptions |
| Descriptions in range | ✅ | Min 101, max 178 characters |
| Self-referencing canonical on every route | ✅ | 39/39 |
| No canonical inherited from a layout | ✅ | Declared per page via `pageMetadata()` |
| Open Graph title, description, URL, type | ✅ | 39/39 |
| `og:image` on every route | ✅ | 39/39 — re-declared in `pageMetadata()` because a page-level `openGraph` object replaces the parent's |
| `twitter:card = summary_large_image` | ✅ | 39/39 |
| Article dates in OG | ✅ | `publishedTime` / `modifiedTime` on all 10 articles |
| Static metadata where fixed | ✅ | All non-dynamic routes |
| `generateMetadata` where data-driven | ✅ | `/blog/[slug]`, `/compare/[slug]` |

---

## Structured data

Only types that describe what a page actually is. JSON-LD, one `@graph` per
script, emitted server-side.

| Type | Pages | Notes |
| --- | --- | --- |
| `Organization` | 39 | Root layout; stable `@id` referenced by everything else |
| `WebSite` | 39 | Root layout. No `SearchAction` — the sitelinks search box was retired and there is no internal search endpoint |
| `BreadcrumbList` | 26 | Every page with a visible breadcrumb, and only those |
| `BlogPosting` | 10 | Author and publisher are the Organization |
| `SoftwareApplication` | 4 | `AggregateOffer` over the three real packs |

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
| Exactly one `<h1>` per page | ✅ | 39/39, at every breakpoint tested |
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
