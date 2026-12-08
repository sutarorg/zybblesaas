# SEO Content Plan

What is published, the editorial standard it is held to, and what comes next.

---

## Published

The 39 public pages were rebuilt in December 2026 at the same URLs. Five blog
articles and five comparison pages were added on 8 December 2026. The tables
below describe what is on them now.

### Solution pages — 7

| URL | H1 | Distinct sections |
| --- | --- | --- |
| `/ai-video-repurposing` | One recording, several short videos. | The same job in six steps · six habits that make repurposing pay · what repurposes well and what does not · what an hour costs · FAQ |
| `/ai-clip-generator` | Tell it what a good clip is. It finds the rest. | Six kinds of moment · prompt builder · starting settings for four recordings · what the generator cannot do · three things to try · FAQ |
| `/long-video-to-shorts` | Two hours in. A week of Shorts out. | Frame and limit table · two-hour plan · what makes a good Short · which long videos make the best Shorts · FAQ |
| `/podcast-clip-maker` | Every episode already contains its own best clips. | Starting settings · six moments worth cutting · what helps before you upload · FAQ |
| `/webinar-to-clips` | A webinar, segment by segment. | Segment table · five decisions before the job runs · slides or speaker · where webinar clips do the most work · FAQ |
| `/for-content-creators` | You already made the content. Now it can do more than one job. | One recording, six posts · what a publishing rhythm costs · five habits · what Zybble does not do · FAQ |
| `/for-agencies` | The cutting is the bottleneck. Not the ideas. | Five-step workflow · what Zybble does not have for teams · handover without a portal · cost per client · when it is the wrong tool · FAQ |

### Comparison pages — 9

| URL | H1 | Contains |
| --- | --- | --- |
| `/compare` | Nine tools. One table. No adjectives. | Eight-row nine-way table with a verification date under each product's name, source note linking every vendor's pricing page, eight competitor cards, what Zybble does not have, how to run a fair comparison, FAQ |
| `/compare/opusclip-alternative` | Zybble and OpusClip, side by side. | Short version, both plan tables, when each is the better choice, deep dive on the 60-day credit window, caveats, FAQ |
| `/compare/klap-alternative` | Zybble and Klap, side by side. | Same structure; deep dive is per-clip billing worked through |
| `/compare/vizard-alternative` | Zybble and Vizard, side by side. | Same structure; deep dive is rollover and tiers |
| `/compare/2short-ai-alternative` | Zybble and 2short.ai, side by side. | Same structure, plus a list of sources; deep dive is what each product states about its billing unit and what it leaves open |
| `/compare/descript-alternative` | Zybble and Descript, side by side. | Same structure, plus a list of sources; deep dive is the two allowances side by side |
| `/compare/riverside-alternative` | Zybble and Riverside, side by side. | Same structure, plus a list of sources; deep dive is one hour of conversation under each product |
| `/compare/submagic-alternative` | Zybble and Submagic, side by side. | Same structure, plus a list of sources; deep dive is what one month of credits covers on each plan |
| `/compare/veed-alternative` | Zybble and VEED, side by side. | Same structure, plus a list of sources; deep dive is the Creator plan's meters next to a one-time pack |

Every number on these pages was read from the vendor's own pages. The three
original vendors were read on **3 December 2026** (`COMPETITORS_VERIFIED_ON`
in `src/content/pages/competitors.ts`); the five added on **8 December 2026**
carry that date in their own `verifiedOn` field, and Zybble's column is dated
`ZYBBLE_VERIFIED_ON` (8 December 2026). The pages link to the sources, show
the date, and write "not stated in the plan cards" rather than guessing. Where
a vendor's own pages disagree with each other, the page says so and cites
both. Review cadence: **6 months**.

### Articles — 10

| URL | Category | Reading time | Takeaways | Tables | Vendor sources |
| --- | --- | --- | --- | --- | --- |
| `/blog/how-to-turn-long-videos-into-short-clips` | Guide | 9 min | yes | 4 | — |
| `/blog/how-ai-video-clipping-works` | Explainer | 10 min | yes | 2 | — |
| `/blog/how-to-make-podcast-clips` | Guide | 9 min | yes | 2 | — |
| `/blog/multiple-clips-from-one-podcast` | Guide | 8 min | yes | 3 | — |
| `/blog/convert-interviews-into-short-videos` | Guide | 9 min | yes | 1 | — |
| `/blog/how-to-repurpose-youtube-videos` | Guide | 9 min | yes | 2 | — |
| `/blog/how-to-repurpose-webinars` | Guide | 9 min | yes | 3 | — |
| `/blog/how-to-add-captions-to-short-videos` | Guide | 9 min | yes | 2 | — |
| `/blog/best-ai-video-repurposing-tools` | Comparison | 11 min | yes | 1 | 3 |
| `/blog/ai-video-repurposing-cost-guide` | Pricing | 11 min | yes | 6 | 3 |

Each article has five FAQ questions (six on the tools comparison), a table of
contents built from its own `h2` headings, and three related links. An
article's own `description` field is 142–160 characters; the title tag, meta
description and meta keywords come from `ARTICLE_META`.

### Free tools — 3

| URL | What it computes |
| --- | --- |
| `/tools/video-aspect-ratio-calculator` | Centre crop and letterboxed fit for 9:16, 4:5, 1:1 and 16:9, the share of the picture kept, and the export size |
| `/tools/clip-duration-calculator` | Seconds, frames, timecode and ISO 8601 from one length, the words that fit, and a pass or fail against each platform limit |
| `/tools/video-repurposing-calculator` | Credits for a publishing schedule, the cheapest pack combination, and cost per minute and per clip |

All three run in the browser; nothing is uploaded and no address is asked for.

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

Checked on the rebuilt pages:

- Every internal link in a page body resolves to one of the 49 public routes,
  an authentication route or a dashboard route. No "click here" or "read more"
  link text.
- Every page below the home page carries a visible breadcrumb trail whose
  labels match its `BreadcrumbList` markup.
- No `FAQPage` structured data and no `AggregateRating` or `Review` markup —
  there is nothing verified to put in them.
- Title, meta description and meta keywords are owner-supplied per route and
  rendered exactly as written, with no brand suffix on a title. Two
  descriptions are 162 characters (`/` and
  `/blog/how-ai-video-clipping-works`); the other 47 are 159 or fewer.

---

## Maintenance schedule

| Cadence | Task | Owner |
| --- | --- | --- |
| 6 months | Re-verify all competitor pricing against live vendor pages; update each record's `verifiedOn` and `ZYBBLE_VERIFIED_ON` | Owner |
| 6 months | Re-verify platform specs; update `PLATFORM_SPECS_VERIFIED_ON` | Owner |
| Each phase | Tighten hedged capability language as `CAPABILITIES` flags flip to implemented | Build |
| When payments are configured | Set `DODO_PAYMENTS_API_KEY`, `DODO_PAYMENTS_WEBHOOK_KEY` and the three `DODO_PRODUCT_*` ids in the deployment environment; the pack buttons already start a checkout | Owner |
| When mail and database variables are set | Flip `CONTACT.endpointReady` so the contact form posts instead of preparing an email | Owner |
| Before launch | Settle the "to be confirmed" items on `/privacy`, `/terms` and `/refund-policy` | Owner |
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
3. **`/youtube-to-shorts`**, if and only if a permitted ingestion route is
   built and verified.
4. **Case studies**, once there are real customers who agree to be named. Not
   before.
