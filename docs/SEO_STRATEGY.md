# Zybble SEO Strategy

Phase 2 of the six-phase build. Written against Google's current documentation
as of 1 December 2026.

---

## 1. The position we are competing from

Zybble is a new entrant in a category with several well-established products
and a dense layer of affiliate review sites that already rank for most
commercial queries. That shapes everything below.

**What we are not doing.** No claims about rankings, no volume estimates
presented as verified data, no mass-produced keyword pages. The category is
full of thin "best X alternatives" pages written by affiliates, and competing
on volume against them is both futile and against Google's spam policies.

**What we are doing.** Building a small number of pages that are genuinely the
most useful result for a specific question, and being conspicuously honest
where everyone else is not — chiefly on pricing, on where competitors win, and
on what Zybble does not yet do.

That honesty is not only an ethical position. Google's October 2026 helpful
content guidance names four attributes its quality raters assess — effort,
originality, talent or skill, and accuracy — and explicitly names fabricated
author profiles as a low-quality signal. A comparison page that admits the
competitor is better for most buyers is a page that scores on originality and
accuracy in a way a generic one cannot.

---

## 2. Intent model

Four intents, four page types, four jobs. A page that tries to serve two
intents serves neither and cannibalises itself.

| Intent | Example query | Page type | Job |
| --- | --- | --- | --- |
| Commercial investigation | "ai video repurposing software" | Solution page | Explain the category and the product; move to pricing |
| Commercial — competitor | "opusclip alternative" | Comparison page | Honest head-to-head; move to pricing |
| Informational — how | "how to make podcast clips" | Guide article | Answer completely; link to the relevant solution page |
| Informational — tool | "video aspect ratio calculator" | Free tool | Do the job in the browser; introduce the product |

The commercial layer is where pipeline lives, and it is deliberately built
first. The informational layer supports it and earns links; the tools layer is
the cheapest way to be genuinely useful to someone who has never heard of us.

---

## 3. Site architecture

```
/                                   home — category + product
├─ /ai-video-repurposing            pillar: the category, the full workflow
│  ├─ /ai-clip-generator            mechanism: how selection works
│  ├─ /long-video-to-shorts         format: the conversion, platform specs
│  ├─ /podcast-clip-maker           audience: podcasters and interviews
│  ├─ /webinar-to-clips             audience: B2B marketing teams
│  ├─ /for-content-creators         persona: individual creators
│  └─ /for-agencies                 persona: agencies and content teams
├─ /compare                         category comparison hub
│  ├─ /compare/opusclip-alternative
│  ├─ /compare/klap-alternative
│  ├─ /compare/vizard-alternative
│  ├─ /compare/2short-ai-alternative
│  ├─ /compare/descript-alternative
│  ├─ /compare/riverside-alternative
│  ├─ /compare/submagic-alternative
│  └─ /compare/veed-alternative
├─ /tools                           free tool hub
│  ├─ /tools/video-aspect-ratio-calculator
│  ├─ /tools/clip-duration-calculator
│  └─ /tools/video-repurposing-calculator
└─ /blog                            15 articles across 4 categories
```

Every leaf links up to its hub, sideways to its genuine neighbours, and down
to pricing. The eight comparison pages link to each other as well as to the
hub. No page is a dead end; no page carries a link dump.

---

## 4. Avoiding cannibalisation

Each page owns exactly one primary topic. The two pairs most at risk were
designed apart deliberately:

| Risk | Resolution |
| --- | --- |
| `/ai-video-repurposing` vs `/ai-clip-generator` | The first is the **category and workflow** (what repurposing is, the three steps, pricing). The second is the **mechanism** (transcription, scoring, cut placement) and carries the generation settings. Different H1s, different sections, no shared body copy. |
| `/long-video-to-shorts` vs `/ai-clip-generator` | The first is about **format** — ratios, crops, platform specs. The second is about **selection** — which moments and why. |
| `/blog/best-ai-video-repurposing-tools` vs `/compare` | The article is a **category explainer** with a disclosure and a how-to-choose method. `/compare` is the **data table** with verification dates. Each links to the other. |
| `/podcast-clip-maker` vs `/blog/how-to-make-podcast-clips` | Product page versus tool-agnostic method. The product page sells; the article teaches and links to it. |

No FAQ question appears on two pages. Every page's FAQ is written for the
question a visitor on *that* page is actually asking.

---

## 5. Why the pages are not built from one template

Seven solution pages stamped from a single layout with the nouns swapped is
precisely the pattern Google's spam policy describes as scaled content abuse —
"many pages generated for the primary purpose of manipulating search rankings
and not helping users … no matter how it's created".

So the shared layer is a **kit of blocks**, not a page template. Each page
composes them differently:

