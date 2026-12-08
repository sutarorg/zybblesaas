# Build Log — Phase 1

Public marketing website. Chronological record of what was done, what was
measured, what broke and how it was fixed.

---

## 1. Research

Conducted before any code was written. Grounding for the decisions in
`DESIGN_SYSTEM.md` and `ZYBBLE_MASTER_SPEC.md`.

### Next.js App Router and SEO

- `metadataBase` once in the root layout; `alternates.canonical` declared
  **per page**, never inherited from a layout, or every page claims to be a
  duplicate of the homepage.
- A route segment cannot export both `metadata` and `generateMetadata`.
- **`title.template` in a layout does not apply to a page in the same segment.**
  This bit us on `/` — see §5.1.
- `sitemap.ts` / `robots.ts` generated from code; descriptions kept to
  140–160 characters; one real `<h1>` per page; key text in the server HTML.
- Sources: [Next.js SEO Guide 2026 (App Router)](https://appseo.com/next-js-seo-guide-2026-app-router/),
  [Technical SEO in the App Router](https://dev.to/codehunterz/technical-seo-in-the-nextjs-app-router-metadata-canonicals-sitemaps-and-robotstxt-1ick),
  [Next.js SEO checklist for 2026](https://dev.to/vishall/nextjs-seo-checklist-for-2026-12-fixes-for-the-app-router-akk),
  plus the bundled docs at `node_modules/next/dist/docs/`.

### WCAG 2.2

- The four new **AA** criteria that apply here: **2.4.11** focus not obscured by
  sticky content, **2.5.7** every drag has a non-drag alternative, **2.5.8**
  pointer targets ≥ 24 × 24 CSS px, **3.2.6** help in a consistent location.
- 2.4.11 is fixed with `scroll-padding-top`; 2.5.7 with the carousel's prev/next
  buttons; 2.5.8 by auditing every control; 3.2.6 by keeping the Help Center and
  Contact links in the same footer position on every page.
- Sources: [Deque WCAG 2.2 updates](https://dequeuniversity.com/resources/wcag-2.2/),
  [WCAG 2.2: the 9 new criteria](https://www.equalweb.com/wcag/2-2/),
  [WCAG 2.2 what changed](https://typenorm.com/articles/wcag-2-2-what-changed-and-what-it-means).

### Carousel accessibility

- Native scrolling plus CSS scroll-snap beats a JS carousel: keyboard, trackpad,
  touch and assistive tech keep working, and no scroll-jacking.
- `aria-roledescription="carousel"`, labelled region, real `<button>` prev/next,
  a live region announcing position, no autoplay (which would pull in WCAG
  2.2.2 Pause/Stop/Hide).
- Under reduced motion, programmatic scrolling uses `behavior: "auto"`.
- Sources: [React carousel with CSS scroll snap](https://horizonx.so/blog/react-carousel),
  [Making carousels accessible](https://testparty.ai/blog/carousel-slider-accessibility),
  [Accessible carousel alternatives](https://ezud.com/accessible-carousel-slider-alternatives/),
  [Accessibility checklist: components and animation](https://newstack.dev/frontend/accessibility-checklist/).

### Conversion psychology, applied ethically

- **Hick's Law** → 5 top-level nav items with progressive disclosure in two
  dropdowns; exactly 3 pricing options; one primary CTA repeated rather than
  several competing ones.
- **Fitts's Law** → 44–48 px buttons, full-width primary CTAs on mobile, 24 px
  minimum hit areas everywhere.
- **Jakob's Law** → conventional layout: logo top-left returning home, nav
  centred, CTA top-right, pricing mid-page, FAQ before the final CTA.
- **Cognitive load** → one idea per section, measure capped at 46–62ch, two-tone
  headings that pre-chunk the sentence.
- Transparent pricing is both the honest choice and the converting one;
  three tiers outperform four or more.
- Sources: [SaaS website best practices 2026](https://lovable.dev/guides/saas-website-best-practices),
  [What converts in 2026](https://stackzeno.com/blog/saas-landing-page-design),
  [Why most SaaS landing pages fail](https://www.pravinkumar.co/blog/saas-landing-page-conversion-strategies-2026),
  [Laws of UX](https://cdn.bookey.app/files/pdf/book/en/laws-of-ux.pdf),
  [Cognitive load in UX](https://timgraf.com/ux-design/mastering-cognitive-load-in-ux-design-a-practical-framework-for-designing-interfaces-that-dont-exhaust-your-users/).

**Rejected on principle** despite appearing in the sources: fake scarcity,
countdown timers, "only N left", invented customer counts, review badges we
have not earned, and `AggregateRating` schema with no reviews behind it.

### Typography and spacing

- 8 px base grid with a 4 px sub-grid; a separate 1.25 modular type scale
  (type does not sit on the spacing grid).
- Geist chosen over Inter: it is the Next.js default, ships ~29 KB of Latin
  against Inter's ~48–73 KB, and matches the restrained product aesthetic.
- Sources: [Geist vs Inter vs Satoshi](https://fontalternatives.com/blog/geist-vs-inter-vs-satoshi-product-ui/),
  [Modular scales in design](https://alltools.dev/reference/design/modular-scales-in-design/),
  [Spacing system cheat sheet](https://mantlr.com/blog/spacing-system-cheat-sheet).

---

## 2. Reference analysis

Both Drive files were reachable. Metadata was confirmed through the Drive API,
then both were downloaded and the byte counts matched exactly (4,463,902 and
111,605). The 1920 × 10115 public reference was sliced into nine strips with
ffmpeg and each was read at full resolution; the dashboard was read whole. The
live reference site was also fetched and its heading structure parsed.

Findings are in `DESIGN_REFERENCE_ANALYSIS.md`.

---

## 3. Asset pipeline

1. Four MP4s downloaded and probed — all real, playable H.264/AAC, 480 × 854,
   durations 36.23 / 57.73 / 38.71 / 15.23 s. Copied to `public/videos/`.
2. Poster frames extracted with ffmpeg from the real files.
3. Five original backdrops generated (budget: 10), converted PNG → WebP:
   **9.1 MB → 104 KB**.
4. `create-next-app` placeholder SVGs deleted.

Full inventory and rights status: `ASSET_REGISTER.md`.

---

## 4. Implementation

- Next.js 16.4.6 scaffolded with TypeScript, Tailwind v4, ESLint, App Router.
- Design tokens written into `@theme` in `globals.css`.
- Content layer built first (`src/content/`), then components, then pages.
- 14 public pages, 4 utility outputs, 24 components.

---

## 5. Issues found and fixed

Each was found by inspecting the rendered page, not by reading the source.

### 5.1 Homepage title missing the brand suffix

`<title>` rendered as `Turn long videos into short clips with AI`, with no
`| Zybble`. Cause: `title.template` in a layout does not apply to a page in the
**same** route segment, and `app/page.tsx` is in the root layout's segment.
Fix: an `absoluteTitle` option on `pageMetadata()`, used only by `/`. Verified:
14 unique titles across 14 routes.

### 5.2 Poster frame contained a racial slur

The first poster set was extracted at 2 s. The `sample-02` frame captured the
source video's burned-in caption at a point containing a racial slur, which then
appeared in the hero preview, the carousel and two feature mockups. Fix:
candidate frames reviewed across all four clips and clean timestamps chosen
(21 / 17 / 13 / 13 s). Verified visually in all three surfaces.

### 5.3 Stale images survived a dev-server restart

After replacing the posters, the browser still rendered the old frames while a
direct `curl` of the optimizer returned the new ones. Cause: `.next/cache/images`
is keyed by `(url, width, quality)`, and the entries were re-flushed to disk on
shutdown. Clearing the cache with the server **running** did not help. Fix: stop
the server, remove `.next` entirely, restart. Verified by screenshot.

### 5.4 Carousel titles collided with burned-in captions

Clip titles were overlaid on the thumbnail in the reference's style, but the
source clips already carry large burned-in captions, so the two fought. Fix:
moved the title below the frame, with `min-h-[2.75rem]` so one- and two-line
titles keep the buttons aligned across cards.

### 5.5 Scroll-snap ate the mobile gutter

At 390 px the first card sat flush against the viewport edge. Cause:
`scroll-snap-align: start` snaps to the scroll-port edge and ignores
`padding-left`, so the container auto-scrolled by exactly the 20 px padding.
Fix: `scroll-pl-5 sm:scroll-pl-0` to match. Verified by assertion: first card
left edge is now 20 px, with 86 px of the next card peeking.

### 5.6 Workflow step 02 preview was clipped

Step 02 puts its copy above its media. `flex-1` with an explicit `min-h`
overrides `min-height: auto`, letting the media box shrink below its content,
which `overflow-hidden` then clipped. Fix: raised the media minimum to 268 px.

### 5.7 Pricing rows did not align across cards

The highlighted middle card used `-mt-2 mb-2`, which pushed its 13 feature rows
out of alignment with its neighbours — visually undermining the whole point that
the lists are identical. Fix: removed the vertical offset; emphasis is now the
violet border plus `shadow-card` alone. Summary lines got a `min-h` so the CTAs
line up too.

### 5.8 LCP warnings on two routes

Next flagged the first backdrop on `/how-it-works` and the first poster on
`/examples` as lazy-loaded LCP candidates. Fix: `eagerFirstImage` and
`eagerFirstPoster` props so the component only marks an image `priority` on the
pages where it sits above the fold. Both warnings gone.

### 5.9 166 colour-contrast failures

An audit of real rendered text against composited painted backgrounds found
failures across every page. Two real causes:

- `--color-muted: #8b8899` → **3.45:1** on white. Used for all small meta text.
  Darkened to `#706D83` → **5.0:1** on white, **4.7:1** on `surface`.
- Status hues used as text: `#E9A23B` on white → **2.17:1**; `#16A34A` on
  `success-soft` → **2.96:1**. Added `--color-success-ink`, `--color-warning-ink`
  and `--color-error-ink` for text, keeping the brand hues for icons and fills.

The remaining 56 reported failures were an **audit bug, not a site bug**:
Tailwind v4 opacity modifiers compute to `oklab(…)`, which the script's regex
could not parse, so translucent badge backgrounds were skipped and white-on-ink
chips were scored against the page background. Fixed by rasterising every colour
through a 1 px canvas and compositing the real layer stack. Final result: **0
failures across all 14 pages.**

### 5.10 `setState` inside an effect

ESLint's `react-hooks/set-state-in-effect` flagged the header closing its menus
on route change. Rewritten to the documented "adjust state during render"
pattern with a `lastPathname` comparison.

### 5.11 Turbopack inferred the wrong workspace root

Installing Playwright at the parent level added a second lockfile. Pinned
`turbopack.root` in `next.config.ts`.

### 5.12 Screenshot artefact (tooling only)

Full-page captures painted the sticky header mid-page, because Chromium
stretches the viewport for the capture. Not a site bug — stickiness is asserted
separately. The harness now pins `header { position: static }` for full-page
captures only.

---

## 6. Verification

Everything below was run against the actual rendered pages. Nothing here is
claimed from inspection of the source.

### 6.1 Production build

```
next build → ✓ Compiled successfully
             ✓ Generating static pages (20/20)
18 outputs, every one ○ (Static)
```

### 6.2 Static analysis

| Check | Result |
| --- | --- |
| `tsc --noEmit` | 0 errors |
| `eslint src --max-warnings=0` | 0 errors, 0 warnings |

### 6.3 Rendering sweep — 14 routes × 7 widths = **98 page loads**

Widths: 360, 390, 430, 768, 1024, 1280, 1440.

| Assertion | Result |
| --- | --- |
| HTTP 200 | 98 / 98 |
| No horizontal page scroll | 98 / 98 |
| Exactly one `<h1>` | 98 / 98 |
| No uncaught page errors | 98 / 98 |
| No console errors or warnings | 98 / 98 |
| No failed network requests (4xx/5xx) | 98 / 98 |
| Unique `<title>` per route | 14 / 14 |

Horizontal overflow is asserted the hard way: the body's `overflow-x: hidden`
safety clip is lifted, the viewport is scrolled right, and `window.scrollX` is
required to be 0. Elements inside legitimate scroll containers are excluded by
walking their ancestor chain.

**120 screenshots** written to `qa/shots/` — a full-page capture per route per
width, plus close-ups of the hero, the carousel and the pricing section.

### 6.4 Interaction and accessibility — **41 / 41 passing**

`node qa/interactions.mjs`

- Skip link is the first tab stop and becomes visible on focus
- Product menu: closed by default, opens on click, exposes its links, closes on
  Escape, `aria-expanded` correct throughout
- Resources menu: opens on hover, closes on mouse-out
- FAQ: starts collapsed, opens on click, reveals its answer, closes on Enter
- Carousel: Previous disabled at the start, Next correctly disabled when all
  four cards fit at 1280
- **Exactly one `<video>` element is mounted after one play** — lazy mounting
  confirmed
- The selected clip actually plays, with native controls
- Playing a second clip pauses the first
- Larger preview dialog opens, pauses carousel playback, closes on Escape
- `#pricing` anchor target clears the sticky header
- Every non-inline interactive target is ≥ 24 × 24 CSS px
- Mobile: menu opens and closes, page scroll locks behind the sheet and is
  released afterwards
- Mobile carousel: 20 px gutter preserved, next card peeks by 86 px
- Contact form: empty submit raises an error summary, focuses it, marks all four
  fields `aria-invalid`; an invalid email is rejected; errors clear when fixed;
  submit shows a loading state; the unconnected endpoint is reported honestly
  and **no fake success state is ever shown**
- Reduced motion: smooth scrolling disabled, transition durations collapsed

### 6.5 Colour contrast — **0 failures across 14 pages**

`node qa/contrast.mjs` measures every text node against its real composited
background, applying the 4.5:1 / 3:1 thresholds by computed size and weight.

### 6.6 Visual comparison against the reference

Desktop and mobile captures were read back and compared section by section
against the reference slices: section order, two-tone headings, dash eyebrows,
backdrop-plus-floating-card treatment, alternating media placement, split FAQ,
split final CTA and the four-column footer all match the reference's structure
at roughly 90% of its density, with original Zybble visuals and copy.

---

## 7. Known limitations

1. **Contact form does not send.** By design — Phase 6. The form says so.
2. **Brand strip is gated.** Needs verification and wordmark licensing.
3. **Sample clips need rights clearance.** See `ASSET_REGISTER.md`.
4. **Legal pages are drafts** pending legal review, with placeholders for the
   operating entity, governing law, sub-processors and retention periods.
5. **Testimonial verification flags are `false`.** Published as instructed;
   authenticity and author authorisation still need recording.
6. **"Start Creating Free"** is the owner's specified CTA label but there is no
   free tier — the cheapest pack is $9. Flagged for a decision.
7. **No JSON-LD.** Deliberate: there is nothing truthful to mark up yet. Add
   `Product` / `Offer` in Phase 5. Never `AggregateRating`.
8. **`/login` routes to `/contact?intent=login`** until Phase 2 ships auth.

---

## 8. QA tooling

Kept in `/home/user/workspace/qa/`, outside the app so it does not ship.

| File | Purpose |
| --- | --- |
| `shoot.mjs` | Screenshots + overflow / heading / console / network audit across routes and widths |
| `interactions.mjs` | 41 functional and accessibility assertions |
| `contrast.mjs` | WCAG AA contrast audit with real colour compositing |

```bash
cd /home/user/workspace
ROUTES="/,/features,…" WIDTHS="360,390,430,768,1024,1280,1440" node qa/shoot.mjs
node qa/interactions.mjs
ROUTES="/,/features,…" node qa/contrast.mjs
```

---
---

# Build Log — Phase 2

SEO landing pages, comparison pages, blog and free tools. Added to the Phase 1
repository; no Phase 1 page was redesigned.

## 1. Starting state

The sandbox had been reset between phases: `node_modules`, `.next`, the
Playwright browser and its system libraries were all gone. The repository
itself was intact. Everything was reinstalled before work began.

## 2. Research

Conducted before any code, prioritising Google's own documentation.

### Google Search Essentials, helpful content, spam policies

- Search Essentials is three parts: technical requirements, spam policies,
  key best practices. Minimum for indexing: Googlebot not blocked, HTTP 200,
  indexable content. Google states plainly that meeting all of it **does not
  guarantee** crawling, indexing or serving — which is why nothing on this
  site promises rankings.
- **Scaled content abuse**: "many pages generated for the primary purpose of
  manipulating search rankings and not helping users … no matter how it's
  created". This directly shaped the decision not to template the seven
  solution pages.
- **Misleading functionality** is a named spam policy — a tool that promises
  something it does not deliver. Each calculator therefore states what it does
  *and does not* compute.
- Google's October 2026 helpful-content update names four rater attributes
  (effort, originality, talent/skill, accuracy) and calls out **fabricated
  author profiles** as a low-quality signal. Articles are attributed to the
  organisation, and the page says so.
- Sources: [Search Essentials, as documented](https://hirebalzac.ai/google-search-essentials/),
  [Google spam policies, as documented](https://hirebalzac.ai/google-spam-policies/),
  [What changed in the helpful content guidance](https://codeofentry.com/google-helpful-content-guidelines/).

### Structured data

- **FAQ rich results were retired on 7 May 2026.** Search Console reporting
  was removed in June 2026 and Rich Results Test support in August. No
  `FAQPage` markup is emitted, and the audit fails if any appears.
- `SoftwareApplication` rich results require `aggregateRating` or `review`.
  Zybble has neither, so the rich result is out of reach — the markup is still
  emitted with accurate `AggregateOffer` data and becomes eligible the day
  real reviews exist.
- Rich result eligibility is not a guarantee of display, and structured data
  is not a ranking factor.
- Sources: [Structured data in 2026](https://axiobyte.online/blog/structured-data-2026-what-still-earns-rich-results),
  [Rich results — eligibility vs guarantee](https://patrickstox.com/technical-seo/on-page/structured-data/rich-results/),
  [Schema markup examples with 2026 status](https://nadiamohamed.me/insights/schema-markup-examples/).

### Video SEO

- `VideoObject` requires `name`, `thumbnailUrl` and `uploadDate` (ISO 8601).
- Google indexes a video only when it sits on a **watch page** whose main
  purpose is that single video. A carousel on a product page does not qualify.
- Combined with the unresolved rights on the sample clips, this made gating
  `VideoObject` the correct call rather than a cautious one.
- Sources: [Video SEO guide](https://www.relevantaudience.com/seo/video-seo-guide/),
  [VideoObject schema requirements](https://patrickstox.com/technical-seo/on-page/structured-data/creative-works/videoobject-schema/).

### Comparison page practice

Consistent across sources: be genuinely honest about where the competitor
wins, use real pricing at real tiers, pair a scannable table with prose
context, and re-audit against the competitor's live pricing twice a year.
Rigged comparisons convert poorly and get contradicted publicly.

- Sources: [SaaS SEO 2026](https://www.nicodigital.com/digital-marketing/saas-seo-complete-guide-2026/),
  [SaaS SEO guide](https://onelittleweb.com/seo-guide/saas-seo-guide/),
  [SaaS SEO growth playbook](https://shazzseo.com/seo-for-saas-companies-a-growth-playbook/).

### Competitor pricing — verified 1 December 2026

Compiled from each vendor's own pricing page plus recent independent write-ups
citing it. Stored in `src/content/competitors.ts` with a verification date and
source links. Sources conflicted on Klap's billing unit (clips vs uploaded
minutes, which changed during 2026) and on Vizard's plan names across
aggregator sites; where they conflicted, the vendor's own page was used and
the ambiguity is stated on the page rather than hidden.

### Platform specifications — verified 1 December 2026

All three platforms agree on 1080 × 1920 / 9:16. Maximum lengths differ and
reported Instagram Reels upload ceilings varied between sources checked the
same day. `content/platforms.ts` records the consistently-reported figure and
states where the uncertainty is.

## 3. What was built

| Group | Count | Routes |
| --- | --- | --- |
| Solution pages | 7 | `/ai-video-repurposing`, `/ai-clip-generator`, `/long-video-to-shorts`, `/podcast-clip-maker`, `/webinar-to-clips`, `/for-content-creators`, `/for-agencies` |
| Comparison | 4 | `/compare` + 3 `*-alternative` pages |
| Blog | 11 | `/blog` index + 10 articles |
| Tools | 4 | `/tools` + 3 working calculators |

Plus: `lib/schema.ts`, `lib/analytics.ts`, `components/seo/*`,
`components/blog/*`, `components/tools/*`, five content modules, and updated
navigation, footer, sitemap and robots.

`/youtube-to-shorts` was **not** built — see §6.

## 4. Issues found and fixed

### 4.1 Stale Turbopack module graph

`GenerationSettingsPreview` was appended to an existing file with `cat >>`;
the dev server kept serving the pre-append module and `/ai-clip-generator`
500'd with "Element type is invalid". A restart fixed it. Noted because the
error message points at the consuming component, not at the stale module.

### 4.2 Cross-origin dev resources blocked

The sandbox preview is served from a proxied host, which Next blocks from
`/_next/hmr` by default. Added `allowedDevOrigins: ["*.e2b.app"]` —
development only.

### 4.3 `dynamicParams` incompatible with Cache Components

`export const dynamicParams = false` fails the build under `cacheComponents`.
Removed; `notFound()` already handles unknown slugs.

### 4.4 Soft 404s on dynamic routes — the significant one

With Partial Prefetching on, Next's validation asks for `params` to be awaited
inside `<Suspense>`. Doing that streams the response, so the **200 status is
committed before `notFound()` runs** — `/blog/nope` and
`/compare/nope-alternative` both returned 200 with a 404 page body.

First attempt was to disable `partialPrefetching`; Next then warns that the
option must be set explicitly and recommends enabling it. The correct answer
was in the error message itself: `export const instant = false` on the two
dynamic segments, which accepts a blocking render. Every real slug is
prerendered by `generateStaticParams`, so there is no shell to lose.

Verified after the fix: `/blog/nope` → 404, `/compare/nope-alternative` → 404,
`/not-a-page` → 404.

### 4.5 `og:image` missing on every page except `/`

A page-level `openGraph` object **replaces** the parent's rather than merging,
so the root `opengraph-image.tsx` convention only applied to `/`. Fixed by
re-declaring the image inside `pageMetadata()`. Now 39/39.

### 4.6 Heading level skipped on `/pricing`

The pricing section renders pack names as `h3`. With the section heading
suppressed on the dedicated pricing page, the document jumped `h1 → h3`. Added
a screen-reader-only `h2` when the visible heading is off.

### 4.7 "a OpusClip alternative"

The comparison hero built its H1 by concatenating an article with the
competitor name. Reworded to avoid the article entirely.

### 4.8 Test expectation wrong, not the code

The aspect ratio test asserted 31.7% of frame retained; the correct value is
31.6% (607.5 / 1920). The calculator was right; the assertion was fixed.

## 5. Verification

Everything below was run against the rendered pages.

### Static analysis

| Check | Result |
| --- | --- |
| `tsc --noEmit` | 0 errors |
| `eslint src --max-warnings=0` | 0 errors, 0 warnings |
| `next build` | 47 outputs, all prerendered |

### Rendering sweep — 39 routes

| Widths | Runs | Result |
| --- | --- | --- |
| 390, 1280 (all 39 routes) | 78 | All 200 · no horizontal scroll · exactly one h1 · no page errors · no console errors or warnings · no failed requests · 39 unique titles |
| 360, 430, 768, 1024, 1440 (15 representative routes) | 75 | Same, all clean |

**153 page loads, zero failures.** Screenshots in `qa/shots/` and
`qa/shots-wide/`.

### Technical SEO audit — `qa/seo.mjs`

39 routes, **0 problems**.

```
Organization         39 pages
WebSite              39 pages
BreadcrumbList       26 pages
BlogPosting          10 pages
SoftwareApplication   4 pages

Canonical present:    39/39
Unique titles:        39/39
Unique descriptions:  39/39
Description length:   min 101, max 178
```

The audit fails the run if `FAQPage`, `AggregateRating` or `Review` ever
appear, if a heading level is skipped, if link text is generic, if an image
lacks `alt`, or if a page carries fewer than 8 internal links.

### Calculator tests — `qa/tools.mjs`

**31/31 passing.** These assert real arithmetic, not that a box appeared:

- 1920×1080 → 16:9, decimal 1.7778, crop to 9:16 gives 608 × 1080 and 31.6% of
  frame area kept
- Same-shape conversion correctly reports no crop; zero width is rejected
- 1:30 → `PT1M30S`, 2,700 frames at 30 fps, 2,160 at 24 fps, 1.50 minutes
- 90 s is within all three platform limits; 5 minutes is over two of three
- 60 s at 150 wpm ≈ 150 words; `abc` is rejected with an error
- 4 recordings × 60 min × 6 clips at 20 min each → 24 clips/month, 288/year,
  4.0 source hours/month, 48/year, 8.0 manual hours/month, 96/year, 12.8
  working days; changing inputs recalculates; reset restores defaults
- The output is labelled an estimate and does not invent a credit cost

### Interaction and accessibility — `qa/interactions.mjs`

**41/41 passing** (the Phase 1 suite, re-run for regressions): nav dropdowns,
mobile sheet, FAQ accordion, carousel lazy-mount and single-play, dialog,
anchors, 24 px targets, contact form states, reduced motion.

### Contrast — `qa/contrast.mjs`

**0 failures across all 39 routes**, measured against composited painted
backgrounds.

### Status codes

| URL | Expected | Actual |
| --- | --- | --- |
| 39 public routes | 200 | 200 |
| `/blog/nope` | 404 | 404 |
| `/compare/nope-alternative` | 404 | 404 |
| `/not-a-page` | 404 | 404 |

### Visual QA

Desktop and mobile full-page captures were read back for every new page and
compared against Phase 1 for consistency: same container width, same two-tone
headings, same dash eyebrows, same card radii, same button sizes, same violet
usage. No Phase 1 page was altered except the `/blog` index (replaced by the
real article index), the navigation, the footer and the `h2` fix on
`/pricing`.

## 6. Deliberate omissions

| Item | Reason |
| --- | --- |
| `/youtube-to-shorts` | The condition attached to it was not met. Zybble has no YouTube URL ingestion workflow — every `CAPABILITIES` flag is still false — and YouTube's Terms of Service prohibit downloading except through means YouTube permits. A page marketing that workflow would describe something that does not exist and invite a takedown. Recorded in `DEFERRED_ROUTES` with its unblock condition. Nothing links to it. |
| `FAQPage` schema | Rich result retired 7 May 2026. |
| `AggregateRating` / `Review` | No reviews exist. |
| `VideoObject` | Rights unverified **and** the carousel pages are not watch pages. Builder written and gated. |
| Keyword volume figures | No keyword tool was used. Inventing volumes would be the same failure as inventing statistics. `KEYWORD_TO_URL_MAP.md` records evidence of intent instead and says how to validate properly. |
| Core Web Vitals claims | The structural work is done; the numbers have not been measured on production hardware, so no claim is made. |

## 7. Known limitations carried forward

1. Competitor pricing needs re-verifying every six months.
2. Platform specifications need the same.
3. Hedged capability wording ("supported …", "Planned") stays until the
   processing backend ships.
4. The sample clips still need rights clearance — unchanged from Phase 1, and
   now also the reason `VideoObject` is gated.
5. No analytics provider is attached; `track()` is a no-op outside
   development.
6. `/blog` has no pagination because ten articles do not need it. Add it, with
   self-referencing canonicals on paginated URLs, past roughly thirty.

---
---

# Build Log — Phase 3

Authentication frontend. No backend was connected and no authentication was
simulated.

## 1. Starting state

The sandbox had been reset again: `node_modules`, `.next`, the Playwright
browser and its system libraries were gone. The repository was intact.
Everything was reinstalled before work began.

## 2. Research

Verified against current guidance before any code.

### Supabase Auth with the Next.js App Router

- **`@supabase/ssr` is the current package.** `@supabase/auth-helpers-nextjs`
  is deprecated and does not work cleanly with the App Router.
  `createBrowserClient` for the browser, `createServerClient` for Server
  Components, Route Handlers and middleware.
- On the server use **`getUser()`**, never `getSession()` — `getSession()`
  returns whatever is in the cookie without verifying the JWT signature.
- Middleware must call the auth check **immediately** after constructing the
  client with nothing in between, and must return the same response object
  the cookie helpers wrote to. A fresh `NextResponse.next()` drops the
  refreshed cookies.
- The `setAll` handler in the server client needs a `try/catch`: Server
  Components cannot write cookies, and middleware handles the refresh.
- Sources: [Supabase Auth + middleware session guide](https://www.iloveblogs.blog/guides/supabase-auth-complete-session-middleware-guide),
  [Supabase Auth + Next.js complete guide](https://designrevision.com/blog/supabase-auth-nextjs),
  [Troubleshooting Supabase Auth & SSR in Next.js 16](https://www.mohdsaif.in/blog/supabase-auth-nextjs-16-guide).

### PKCE, and why email links need `token_hash`

This was the single most consequential finding.

- `@supabase/ssr` defaults to the **PKCE flow**. The default
  `{{ .ConfirmationURL }}` template returns to the app with `?code=`, and
  `exchangeCodeForSession` can only redeem that in the browser that started
  the flow, because the code verifier lives in that browser's storage.
- Signing up on a laptop and opening the email on a phone therefore fails
  with a PKCE verifier error — a very common real-world path.
- The fix is to point the email templates at
  `/auth/callback?token_hash={{ .TokenHash }}&type=…` and call
  `verifyOtp({ token_hash, type })`, which is stateless and works from any
  device. Keep the `code` branch for OAuth and same-browser links.
- A PKCE auth code is **single use** and valid for roughly five minutes.
- `next` must be validated as an internal path — `//evil.com` and
  `/\evil.com` are protocol-relative to a browser, so `startsWith("/")`
  alone is an open redirect.
- Error detail must not be echoed into the URL; it becomes a leak path.
- Sources: [Supabase email confirmation in Next.js: every cause and the fix](https://dev.to/joancomadran/supabase-email-confirmation-not-working-in-nextjs-every-cause-and-the-fix-7c3),
  [Supabase magic links, OTP and confirmations](https://www.brevo.com/blog/supabase-magic-links/),
  [Supabase Auth production implementation guide](https://tomodahinata.com/en/blog/supabase-auth-production-implementation-guide-flows-jwt-signing-keys-sessions-mfa),
  [Supabase "error sending confirmation email": 5 fixes](https://www.iloveblogs.blog/post/supabase-email-confirmation-fix).

### Rate limits and password policy

- Supabase returns `over_email_send_rate_limit` (429) past the per-user email
  window of roughly 60 seconds. The resend cooldown mirrors that.
- bcrypt — which Supabase Auth uses — silently truncates at 72 bytes, so the
  maximum password length is 72.
- NIST SP 800-63B: favour length over composition rules, accept all
  characters, do not force rotation. The strength meter advises above the
  8-character minimum rather than blocking.

## 3. Architectural change: route groups

The root layout rendered `SiteHeader` and `SiteFooter` for every page, which
would have put the marketing navigation on the sign-in screen. Twenty-two
route directories and the home page were moved into `app/(marketing)/`, and
the chrome moved into that group's layout. `app/(auth)/` owns the auth
chrome.

Route groups do not appear in the URL. The build output was compared before
and after: **every public path is identical**, with six new auth routes
added. `app/not-found.tsx` renders its own header and footer because it sits
outside both groups.

## 4. Issues found and fixed

### 4.1 Clicks on auth links silently did nothing — the significant one

Found during QA: a real mouse click on "Create an account" on `/login` did
not navigate, while a synthetic `dispatchEvent("click")` did, and the same
links worked on marketing pages.

Cause: the email field is autofocused. A real `mousedown` on the link blurred
it, blur validation fired on the empty field, the error summary was inserted
above the form, the page shifted down, and by `mouseup` the link had moved —
so no `click` event was ever generated.

This is a genuine usability defect, not a test artefact: any user clicking
"Forgot password?" or "Create an account" from the focused empty field would
have missed. Fixed with two rules in `useAuthForm`:

1. Blurring a field the user never typed into raises no error.
2. The error summary only appears after a submit attempt.

Both are better UX independently — tabbing through a form should not turn it
red — and together they guarantee validation never moves the page under the
cursor.

### 4.2 Callback stuck on "Verifying" forever

`CallbackPanel` guarded its verification effect with a `started` boolean ref.
Under React's development double-invoked effects the first pass started the
request and set the flag, the remount cancelled that pass, and the second
pass saw the flag and did nothing — so the result was never applied.

Fixed by holding the **in-flight promise** in the ref instead of a boolean.
The request is still made exactly once, and whichever pass is mounted applies
the result. This also makes the single-use PKCE code safe from a double
exchange in production, which the boolean never did.

### 4.3 Backdrop overlay washing out the logo

The white radial overlay in `AuthLayout` painted over the header, rendering
the logo at roughly 45% opacity. Both backdrop layers now sit at `z-0` and
the header, content and footer at `z-10`.

### 4.4 Duplicate buttons on the callback failure states

The "missing code" state offered "Go to sign in" and "Back to sign in" — the
same destination twice. The secondary action is now suppressed when it would
duplicate the primary. `missing_code` also moved from the error tone to
warning: opening the page directly is a misuse, not a failure.

### 4.5 Type errors

`z.literal(true)` forced the `acceptTerms` input type to `true`, so an
unchecked initial value would not typecheck; replaced with
`z.boolean().refine(...)`. And `cn()`'s `ClassValue` does not accept the
`bigint` that `ReactNode` permits, so a `trailing && "pr-12"` expression
became a ternary.

### 4.6 Two test expectations were wrong, not the code

- The keyboard-order assertion expected Tab to reach the email field, but it
  is autofocused, so Tab starts *after* it.
- The "no hardcoded credentials" bundle scan matched `password123` — which
  appears in the deliberate weak-password deny-list in `lib/auth/password.ts`.
  The pattern now looks for an email/password *pair* rather than any weak
  password string.

## 5. Verification

### Static analysis

| Check | Result |
| --- | --- |
| `tsc --noEmit` | 0 errors |
| `eslint src --max-warnings=0` | 0 errors, 0 warnings |
| `next build` | 53 outputs, all prerendered |

### Auth suite — `qa/auth.mjs`, **70/70 passing**

- **Login**: heading, noindex, no social buttons, no "remember me", autofocus,
  masked by default, empty-submit summary with focus, `aria-invalid` on both
  fields, invalid email rejected, toggle show/hide with `aria-pressed`,
  honest unavailable state, no fake sign-in, no fake redirect, full keyboard
  reachability.
- **Signup**: quiet before blur, error after blur, `Too short` at 3 chars,
  common-password detection, alphabetical-run penalty, `Good`/`Strong` for a
  long mixed password, email-derived password called out, all three
  requirements listed, mismatch caught and cleared, terms enforced, honest
  unavailable state, no account-created claim.
- **Forgot**: empty submit rejected, honest state, no "we've sent" claim,
  never states whether the account exists.
- **Reset**: form by default, minimum enforced, `?error=expired` and
  `?error=invalid` dead-link states, form hidden in those states.
- **Verify**: prefill from query, no verified claim, resend reports honestly,
  no fake "email sent", handles a missing param.
- **Callback**: all four parameter-driven states, plus `?code=` and
  `?token_hash=&type=` both recognised, and never claims success.
- **Security**: no service-role key, no credential pair, no JWT literal in
  the bundle; `new-password` fields are `type="password"` in markup.
- **Navigation**: six cross-page links, and marketing chrome returns on `/`.
- **Mobile**: submit reachable in a 420 px-tall viewport, no horizontal
  scroll at 360 px.

### Screenshots

**36 captures** across 6 routes × 6 widths (360 / 390 / 430 / 768 / 1280 /
1440) in `qa/shots-auth/`. All 200, no horizontal scroll, exactly one `h1`
each, no console, page or network errors.

### Contrast

`qa/contrast.mjs` across all 39 marketing routes **and** the 6 auth routes:
**0 failures**.

### Regression

| Suite | Result |
| --- | --- |
| `qa/seo.mjs` (39 marketing routes) | 0 problems |
| `qa/tools.mjs` | 31/31 |
| `qa/interactions.mjs` | 41/41 |

The route group move changed no public URL and broke nothing.

### Indexing

All six auth routes return `noindex, nofollow, nocache`. None appears in
`sitemap.xml`. `/login` and `/signup` were **removed** from the `robots.txt`
disallow list so the directive is actually crawlable; `/auth/` was added,
since the callback is transactional.

## 6. Awaiting Phase 6

Every item below is a backend connection, not missing UI.

| Capability | Status | Flag |
| --- | --- | --- |
| Sign in | UI + validation complete; no session issued | `AUTH_BACKEND.ready` |
| Sign up | UI + validation complete; no account created | `AUTH_BACKEND.ready` |
| Password reset request | UI complete; no email sent | `AUTH_BACKEND.ready` |
| Password update | UI complete; nothing changed | `AUTH_BACKEND.ready` |
| Resend verification | UI + cooldown complete; no email sent | `AUTH_BACKEND.ready` |
| Callback verification | All six states built; nothing verified | `AUTH_BACKEND.ready` |
| Remember me | Not offered | `AUTH_BACKEND.rememberMe = false` |
| Social sign-in | Not offered | `AUTH_BACKEND.socialProviders = []` |
| Route protection middleware | Not built — no protected routes yet | — |

The full Phase 6 checklist, including the Supabase dashboard changes that
cannot be made from code, is in `docs/AUTH_FLOW.md` §6.

---

# Build Log — Phase 4

Customer dashboard. Thirteen routes, one shell, no invented data.

## 1. Starting state

Phases 1–3 shipped: 39 marketing routes, 6 auth routes, the token system in
`globals.css`, the `ui/` primitives, and two typed boundaries
(`lib/auth/client.ts`, `CONTACT.endpointReady`) that report honestly that
nothing is connected. Phase 4 extends that pattern rather than inventing a
new one.

Nothing from Phases 1–3 was replaced. Four files were touched:

| File | Change |
| --- | --- |
| `src/app/robots.ts` | Added `/dashboard/` to the disallow list |
| `src/components/ui/Icons.tsx` | 19 new line icons appended (49 total) |
| `src/app/globals.css` | Added `.zy-range` |
| `src/content/pricing.ts` | Corrected one sentence — see §4 |

## 2. Research

Carried out before any code, as in previous phases.

| Topic | What was taken from it |
| --- | --- |
| SaaS dashboard shells (Linear, Stripe, Vercel, Loom) | Persistent left rail with grouped sections; a quiet top bar carrying context rather than actions; one primary action per page |
| Reference dashboard screenshot | Sidebar at ~15–16 % of desktop width, white surface, light-violet selected pill, line icons, logo upper-left, search directly beneath. Adopted as structure; none of the social-scheduling functionality was copied |
| Empty-state research | The empty state is the first screen a real user sees, so it gets a heading, a sentence of orientation, and exactly one obvious next step |
| AI job-processing UX | Stage-based progress, not synthetic percentages. Users tolerate "queued → processing → copying" and distrust a bar that lies |
| Loading patterns | Skeletons that mirror the real layout prevent the shift that spinners cause |
| Accessible navigation | A single `<nav>` landmark per region, `aria-current="page"`, native `<dialog>` for the palette and the confirmations |
| Mobile dashboard layouts | Off-canvas drawer with a scroll lock; tables scroll inside a bordered panel rather than breaking the page |
| ClipSDK documentation | Every parameter range, source constraint and output format now encoded in `lib/dashboard/clipsdk.ts` with the verification date |

## 3. What was built

**Data layer (5 modules).** `types.ts` (domain shapes, `Query<T>`,
`STATUS_META`), `data.ts` (the boundary — every read returns `unavailable`,
every write returns a message saying nothing was sent), `clipsdk.ts`
(provider constraints verified 2 December 2026), `credits.ts` (policy,
estimator, the six rules), `format.ts` (every helper returns `—` rather than
guessing), `schemas.ts` (Zod, shared with Phase 6 Server Actions).

**Shell (4 components).** `DashboardShell`, `Sidebar`, `CommandSearch`,
`dashboard-nav.ts`.

**Primitives (5 modules).** `Primitives.tsx` (12 exports), `QueryView`,
`Records`, `Toolbar`, `ConfirmDialog`.

**Features (11 components).** Three list views, three detail views, the
three-part upload workflow, the generation timeline, two settings forms.

**Pages (13 + 1 layout).**

See `docs/DASHBOARD_UX.md` for the full behavioural specification and
`docs/DASHBOARD_DATA_REQUIREMENTS.md` for the Phase 6 contract.

## 4. Issues found and fixed

### Production build failed: `searchParams` outside `<Suspense>`

`/dashboard/clips` could not be prerendered. Every page awaited
`searchParams` at the top of the component to read the dev-only `?__state`
override, which opts the whole route out of prerendering under Cache
Components.

Fixed with `previewFrom()`, which short-circuits on
`process.env.NODE_ENV === "production"` **before** awaiting — so in a
production build the promise is never touched — and is called inside the
`<Suspense>` boundary in development. All thirteen routes now prerender.

### `cn()` has no conflict resolution — two silent style bugs

`cn()` is a plain joiner, so a base class and an override both land in the
class list and CSS source order decides. Two real defects:

- `EmptyState` with `className="…py-6"` over a base `py-14` kept `py-14`,
  leaving ~50 px of unexplained space under the overview's empty state.
- `Panel className="border-error/30"` over a base `border-line` kept
  `border-line`, so the account-deletion panel had no red border at all.

Rather than add `tailwind-merge` and change behaviour across every existing
marketing component, both were converted to variants: `EmptyState tone`,
`Panel tone`. Documented in `DESIGN_SYSTEM.md` so the next override does not
repeat it.

### Three lint errors from React's new purity rules

- `DashboardShell` read `localStorage` into state inside an effect →
  rewritten as a `useSyncExternalStore` store with a server snapshot.
- `Sidebar` set the ⌘/Ctrl label from an effect → same treatment.
- `GenerationsList` called `Date.now()` inside `useMemo` → the date filter
  now stores the **cutoff**, computed once in the change handler. That is
  also better behaviour: "last 7 days" means seven days from when it was
  chosen, not a window that silently drops rows as the user types.

### JSX comment inside a ternary branch

`{/* … */}` before an element inside `(…)` is two expressions, not one.
Turbopack reported `Expected '</', got 'ident'` and every page importing
`Records.tsx` 500'd. Caught because `/dashboard` stopped rendering, not
because `tsc` complained — `tsc` had not been re-run after the edit.

### Accessibility defects found by the harness

- Clip-count slider was a 455 × 6 px target → `.zy-range` makes it 24 px
  tall with a 6 px painted track.
- "View all" and "Receipt" links were 18 px tall → `inline-flex min-h-6`.
- Clip selection checkbox was 20 px → 28 px hit area via label padding.
- Collapsed sidebar clipped its own expand button: 76 px of rail cannot hold
  a 28 px logo, an 8 px gap and a 32 px button. The toggle now moves to its
  own centred row when collapsed.

### Contrast failures

`--color-muted` (#706D83) on light violet (#EEE9FF) is 4.22:1 — fine on
white, short of AA at 12 px on a selected tile. The selected state of every
option tile now steps to `--color-body` (5.06:1). Two instances, both fixed.

### Pricing copy contradicted the estimator

`CREDIT_EXPLAINER` on the public pricing page said cost scales with "the
length of the video you upload **and the number of clips you generate**".
ClipSDK bills on source length only, and the in-product estimate says so.
The sentence was corrected rather than leaving the marketing site and the
product disagreeing about what a customer will be charged.

### Stat cards misaligned on `/dashboard/credits`

One of four had an icon, so its value sat lower than the other three. All
four now carry an icon.

### Copy fixes

- "Past 3 hours only the first 3 are processed" → "Beyond 3 hours, only the
  first 3 hours are processed — and only those are billed."
- "1 credits" → `pluralise()` on both the headline figure and the
  reservation row.
- Duration fields misaligned because one hint wrapped to two lines → both
  hints reserve two lines from `sm` up.
- "+ See credit packs" → the plus is now opt-out via `primary.icon: false`.

### A failure that was *not* a code defect

`qa/interactions.mjs` failed repeatedly in development with 30–90 s
actionability timeouts on the clip carousel. Investigation showed
`page.evaluate` taking 1.4–6.2 s and a load average of 3.7 on a 2-core
sandbox: the dev server's cold compile was starving the browser. Against a
production build the same suite passes 41/41 with no changes to the
carousel. The suite's action timeout was raised to 90 s so a slow machine
is distinguishable from a broken UI, and the regression runs now target
`next start`.

## 5. Verification

All against the production build (`next start`), not the dev server.

| Check | Result |
| --- | --- |
| `tsc --noEmit` | clean |
| `eslint` | clean — 0 errors, 0 warnings |
| `next build` | 66 routes, no prerender errors |
| `qa/dashboard.mjs` | **131/131** |
| `qa/contrast.mjs` (13 dashboard routes) | no failures |
| `qa/contrast.mjs` (11 dev-only state URLs) | no failures |
| `qa/shoot.mjs` (13 routes × 7 widths) | 91 captures, no horizontal scroll, no console errors, no failed requests |
| `qa/dashboard-states.mjs` | 8 interaction captures + live estimate assertion |
| `qa/seo.mjs` | no problems, 39 routes |
| `qa/tools.mjs` | 31/31 |
| `qa/auth.mjs` | 70/70 |
| `qa/interactions.mjs` | 41/41 |

### What `qa/dashboard.mjs` asserts

Per route (×13): 200 response · console clean · all targets ≥ 24×24 ·
no skipped heading level · every control labelled · exactly one `h1` ·
the not-connected notice present · no invented records matching a
fabricated-data pattern.

Globally: credit chip shows `—` not `0` · no stat card contains a digit ·
⌘K opens the palette and Enter navigates · the drawer starts off-canvas,
opens, locks body scroll and closes on navigation · filters operate on an
empty set without breaking · the cost panel shows no number before a source
is chosen · `Generate Clips` is unavailable without a source · URL import
rejects `http://` and non-allow-listed hosts and accepts YouTube and direct
file links · both destructive dialogs refuse the wrong phrase, unlock on the
exact phrase, and report honestly that nothing happened · the sidebar
collapses and the preference survives a reload · **`?__state` is inert in a
production build.**

### End-to-end estimate check

`qa/dashboard-states.mjs` selects a real 4.5 MB MP4 from `public/videos/`,
and asserts that the browser reads its duration and the cost panel produces
a figure from it: *1 min source → 1 billed minute → 1 credit estimate → 2
credits reserved.* The arithmetic shown to a customer is the arithmetic the
module computes, measured from a real file.

### Indexing

`noindex, nofollow, nocache` on all thirteen routes. Zero `/dashboard`
entries in `sitemap.xml`. `/dashboard/` added to the `robots.txt` disallow
list — unlike the auth pages, there is nothing here a crawler should fetch.

## 6. Deliberate omissions

| Not built | Why |
| --- | --- |
| Notification bell | No notification source exists. A bell that never rings implies a feature |
| Admin navigation | Out of scope, and `DASHBOARD_NAV` contains no admin group so one cannot leak through a logic bug |
| Record search in ⌘K | There are no records. The palette footer says search arrives with the data layer |
| Upload progress animation | No endpoint to animate against. The progress component exists and is driven by real byte counts in Phase 6 |
| Bulk clip actions | Selection UI exists on `ClipCard`; the actions need a backend to act on |
| `middleware.ts` | There is no session to check. Now the first genuine blocker — `/dashboard/*` is unprotected |
| Charts | Every series would be fabricated |

## 7. Known limitations carried forward

1. **No backend.** Every read is `unavailable`; every write validates and
   then reports that nothing was sent. `DASHBOARD_BACKEND.ready = false`.
2. **`/dashboard/*` is unprotected.** It must not ship without middleware.
3. **The credit rate is unconfirmed.** `CREDIT_POLICY.rateConfirmedBy` is
   `null`. 1 credit per source minute is a placeholder for an owner
   decision, and it is displayed to customers.
4. **ClipSDK constraints were verified on 2 December 2026** and need
   re-verifying before launch. One object drives the whole form.
5. **The data-ready layouts have never rendered a real record.** They are
   typed against `types.ts` and compile, but `ProjectCard`, `GenerationRow`,
   `ClipCard`, `PurchaseRow` and the three detail bodies have only been
   exercised through their loading and empty branches. Phase 6 should
   screenshot each one the first time real data arrives.
6. **Legal pages still need owner and legal review** (carried from Phase 1).

---

# Build Log — Phase 5

Administration control panel. Nineteen routes, one shell, no invented
operational data and no pretended access control.

## 1. Starting state

Phases 1–4 shipped: 39 marketing routes, 6 auth routes, 13 customer
dashboard routes, the token system, the `ui/` primitives, and four typed
boundaries that report honestly that nothing is connected. Phase 5 extends
that pattern.

Nothing from earlier phases was replaced. Four files were touched:

| File | Change |
| --- | --- |
| `src/app/robots.ts` | Added `/admin/` to the disallow list |
| `src/components/ui/Icons.tsx` | 13 new line icons (75 total) |
| `src/lib/dashboard/credits.ts` | Added `promotional_grant` to the ledger kinds |
| `src/components/dashboard/Toolbar.tsx` | Tagged the search input (`data-toolbar-search`) |
| `eslint.config.mjs` | Allow `^_`-prefixed unused params — contract signatures |

The `promotional_grant` kind is a substantive change, not a convenience:
credits an administrator gives away and credits a customer bought must never
be summed together, because the first is a cost and the second is revenue.
Collapsing them into one kind would make that distinction unrecoverable.

## 2. Research

| Topic | What was taken from it |
| --- | --- |
| SaaS dashboard UX 2026 | Status → Context → Investigation → Action, rather than card → card → card; role-based information hierarchy; tables beat charts when exact values matter |
| Data table patterns | Sticky header, sticky identifying column, right-aligned numerics, visible sort direction, visible scale ("showing X of Y"), distinct empty vs no-results, pagination over infinite scroll |
| Admin panel design | Inline row actions, contextual filters at the top of every table, 3–5 critical metrics, audit logs with actor/action/target/timestamp/request metadata |
| RBAC UX | Roles named like jobs; rows are verbs grouped by resource; sensitive actions flagged and sorted first; **explain access** as a provenance chain; preview a role change as a diff; write the audit log for a non-engineer |
| Payment reconciliation | Idempotent webhook handling; the ledger is the source of truth; reconciliation is comparing provider observations with internal records |
| Background job monitoring | Three views: live queue state, terminal outcomes, and retry/dead-letter visibility — a job retrying in 10 s and one waiting an hour must not look alike |

## 3. What was built

**Data layer (5 modules).** `types.ts`, `data.ts` (the boundary),
`metrics.ts` (11 metrics + 10 series with source and formula), `settings.ts`
(settings spec + an 8-entry secret inventory), `permissions.ts` (5 roles,
24 permissions, `explainAccess`, last-owner guard).

**Shell (4 components).** `AdminShell`, `AdminSidebar`, `AdminCommandSearch`,
`admin-nav.ts`.

**Primitives (5 modules).** `DataTable`, `ListSurface`, `FilteredList`,
`Primitives` (metric cards with provenance, status pills, governance gates,
table empty states), `ConfirmAction`, `Chart`.

**Features (6 components).** `UserDetailPanels`, `GenerationPanels`,
`CreditAdjustTool`, `SettingsEditor`, `AnalyticsView`, `PermissionMatrix`.

**Content managers (3).** `ShowcaseManager`, `TestimonialManager`,
`BrandLogoManager` — the only surfaces reading real records.

**List components (9)** in `components/admin/lists/`, one per table.

**Pages (19 + 1 layout)** in `app/(admin)/`.

## 4. Issues found and fixed

### Server components cannot pass functions to client components

The first build failed on every list page: `columns`, `rowKey` and `rowHref`
are functions and cannot cross the server→client boundary. Resolved the way
the customer dashboard already does it — a client component per list that
owns its column definitions, with the page staying a server component and
supplying only the resolved query. Nine pages split, with their option
constants and helper functions moved across.

### `previewFrom` at the top of a page breaks dev prerendering

The admin pages resolved the QA preview override in the page component. In
production the `NODE_ENV` short-circuit means the `searchParams` promise is
never touched, so the build passed — but in development every admin route
logged `Next.js encountered runtime data during prerendering`. That is the
same class of bug fixed in Phase 4, reintroduced by not following the
pattern. All pages now resolve it inside their `<Suspense>` boundary.

### A failure message nobody could read

The content managers and the settings editor rendered their honest failure
message **inside the dialog and then closed it on the same tick**. The
message existed and was never seen — functionally identical to a fake
success. Fixed: a failed write keeps the dialog open so the explanation sits
next to the action. Covered by an explicit QA check.

### Sidebar pinned items scrolled out of reach

With `overflow-y-auto` on the whole rail, seventeen nav items plus five
group labels overflowed a 900 px viewport and took the pinned footer —
"Back to Customer App" and "Logout" — below the scroll fold. Moved the
overflow to the nav region so brand, search and footer stay put. Nav item
height also tightened 40 → 36 px and group spacing 16 → 12 px so more of the
list fits at common heights.

### Contrast failures

`--color-muted` (#706D83) on `--color-surface-2` (#F3F1FA) measures 4.47:1
— just under AA. It was used for the metric unit tags at 10 px and the
credit-flow step numerals at 13.5 px. Both now use `--color-body`
(5.06:1). Everything else already passed.

### The table scale was invisible when the set was empty

`ListSurface` only passed pagination when the query was `ready`, so an empty
table showed no "Showing X of Y". But "Showing 0–0 of 0" is the truthful
answer to "how much is in here", and hiding it leaves an operator guessing
whether the filter is at fault. Now shown whenever the table renders.

### QA harness defects (not product defects)

- `networkidle` never settles under dev-server HMR — switched to `load`.
- The table suite had no teardown, so the process hung for ten minutes with
  the browser still open.
- Two selectors were ambiguous: `input[type="search"]` matched the command
  palette's hidden input (the root layout wraps everything in `<main>`, so no
  descendant selector can separate them), and `ol > li` counted the
  breadcrumb. Both now target tagged elements.
- The production-inert check branched on the *test process's* `NODE_ENV`
  rather than the server's. Now branches on an explicit `MODE` env.

### Copy

"Operational figures last read: unknown" rendered an orphaned "unknown".
Now reads "Operational figures: not being read in this build".

## 5. Verification

All against the production build (`next start`), except where noted.

| Check | Result |
| --- | --- |
| `tsc --noEmit` | clean |
| `eslint` | clean — 0 errors, 0 warnings |
| `next build` | 85 routes, no prerender errors |
| `qa/admin.mjs` | **200/200** |
| `qa/admin-tables.mjs` (dev build) | **4/4** |
| `qa/contrast.mjs` (19 admin routes) | no failures |
| `qa/contrast.mjs` (52 routes total) | no failures |
| `qa/shoot.mjs` (19 routes × 7 widths) | 133 captures, no console errors, no failed requests |
| `qa/admin-states.mjs` | 11 interaction captures |
| `qa/dashboard.mjs` | 131/131 |
| `qa/seo.mjs` | no problems |
| `qa/tools.mjs` | 31/31 |
| `qa/auth.mjs` | 70/70 |
| `qa/interactions.mjs` | 41/41 |

### What `qa/admin.mjs` asserts

**Per route (×19):** 200 · console clean · all targets ≥ 24×24 · no skipped
heading level · every control labelled · exactly one `h1` · the
authorization notice present · **no credential-shaped string rendered**.

**Globally:** every business metric shows a dash and states its source
record set · the overview flags the real governance gaps · empty charts draw
no plotted marks · all 10 analytics series show an honest empty state · the
period selector visibly changes the window · **all nine testimonials present
with verbatim quotes** · **no invented personal-detail fields** · **all
seven brand names with exact spelling** · the brand manager refuses to
generate logos · **all four showcase clips with their real rights position**
· **the clips page offers no publish control** · filtering to nothing shows
the no-results state with a clear action · the table footer states the data
set's size · the credit adjustment is a visible three-step flow · the ledger
states there is no silent balance edit · both dialogs refuse a thin reason
and unlock on a real one · each dialog explains the consequence · the
settings dialog shows a before/after diff · a failed write reports honestly
that nothing happened · ⌘K opens the palette · the sidebar collapses and
persists · all five nav groups · no public administrator sign-up · the
drawer opens, locks scroll and closes on navigation · keyboard focus is
visible · robots.txt disallows `/admin/` · noindex meta present · no admin
route in the sitemap · **`?__state` is inert in a production build**.

### What `qa/admin-tables.mjs` asserts

Against `next dev`, where the preview override can open the empty branch:
the header row renders · clicking a sort header updates `aria-sort` ·
filtering to nothing shows the no-results state, not the empty state · the
clear action is offered · the footer states the size of the data set. The
override forces *which* branch renders, never what is in it.

### End-to-end content check

The showcase, testimonial and brand managers are asserted against the real
inventory — nine verbatim quotes, four clips with their true rights state,
seven names with exact spelling. These are checks that would fail if anyone
placeholder'd the data.

## 6. Deliberate omissions

| Not built | Why |
| --- | --- |
| Enforced authorization | Server-side work. The panel states this on every page rather than implying a tick grants anything |
| Webhook replay and asset deletion controls | Unsafe without authorization to restrict them. Documented on the generation detail page with the reasoning |
| Public administrator sign-up | Does not exist and must not. A person reaches the panel through a role granted on an owner |
| Notification centre | No notification source exists |
| Charts with data | Every series would be fabricated |
| Revenue forecast, market share, customer LTV, cost per clip | Cannot be shown honestly. The analytics page lists each with its reason |
| Drag-and-drop reordering | No keyboard equivalent. Up/down buttons instead |
| Secrets display, masked or otherwise | A masked secret is still a disclosure. Names only |

## 7. Known limitations carried forward

1. **No backend and no authorization.** Every operational read is
   `unavailable`; every write validates and then reports that nothing was
   sent and no audit entry was written. `ADMIN_BACKEND.ready = false`.
2. **`/admin/*` and `/dashboard/*` are unprotected.** `middleware.ts` does
   not exist because there is no session to check. Hard prerequisite.
3. **The credit rate is unconfirmed.** `CREDIT_POLICY.rateConfirmedBy` is
   still null, and the rate is displayed to customers.
4. **ClipSDK constraints were verified 2 December 2026** and need
   re-verifying before launch.
5. **The data-ready layouts have never rendered a real operational row.**
   `UsersList`, `GenerationsList`, `PaymentsList` and the detail panels are
   typed and compile, but only their loading, empty and unavailable branches
   have been exercised. Phase 6 should screenshot each the first time real
   data arrives.
6. **The content managers do not persist.** Reordering, featuring, publishing
   and gate-toggling update local state only — there is no write path back to
   `src/content/`. Every write reports that honestly.
7. **Three governance gaps are live**: 9 testimonials published without
   verification or consent, 4 showcase clips without rights clearance, and
   7 brand names unverified. All are surfaced on the overview; all need owner
   action, not code.
8. **Legal pages still need owner and legal review** (carried from Phase 1).

---

# Build Log — Phase 5b

Assets and authentication layout. Six sample clips, nine testimonial avatars,
a supplied logo with its favicon set, corrected header auth links, and a
two-panel sign-in / sign-up design.

## 1. Starting state

Phase 5 had just shipped the administration panel. Nothing in that work was
touched. This pass replaces one asset set, extends another, and redesigns one
layout.

Files changed outside `public/`: `src/content/clips.ts`,
`src/content/testimonials.ts`, `src/components/ui/Logo.tsx`,
`src/components/marketing/Testimonials.tsx`, `src/components/auth/AuthLayout.tsx`,
`src/components/auth/AuthCard.tsx`, `src/components/auth/AuthCardSkeleton.tsx`,
`src/components/layout/SiteHeader.tsx`, the admin testimonial model and manager,
and three app-icon files.

## 2. Sample clips: 4 → 10

Six MP4s from the owner's Drive. Each was downloaded, probed with `ffprobe`
and confirmed to be a real, playable **H.264 / AAC** file before committing.

| File | Original name | Duration | Dimensions |
| --- | --- | --- | --- |
| `zybble-sample-05.mp4` | `english subtitle (24).mp4` | 21.53 s | 576 × 1024 |
| `zybble-sample-06.mp4` | `english subtitle (5).mp4` | 17.24 s | 576 × 1024 |
| `zybble-sample-07.mp4` | `english subtitle (67).mp4` | 26.58 s | 576 × 1024 |
| `zybble-sample-08.mp4` | `english subtitle (60).mp4` | 30.00 s | 576 × 1024 |
| `zybble-sample-09.mp4` | `english subtitle (80).mp4` | 28.08 s | 576 × 1024 |
| `zybble-sample-10.mp4` | `english subtitle (38).mp4` | 29.08 s | 576 × 1024 |

Original filenames and byte sizes were read back from the Drive API rather
than guessed, and every size matched the delivered file.

**Posters.** Real frames, extracted at 42 % of each clip's duration and
reviewed as a contact sheet *before* committing — the Phase 1 lesson where a
frame carried a racial slur in its burned-in captions. All six candidate
frames carry benign caption text, recorded in `ASSET_REGISTER.md`. Each was
cropped to 480 × 854 so the gallery is uniform despite the sources being
576 × 1024.

**Metadata is measured, not assumed.** Durations are the container durations
floored to the second; dimensions are per clip rather than a single shared
constant, because the two batches genuinely differ. Titles and alt text
describe the format and nothing else — no speaker is named and no brand is
identified, since naming either would imply an endorsement nobody has
confirmed.

## 3. Logo and favicon

The owner supplied `cropped_circle_image (1).png`: a black "Z" on a white disc
with transparent corners. It replaces the SVG mark that was drawn in code in
Phase 1.

Composited over red, white and violet before committing to confirm how it
behaves — the disc is opaque and the corners transparent, so the same file
works on the white header, the violet admin rail and a browser tab. It is used
exactly as supplied; there is no recoloured variant and no redraw.

Derived with ImageMagick: `favicon.ico` (16/32/48), `icon.png` (48),
`apple-icon.png` (180, on a `#6745F5` field, since iOS wants an opaque
touch icon) and a 512 px badge. All four are served correctly — verified by
requesting each and checking content type and byte size.

One discrepancy recorded rather than papered over: the Drive API reports
184,060 bytes for the logo while the download endpoint delivered 528,773. The
delivered bytes are what is committed and what `ffprobe` validated. The two
figures disagree and `ASSET_REGISTER.md` says so.

## 4. Testimonial avatars — and the claim they must not make

Nine generated illustrations, one per quote.

**This is the one request in this build that runs against a constraint the
owner set in Phase 1** ("Do not generate … fake customer avatars"), and the
nine testimonials carry real names. Attaching a face to a real name is an
identity claim, and a photorealistic face would assert a likeness of someone
whose appearance we have never seen and have no permission to depict.

Three decisions keep it honest while delivering what was asked:

1. **They are illustrations, not portraits.** Generated as flat vector art in
   the brand palette — stylised on purpose, so no reader mistakes them for a
   photograph.
2. **They are rendered decoratively** (`alt=""`) on the public site and in the
   admin manager. Screen readers therefore never announce "photo of Sarah
   Mitchell". The name stays in text and remains the only identity claim on
   the card.
3. **The admin manager records the position** in its standing note and on every
   card, and requires that person's own photograph and consent before an avatar
   can ever be replaced.

QA asserts all three: nine avatars present, all with empty alt text, and the
disclaimer rendered. If the owner wants photorealistic portraits instead, that
is their call to make knowingly — but it would need each person's own photo or
their explicit agreement to be depicted.

## 5. Header auth links

The header's "Login" pointed at `/contact?intent=login` — a placeholder from
before the auth routes existed, which also left `/signup` unreachable from the
header entirely.

Now `Log in → /login` and `Sign up → /signup`, on desktop and in the mobile
sheet. Both labels are what people scan for.

**One consequence worth flagging:** the header's previous primary action,
"Start Creating" → `/pricing`, is gone. Two buttons cannot both be primary, and
the brief asked for both auth routes on the header. Pricing is still in the
primary navigation and in every CTA on the site; if the owner wants the pricing
button back alongside both auth actions, the header goes to three items and that
is a small change.

## 6. Two-panel authentication

`login` and `signup` (and the four secondary auth routes, for consistency) are
now split panels:

| Left | Right |
| --- | --- |
| Mark, illustration, positioning statement, the three workflow steps, footer links | The form |

The illustration is the product's own metaphor — one long frame cut diagonally
into a fan of vertical clips with caption bars — in the brand palette, with no
people and no text.

**Framing the artwork.** The generated illustration carries a flat `#ece3f8`
background, which showed as a hard rectangle against the panel gradient. It is
now cropped of its empty margins and framed in a `rounded-[28px]` card at that
exact colour, so it reads as a deliberate panel rather than a pasted box.

**Below `lg` the left panel is dropped** to a brand strip. An illustration
beside a form on a 390 px screen pushes the submit button under the keyboard —
an explicit Phase 3 failure. The keyboard test still passes at 420 px.

`AuthCard` lost its border and shadow: the right panel is already white and
already bounded, so a card inside it was a box in a box. Structure and spacing
are unchanged, so all six auth screens re-rendered without modification.

## 7. Issues found and fixed

### Nested `<main>` in three layouts

`app/layout.tsx` renders `<main id="main">`. `AuthLayout`, `AdminShell` and
`DashboardShell` each rendered another `<main>` inside it — invalid HTML that
splits the screen-reader landmark and leaves the skip link ambiguous about what
it targets. All three are now plain containers; one `<main>` remains.

### Hardcoded counts

The admin showcase and testimonial pages said "Four clips" and "Nine
testimonials" in prose. With ten clips the first was simply wrong. Both now
derive the number from the content module, as does the showcase manager's
comment.

### QA assertion that could not fail

The "no invented personal-detail fields" check searched rendered text and then
excused anything appearing near a disclaimer. Since the manager deliberately
*explains* that it will not add job titles or employers, that explanation was
the very text the check was looking for — and its own excuse made the check
vacuous. It now inspects the actual form controls.

The avatar check also targeted `figure img` on the admin page, where the markup
is different. Moved to the public site, which is where the identity claim
actually lives.

## 8. Verification

| Check | Result |
| --- | --- |
| `tsc --noEmit` | clean |
| `eslint` | clean |
| `next build` | 87 outputs, no prerender errors |
| `qa/admin.mjs` | **204/204** |
| `qa/auth.mjs` | **70/70** |
| `qa/dashboard.mjs` | **131/131** |
| `qa/interactions.mjs` | **41/41** |
| `qa/tools.mjs` | **31/31** |
| `qa/seo.mjs` | no problems |
| `qa/contrast.mjs` (all routes) | no failures |
| Auth screenshots (6 routes × 7 widths) | 42 captures, no console errors |
| Updated surfaces (5 routes × 4 widths) | 20 captures |

Verified directly in the rendered DOM: 10 carousel items and 10 table rows on
`/examples`; 9 testimonial cards with 9 avatars all `alt=""`; header linking to
both `/login` and `/signup`; `favicon.ico`, `icon.png` and `apple-icon.png` all
served with the right content type.

## 9. Carried forward

- The ten sample clips remain **unlicensed third-party footage** of
  identifiable people. This is unchanged and still blocks production.
- Testimonial avatars are illustrations. If photorealistic portraits are
  wanted, they need each person's photograph and permission.
- Seven brand names remain unverified and unpublished.
- `/dashboard/*` and `/admin/*` are still unprotected; `middleware.ts` still
  does not exist.
- The credit rate is still unconfirmed by the owner.

---

# Build Log — Phase 5c

Logo replacement and an authentication layout correction.

## 1. The logo was not the file that is there now

The first pass used the artwork at the same Drive file ID, and registered it
as a black "Z" on a white disc. Re-fetching for this request returned a
**different file**: 717 × 717 and 184 KB, with a different checksum from what
was committed. The earlier download had been 1024 × 1024 and 528 KB.

That also resolves the size discrepancy the previous entry recorded as
unexplained — the Drive API reported 184,060 bytes, which is exactly what the
file weighs now. The two figures disagreed because they were describing two
different files.

**Lesson recorded:** when an asset is re-supplied, re-fetch and compare
checksums rather than assuming the same file ID means the same bytes. The
committed file was wrong for this build.

## 2. It is a light-on-dark mark

The artwork is cream linework over near-black segments. Composited over white,
ink and violet and rendered at 28 px and 32 px before committing: crisp on ink
and violet, **fragments into disconnected wedges on white**, because the outer
ring is cream and vanishes.

Sites hit this with any light-on-dark logo, and the fix is a dark field rather
than an edit. The artwork is now composited onto a `#171525` disc of **its own
diameter** — so the cream ring becomes the outermost visible edge and the mark
reads complete on white, on violet and on the light surface colour. Nothing of
the design is covered.

| File | Role |
| --- | --- |
| `images/zybble-logo-artwork.png` | the supplied file, unmodified |
| `images/zybble-logo.png` | the artwork over the disc — what the UI and favicons use |

Favicons regenerate from the composite: `favicon.ico` (16/32/48), `icon.png`
(48), `apple-icon.png` (180) and a 512 px badge. A transparent-backed disc
favicons well on both light and dark tabs — the dark disc supplies contrast on
light, the cream linework supplies it on dark.

## 3. The left panel must not scroll

The two-panel authentication layout let the whole page scroll, so on a tall
form the brand panel drifted up the page while the user typed. Corrected to a
one-viewport clipped grid:

- the left panel is fixed and reports **zero overflow at every tested size**
- the form column is the only scrolling region
- the document itself never scrolls

Tested at 1280×600, 1280×700, 1024×650, 1440×768, 1920×800 and 1280×800.

To make "never scrolls" true rather than aspirational, the illustration is the
column's flexible element — capped at `max-h-[46vh]` and free to shrink — while
the heading, supporting copy and footer are `shrink-0`. On a 600 px viewport
the artwork simply gets shorter; nothing is clipped and nothing needs a
scrollbar. Below `lg` the layout is unchanged: one column, normal page scroll,
and the submit button stays clear of the keyboard.

## 4. Verification

| Check | Result |
| --- | --- |
| `tsc --noEmit` | clean |
| `eslint` | clean |
| `next build` | 87 outputs, no prerender errors |
| `qa/auth.mjs` | 70/70 |
| `qa/admin.mjs` | 204/204 |
| `qa/dashboard.mjs` | 131/131 |
| `qa/interactions.mjs` | 41/41 |
| `qa/tools.mjs` | 31/31 |
| `qa/seo.mjs` | no problems |
| `qa/contrast.mjs` (all routes) | no failures |
| Auth screenshots (6 routes × 7 widths) | 42 captures |

Scroll isolation asserted directly in the rendered DOM across six viewport
sizes; favicon endpoints checked for status and content type; the header logo
confirmed to resolve to the new composite.

---

# Build Log — Phase 5d

Third logo iteration, and the authentication scroll contract made real.

## 1. The mark changed again

Same instruction, new file. `15GX9Shhz8nX8mVT_XtIdLXo6LEB0Fr5L` is a
different asset from the previous one: 2000 × 2000, 185 KB, an abstract black
letterform on a cream disc.

Two things were learned from the last iteration and applied:

- **Re-fetch and compare checksums.** The same instruction phrasing did not
  mean the same file last time either, and assuming otherwise would have
  shipped a stale mark.
- **Test legibility on every surface before committing.** The previous mark
  fragmented on white and needed a dark disc compositing behind it. This one
  is black-on-cream, so it is self-sufficient on white, on the dark admin rail
  and on a browser tab of either tone. Composited over white, `#171525` and
  `#6745F5` and rendered at 28 px — crisp everywhere. So it ships **as
  supplied**, with no composite.

Removed the badge and artwork-copy derivatives the previous iteration left
behind. `public/` now holds one mark file, which is what the site serves.

## 2. The left panel did not actually stop the page scrolling

The two-panel layout from Phase 5b used a clipped grid with the form column as
an `overflow-y: auto` child. Every box measured correctly — grid 520, aside
520 with zero overflow, form column 520 with 909 px of internal scroll — and
**the document still scrolled 59 px** on the signup form.

Traced by hiding elements one at a time: hiding the form column dropped
`documentElement.scrollHeight` from 579 to 520, so the form column was the
source despite being a correctly-established scroll container. The
overflowing flex child was contributing to the document's scrollable overflow
area.

Fixed by making the desktop frame `position: fixed; inset: 0` from `md`. A
fixed element contributes no scrollable overflow at all, so the document
cannot scroll by construction rather than by hope.

### The panel disappeared between 768 and 1024

A second gap: the left panel was `hidden lg:flex`, so at 900 px there was no
left panel and the page scrolled — the behaviour the requirement rules out.
The two-panel contract now starts at `md` (768 px):

- `md`–`lg`: brand panel with the mark, heading and workflow steps, no
  illustration (no room for artwork beside a form at 768 px)
- `≥ lg`: the same panel plus the illustration
- `< md`: one column, normal page scroll, submit button clear of the keyboard

Verified at 54 route × size combinations across all six auth routes:
768×600, 820×700, 900×800, 1024×520, 1024×700, 1280×520, 1280×800, 1440×900
and 1920×1080. In every one the aside is visible at the top, exactly viewport
height, with zero overflow; the form column is the only `overflow-y: auto`
region; and `window.scrollTo(0, 9999)` leaves `scrollY` at 0.

## 3. Verification

| Check | Result |
| --- | --- |
| `tsc --noEmit` | clean |
| `eslint` | clean |
| `next build` | 87 outputs, no prerender errors |
| Scroll contract (6 routes × 9 sizes) | **54/54** |
| `qa/auth.mjs` | 70/70 |
| `qa/admin.mjs` | 204/204 |
| `qa/dashboard.mjs` | 131/131 |
| `qa/interactions.mjs` | 41/41 |
| `qa/tools.mjs` | 31/31 |
| `qa/seo.mjs` | no problems |
| `qa/contrast.mjs` (all routes) | no failures |
| Auth screenshots (6 routes × 7 widths) | 42 captures |

---

# Build Log — Phase 6

Backend, database, APIs, payments, AI engine and production integration. The
five frontend phases become one working product.

## 1. Research first

Ten provider surfaces read before any code was written, all official
documentation, all on 3 December 2026. Recorded in
`docs/RESEARCH_SOURCES.md` with URL, date and what was verified.

Three findings changed the design:

**ClipSDK bills `max(source cost, clip cost)`, not source length alone.** $0.03
per source minute with every clip included, or $0.03 per clip minute — **$0.08**
for a source above 1920×1080, above 60 fps, or above the bitrate envelope. The
provider returns `pricing.basis` and `pricing.reason` and **no dollar amount**,
so the cost is derived. Charging `ceil(source_minutes)` for every job would
have undercharged every high-cost source.

**Supabase's `anon`/`service_role` keys are deprecated for early 2027**, and
the replacement keys are **not JWTs** — they go on `apikey` only, and sending
one on `Authorization: Bearer` as well is rejected as `Invalid JWT`. The
service client needs a fetch wrapper to work at all.

**Next.js 16 renamed `middleware.ts` to `proxy.ts`**, and `cacheComponents`
forbids the `dynamic` segment config — API routes use `await connection()`
instead. Both cost a build cycle to discover.

## 2. What was built

| Layer | Files |
| --- | --- |
| Database | 14 migrations, 18 tables, 7 SQL functions, RLS on every one |
| Clients | `lib/supabase/{client,server,admin}` + generated `database.types.ts` |
| Authorization | `lib/authz` — `requireUser`, `requireAdmin`, `requireOwned`, rate limiting |
| Money | `lib/credits/ledger`, `lib/clipsdk/billing`, `lib/payments/{catalog,dodo}` |
| Processing | `lib/clipsdk/{client,webhook}`, `lib/generation/orchestrator` |
| Storage | `lib/storage/{r2,probe}` |
| Queue | `lib/queue/tasks` |
| Mail | `lib/mail/{resend,templates}` |
| API | 25 route handlers |
| Frontend | `lib/{dashboard,admin}/data.ts` + `actions.ts` connected |
| Tests | 4 Vitest files, 76 assertions |
| Docs | 7 new documents |

## 3. Issues found and fixed

### A missing database type was poisoning every query

`@supabase/supabase-js` without a `Database` type parameter infers `never`
for table rows, so every query failed to compile. `database.types.ts` now
carries all 18 tables and the RPC signatures — the same file
`supabase gen types` emits, written against the migrations and meant to be
regenerated from the live schema.

### Client components were dragging `next/headers` into the browser

`ProfileForm` imported `dashboardActions` from `lib/dashboard/data.ts`, which
imports the server Supabase client, which imports `next/headers`. Turbopack
refused to build: *"You're importing a module that depends on `next/headers`… you
are using it in the Pages Router."*

Fixed by splitting out `capabilities.ts` (constants) and `actions.ts` (writes
that call API routes over `fetch`), both with no server dependencies. The
separation is enforced by the module graph rather than by discipline — a
client component that imported the server module still fails the build.

### A webhook secret that would never have verified

ClipSDK signs with the **whole** secret including its `whsec_` prefix — unlike
Dodo's Standard Webhooks scheme, which base64-decodes *after* stripping it.
Stripping the prefix here would have rejected every delivery. The two
protocols are implemented separately, and a test asserts the prefix survives.

### Two billing bugs, one found by a test

The codec check tested for `h264`, which is the common name and not what an
MP4 writes — H.264 is `avc1`. Every real H.264 file was therefore treated as
"something else" and took the tighter 20 Mb/s bitrate threshold, over-
reserving credits on ordinary uploads. `tests/billing.test.ts` caught it.

Separately, `packForProduct` called `serverEnv()`, so a missing R2 bucket name
made payment reconciliation fail. It now reads only the product ids.

### `admin_notes` was referenced but never created

The notes panel wrote to a table no migration made. Added in `0014`, with the
same append-only triggers as the audit log.

### The audit harness was wrong three times

- It counted the off-canvas drawer as overflow. Tailwind v4 writes translations
  to the `translate` property rather than `transform`, so the skip rule read
  the wrong thing and never fired.
- It measured overflow *after* applying its own screenshot stylesheet, which
  repositions the header and drawer — so the skip rule could not fire even once
  fixed.
- A missing environment variable surfaced as `500 internal_error`, sending an
  operator to look for a bug. It is now `503 not_configured`, and the frontend
  does not send the request at all when nothing is configured.

### Two React purity violations

A `setState` synchronously inside an effect in the customer lookup, and an
`async` hook called without `await` (which meant the search never showed
results at all). The hook now returns derived state and the effect only
records the result.

## 4. Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean — 0 errors, 0 warnings |
| `npm run build` | **102 outputs**, no prerender errors |
| `npm test` | **76/76** across 4 files |
| Screenshot audit | **168/168 clean** at 390 / 768 / 1024 / 1440 |

## 5. What cannot be verified in this build

Nine things need a credential or a live database and are **implemented and
waiting**, not skipped: migrations applied, RLS exercised, a real generation,
credit settlement against real usage, a real purchase, webhook delivery,
contact email delivery, database-level concurrency, and the `proxy.ts` gate.
Ten more are partly built. All twenty are listed with their required action in
`FINAL_REPORT.md` §15 rather than reported as passing.

The content and legal blockers from earlier phases are unchanged and are not
resolved by deployment: the ten sample clips are unlicensed footage of
identifiable people, the testimonial avatars are illustrations rather than
photographs, the testimonials are unverified, and the brand names are
unlicensed.

---

# Build Log — Phase 7

Follow-up jobs and link import, on top of Phase 6's generation pipeline.

## 1. Starting state

Phase 6 left a pipeline that starts a job from an uploaded file, reserves
credits, copies the clips and settles the charge. Three decisions were taken
before this work and shape it:

- **Clip limits stay at 1–20 clips of 10–90 s.** No banner, no lock. The
  provider's wider range is a paid-account range (master spec §5, item 17).
- **"Make more clips" on a finished job: yes.** A new job on the same video,
  no re-upload, different moments, for jobs under seven days old.
- **Link import: switched on.** Credits are held for the three-hour maximum
  and the difference is released at settlement. Marketing it is still an
  open owner decision (master spec §5, item 11).

## 2. What was built

### A follow-up job

`from_job` is the provider's own way of asking for more clips from the video
of an earlier job, skipping the moments it already clipped. The video is not
sent again.

- `lib/clipsdk/follow-up.ts` is the one place the rule lives: the job
  finished, has a provider job id, was created by the provider within seven
  days **minus an hour**, and has a length on record. The page that offers
  the action and the endpoint that starts it both call it, so they cannot
  disagree. The hour is unused on purpose: a job started a minute before the
  limit could reach the provider after it.
- `POST /api/generations/{id}/more` takes only the three numbers that
  describe the new clips. Every other setting is the earlier job's,
  including the part of the video it used, and the merged result goes
  through the same schema as the upload form. The provider job id is read
  from the earlier generation and never from the request.
- The hold is priced from what the provider reported for the earlier job —
  its length, and whether it billed at the higher clip-minute rate — because
  the file is not measured again.
- A follow-up the provider refuses (400, or `JOB_NOT_SUCCEEDED`) ends as
  `FOLLOW_UP_REFUSED`: nothing ran, the hold is released, no reconciliation
  flag, and the customer is told to start a new job from their own file.

### Link import

- `POST /api/uploads/import` records a link after checking it against the
  provider's own list: fifteen platforms and direct MP4/MOV/WebM/MKV links,
  HTTPS only, no credentials in the URL. Nothing is fetched here and nothing
  is charged.
- A linked source has no size, content type or storage key. Migration `0017`
  makes those columns nullable and adds the checks that keep the two kinds of
  source apart.
- Because nothing can be measured before the provider fetches the video, the
  hold is the most a job can cost: up to three hours of source at the higher
  rate, or the part `firstSeconds` asks for. Settlement charges what was
  processed and releases the rest.
- The job sends the link itself as `video_url`, unchanged, so a retry replays
  the same request under the same idempotency key.

## 3. Issues found and fixed

- **The 5 GB limit was an integer that does not exist.** 0003 wrote it as
  `5 * 1024 * 1024 * 1024`. PostgreSQL multiplies integer literals as 32-bit
  values, the product does not fit in one, and a CHECK constraint that uses
  it is *created* — `CREATE TABLE` does not evaluate it — and then fails
  every insert with `22003 integer out of range`. So on a database migrated
  with 0003 as written, no row could ever be inserted into `source_videos`.
  It was not caught locally because the QA mocks do not run SQL. It surfaced
  when 0017 added the same expression in an
  `ALTER TABLE … ADD CONSTRAINT`, which does evaluate it, and the real
  project answered `ERROR: 22003: integer out of range`. The fix is one
  cast, in both files, and 0017 is now safe to run over a half-applied
  attempt.
- **`LINKED_SOURCE_MAX_SECONDS` read a `const` declared further down the
  module**, which is a ReferenceError at module load rather than a type
  error. The provider's limits moved to the top of `billing.ts`.
- **Making `size_bytes` nullable broke two readers** that assumed a number.
  Any new reader of the source columns has to handle null.
- **A dev server that had been running since before the change served an old
  copy of `clipsdk.ts`** without `linkedSourceLabel`, so the import route
  returned 500 for a link the form had accepted. Restarting the dev server
  fixed it. A production build compiles from source and cannot hit this, but
  it cost a QA run and is worth knowing when a dev server has outlived a
  refactor.
- **One 409 from `/more` on a job the page had just offered**, in the first
  QA run of the follow-up flow. It did not reproduce in the six later runs,
  and the cause is not known: it coincided with the route's first compile in
  that dev server, and the response body was not captured. The script now
  records the body of every `/more` response, so a recurrence will say why.
- **The QA script's own mistake, twice.** A worker call claimed the previous
  step's submit task, and a `waitForURL` matched the page it was already on.
  Both made a working feature look broken; the script now drains first and
  waits for the URL to change.

## 4. Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx eslint src tests` | clean |
| `npm test` | **220/220** across 9 files |
| `npm run build` | exit 0; both new routes in the output |
| QA `01-baseline` … `05-clips` | 15/15, 8/8, 6/6, ok, 10/10, 8/8 |
| QA `06-link-import` | 5/5 |
| QA `07-more-clips` | 5/5, in two consecutive runs |

Numbers worth keeping:

- A whole linked video holds **185** credits. Choosing the first ten minutes
  holds **16**; a job that processed ten minutes was charged **10**, and the
  other 6 went back.
- A follow-up of a 65-second job, two clips, held **3** and was charged
  **2**.
- A follow-up the provider refused released the whole hold and left the
  earlier job untouched.

The mocks enforce the provider's own rules for both features — a `from_job`
that is unknown, older than seven days or not succeeded is refused, and
`video_url` and `from_job` are never sent together — which is what the
OpenAPI document says, not what the provider has been observed to do.

## 5. What cannot be verified in this build

- Migration `0017` failed on the real project for the reason above and has
  been corrected. The corrected file has been run against a real PostgreSQL
  engine (PGlite) from 0001 upwards, over a database that already has the
  broken 0003 constraint, and over a half-applied 0017 — but not yet on the
  project itself.
- No job has been sent to the real ClipSDK with `from_job` or with a link.
- Whether to market link import is still an owner decision.

---

# Build Log — Phase 8

The caption preset thumbnails, the aspect-ratio selector and the sample clip
preview on `/dashboard/projects/new`, against three screenshots of the
provider's own interface — and the credit balance a signed-in customer could
not read.

## 1. Starting state

The eight preset tiles were 9:16 frames of a picture taken from third-party
footage. The aspect-ratio selector drew a grey rectangle on a dark plate. The
"Sample clip" panel was a dark card whose height changed with the ratio
chosen. `/dashboard` showed "Not connected" on its credit and generation
cards, and `/dashboard/credits` showed "Balance could not be read", for a
signed-in customer whose balance existed.

## 2. What was built

- **A new sample frame.** `public/images/sample-clip.jpg` is now a 1600 × 900
  AI-generated picture — two people at a table, a plain wall between them,
  exactly 16:9 so the widest clip cuts nothing. The speaker positions were
  re-measured on it, and `tests/sample-frame.test.ts` reads the file's own
  header and fails if the constants beside it disagree.
- **Caption tiles.** 4:5, on the same frame, labelled under the tile, the
  chosen one ringed in ink with a white tick. Minimal is drawn in the middle
  of the frame, and `lib/clipsdk/request.ts` sends Minimal as a full style
  with `position: "middle"` even when nothing was touched — the provider's
  default for a preset is not documented, and a clip that did not look like
  the tile it was chosen from would be worse than a larger request.
- **Aspect-ratio selector.** Four cards showing the whole picture with the
  cut outlined on it: a rectangle for 9:16, a single line for 4:5 and 1:1,
  nothing for 16:9. The outline is drawn outside the cut and clipped by the
  picture, which is what makes the three cases fall out of one rule.
- **Sample clip panel.** A square stage that keeps one height while the ratio
  changes, the frame fitted inside it (9:16 is 56.25% of the width, 16:9
  56.25% of the height), a length pill, a progress line on the caption's own
  seven-second loop, the cost list and one action.
- **Migration `0020`.** `0002` turned row-level security on for
  `credit_accounts` and described the policy a customer reads their balance
  through, but never created it; it was the only table left with none. `0020`
  grants `select` to `authenticated` and creates that policy, SELECT only.
  `data.ts` now logs a warning when no balance is visible, so the next time
  this happens it says so in the server log instead of only on the page.

## 3. Issues found and fixed

- **The chosen aspect card was not tinted.** `bg-white` and `bg-violet-tint`
  are both plain background utilities, so the stylesheet's order decided
  which won — and `bg-white` is listed later. The chosen card's background
  now replaces the white instead of sitting beside it.
- **The cut was outlined from the inside**, which drew a line along every
  edge the cut shared with the picture. The reference shows one line for 4:5
  and 1:1 and none for 16:9; drawing the outline outside the cut reproduces
  all three without a special case.
- **The rate read `1/min`.** It is `1 credit/min`.
- **The first QA pass measured the wrong element** in two places (the radio's
  label is its next sibling, and the first `border-t` in the panel is the
  divider in the cost list). Both were the script's mistakes, not the page's.

## 4. Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **449/449** across 14 files |
| `npm run build` | exit 0 |
| Browser QA, 1440 × 1000 and 390 × 844 | **40/40** |

The browser run measures what the screenshots only suggest: every tile's
ratio and caption centre, the crop each aspect card outlines, the fitted
frame's share of the square stage for all four ratios, the arrow keys moving
one radio group, and — with the upload stood in for at the network boundary —
the ready panel's "Make clips", its 33-credit hold for a 30-minute source,
and the `position: "middle"` a Minimal job is started with.

## 5. What cannot be verified in this build

- **The real page was not opened.** `/dashboard/projects/new` is behind the
  sign-in gate and the sandbox has no database to sign in against. The same
  component was rendered at the same width through a temporary route, which
  was deleted before this was committed.
- **No bytes were uploaded.** The presign, the PUT and the confirm call were
  answered by the test harness; everything the panel does with the answers is
  the real code.
- **Migration `0020` has not been run on the production database**, which
  this sandbox cannot reach. Until it is, "Not connected" and "Balance could
  not be read" stay exactly as they are. `DEPLOYMENT.md` §1.7 has the
  statement that shows whether it has been applied.
- **Caption lines do not wrap.** The renderer scales type down until the
  longest page fits on one line, so captions in the tiles are smaller than
  the reference's, which wraps. That is the existing renderer, shared by the
  tiles and the sample clip; changing it was not part of this work.
