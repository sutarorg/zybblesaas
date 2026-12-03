# SEO Content Plan

What was published in Phase 2, the editorial standard it was held to, and what
comes next.

---

## Published in Phase 2

### Solution pages — 7

| URL | H1 | Words (approx.) | Distinct sections |
| --- | --- | --- | --- |
| `/ai-video-repurposing` | Repurposing software that cuts the recording, not the corners. | 900 + components | Prose split, workflow steps, clip carousel, manual-vs-automated table, full pricing, FAQ |
| `/ai-clip-generator` | An AI clip generator that explains what it is doing. | 1,100 + components | 4-stage pipeline, settings panel, selection signals, failure modes, carousel, FAQ |
| `/long-video-to-shorts` | Turn one long video into several vertical shorts. | 850 + tables | Conversion table, platform specs with notes, ratio table, carousel, FAQ |
| `/podcast-clip-maker` | A podcast clip maker built for conversation, not montage. | 1,000 + components | Prose split, episode workflow, good/bad source material, carousel, FAQ |
| `/webinar-to-clips` | Get more out of a webinar than one gated replay. | 1,000 + tables | Use-case grid, 30-day plan, clips-well/badly, callout, FAQ |
| `/for-content-creators` | For the recordings you never get around to clipping. | 950 + tables | Weekly rhythm, four objections, real pricing table, carousel, FAQ |
| `/for-agencies` | Clip production across a roster, without a seat licence. | 950 + tables | Prose split, billing comparison, explicit limitations, FAQ |

### Comparison pages — 4

| URL | H1 | Contains |
| --- | --- | --- |
| `/compare` | AI clipping tools, compared on what they publish. | Honest framing, "Zybble is early" warning, four product summaries, 14-row matrix, three-question chooser, verification note |
| `/compare/opusclip-alternative` | OpusClip alternative: an honest comparison | Why people search it, their published plans, Zybble prices, head-to-head, strengths, limitations, per-competitor verdict, switching notes |
| `/compare/klap-alternative` | Klap alternative: an honest comparison | Same structure, entirely different analysis |
| `/compare/vizard-alternative` | Vizard alternative: an honest comparison | Same structure, entirely different analysis |

Every number on these pages was verified on **1 December 2026** from the
vendor's own pricing page. Review cadence: **6 months**.

### Articles — 10

| URL | Category | Reading time | Takeaways | References |
| --- | --- | --- | --- | --- |
| `/blog/how-to-turn-long-videos-into-short-clips` | Guide | 9 min | 4 | 1 |
| `/blog/how-ai-video-clipping-works` | Explainer | 9 min | 4 | — |
| `/blog/how-to-make-podcast-clips` | Guide | 8 min | 4 | — |
| `/blog/multiple-clips-from-one-podcast` | Guide | 7 min | 4 | — |
| `/blog/convert-interviews-into-short-videos` | Guide | 7 min | 4 | — |
| `/blog/how-to-repurpose-youtube-videos` | Guide | 8 min | 4 | 1 |
| `/blog/how-to-repurpose-webinars` | Guide | 8 min | 4 | — |
| `/blog/how-to-add-captions-to-short-videos` | Guide | 7 min | 4 | — |
| `/blog/best-ai-video-repurposing-tools` | Comparison | 9 min | 4 | 3 |
| `/blog/ai-video-repurposing-cost-guide` | Pricing | 8 min | 4 | 3 |

### Free tools — 3

| URL | What it computes |
| --- | --- |
| `/tools/video-aspect-ratio-calculator` | GCD-simplified ratio, decimal ratio, crop or fit dimensions for any target, percentage of frame area kept or padded |
| `/tools/clip-duration-calculator` | Clock / seconds / minutes / frames at chosen fps / ISO 8601 duration, plus pass-fail against each platform's published limit, plus an adjustable word estimate |
| `/tools/video-repurposing-calculator` | Clips per month, week and year; source hours; manual editing hours and working days |

All three are tested with real arithmetic assertions in `qa/tools.mjs`
(31 assertions, all passing). None produces a decorative result.

---

## Editorial standard

Every piece was written against these rules. They are not aspirational; the
drafts were edited to meet them.

1. **Originality.** Analysis, not a synthesis of the top ten results. The
   pipeline explainer, the cost-per-usable-clip method and the clip-type
   taxonomy are original framings.
2. **Specificity.** Concrete instructions a reader can act on today. "Read the
   caption text on its own, without the video" beats "proofread your
   captions".
3. **Limits stated.** Every article says what the approach does not do or when
   not to use it. Several say plainly that a reader should not buy anything.
4. **No invented data.** No statistics, case studies, quotes, author personas
   or performance claims. Where a number would help, the article explains how
   the reader can produce their own.
5. **Sourced third-party claims.** Competitor pricing, YouTube's Terms and
   platform limits all carry references.
6. **Organisation authorship.** No personal bylines. Each article says so on
   the page.

### What was deliberately left out

- A "how long should a clip be?" article — it would be one table, already on
  `/long-video-to-shorts` and in the duration calculator.
- Per-platform clipping articles (Shorts / Reels / TikTok) — three versions of
  one table is the thin-content failure mode.
- Any article whose honest answer is "it depends" with nothing after it.

---

## Internal linking model

```
Articles ──► Solution pages ──► /pricing
    ▲              │
    └──────────────┘
Tools ──► Solution pages and articles
Comparison ──► /pricing and the cost guide
```

Rules enforced by the audit in `qa/seo.mjs`:

- Every page carries at least 8 unique internal links (actual minimum found:
  well above that on every route).
- No link text is "click here", "read more" or "here".
- Every link has an accessible name.
- Every page below the home page carries a visible breadcrumb **and** matching
  `BreadcrumbList` markup.

---

## Maintenance schedule

| Cadence | Task | Owner |
| --- | --- | --- |
| 6 months | Re-verify all competitor pricing against live vendor pages; update `COMPETITOR_VERIFIED_ON` | Owner |
| 6 months | Re-verify platform specs; update `PLATFORM_SPECS_VERIFIED_ON` | Owner |
| Each phase | Tighten hedged capability language as `CAPABILITIES` flags flip to implemented | Build |
| Each phase | Re-check the comparison table's Available/Planned labels | Build |
| 12 months | Full content audit for decay, cannibalisation and gaps | Owner |

The two verification dates are rendered on the pages themselves, so a stale
table is visible to readers as well as to us.

---

## Next, in priority order

1. **Tighten capability language.** The largest single credibility improvement
   available. Once the processing backend ships, every "supported …" hedge and
   every "Planned" label becomes a plain statement.
2. **Real customer evidence.** Verified testimonials and, eventually, real
   reviews — which is also what would make `SoftwareApplication` rich-result
   eligible without fabricating anything.
3. **A fourth and fifth comparison page**, once it is clear which competitors
   Zybble actually loses to.
4. **`/youtube-to-shorts`**, if and only if a permitted ingestion route is
   built and verified.
5. **Case studies**, once there are real customers who agree to be named. Not
   before.