| Page | Composition |
| --- | --- |
| `/ai-video-repurposing` | Prose split → workflow steps → clip carousel → manual-vs-automated table → full pricing → FAQ |
| `/ai-clip-generator` | Numbered pipeline → settings panel with real UI → selection signals grid → failure modes → carousel → FAQ |
| `/long-video-to-shorts` | Conversion table → platform spec table with notes → ratio table → carousel → FAQ |
| `/podcast-clip-maker` | Prose split → episode workflow → two-column good/bad source material → carousel → FAQ |
| `/webinar-to-clips` | Use-case grid → 30-day plan table → clips-well/clips-badly columns → callout → FAQ |
| `/for-content-creators` | Weekly rhythm steps → objections grid → real pricing table → carousel → FAQ |
| `/for-agencies` | Prose split → billing comparison table → explicit limitations list → FAQ |

---

## 6. Comparison page policy

Binding rules, derived from both the research and Google's structured data
policies:

1. **Verify before writing.** Every price, allowance and billing unit comes
   from the vendor's own published page. Each record's `verifiedOn` records
   the date and every page displays it; `COMPETITORS_VERIFIED_ON` is the
   shared date of the three original vendors. The pages added on 8 December
   2026 also list the pages each figure was read from.
2. **Never invent a weakness.** Every limitation listed is a published fact or
   a direct structural consequence of the published pricing model. The pages
   say so explicitly.
3. **Say where they win.** Each competitor gets a "what it does well" section
   written to be genuinely persuasive, and a "stay with them when" list.
4. **Say where we lose.** The hub has a "What Zybble does not have" section
   and every page lists the cases where the competitor is the better choice.
   Nothing that is still being built is presented as parity.
5. **Do not compare incomparable numbers.** A monthly subscription price and a
   one-time pack price are different units. The pages state that rather than
   putting them in the same column and implying a winner.
6. **Re-verify every six months.** `COMPETITOR_REVIEW_CADENCE_MONTHS` is the
   schedule. A stale comparison table is worse than no page.

---

## 7. Content standards for articles

- Original analysis, not a synthesis of the top ten results.
- No invented statistics, case studies, testimonials or quotes.
- Third-party factual claims carry a reference to a primary source.
- Author is the organisation. **No fabricated personal bylines** — Google's
  current guidance names those as a low-quality signal, and inventing a
  persona to satisfy an E-E-A-T checkbox is the exact failure it describes.
- Every article says somewhere what the approach does *not* do, or when not to
  use it. An article with no limits section is usually marketing.

---

## 8. What we are deliberately not building

| Thing | Why not |
| --- | --- |
| `/youtube-to-shorts` | The app has no YouTube ingestion workflow, and YouTube's Terms prohibit downloading except by permitted means. Building the page would advertise a workflow that does not exist. Tracked in `DEFERRED_ROUTES`. |
| FAQPage structured data | Google retired the FAQ rich result on 7 May 2026 and removed Search Console reporting and Rich Results Test support shortly after. Our FAQs are real and visible; the markup would add weight for a feature that no longer exists. |
| AggregateRating / Review schema | Zybble has no collected reviews. This also puts the SoftwareApplication rich result out of reach, which is the correct outcome. |
| VideoObject on the clip carousel | Two blockers: sample clip rights are unverified, and Google only indexes video on a *watch page* whose main purpose is that single video. A carousel on a product page is not one. The builder exists and is gated. |
| Programmatic location or "X for Y" pages | Nothing truthful to say that differs page to page. |
| Fake author profiles, review counts, user counts | Prohibited by the project's own honesty rules and by Google's guidance. |

---

## 9. Measurement

Phase 2 defines the event contract in `src/lib/analytics.ts` and wires every
call site. No provider is loaded and nothing leaves the browser until the
backend phase.

| Event | Fired from |
| --- | --- |
| `organic_landing_view` | Every solution, comparison and tool page |
| `cta_click` | Primary CTAs |
| `signup_click` | Signup-intent CTAs |
| `pricing_view` | Pricing page and embedded pricing sections |
| `free_tool_used` | First meaningful interaction with each calculator |
| `article_engagement` | 25 / 50 / 75 / 100% scroll depth on articles |

No payload contains personally identifying data, and the tools report only
*that* an input changed — never the values.

### What to watch in Search Console once live

Impressions and average position for the comparison cluster first — it is the
fastest-moving and the highest-intent. Then the solution pages. Blog articles
are a twelve-month play and should not be judged before that. Coverage and
Core Web Vitals reports should be empty; anything appearing in them is a
regression, not a tuning opportunity.

---

## 10. Honest expectations

Rankings are not promised anywhere on this site or in this document, and
nobody should promise them. Google states plainly that meeting every
requirement and best practice does not guarantee crawling, indexing or
serving. What this phase delivers is a technically correct, genuinely useful
foundation with no policy violations in it — which is the only part of search
performance that is actually under our control.
