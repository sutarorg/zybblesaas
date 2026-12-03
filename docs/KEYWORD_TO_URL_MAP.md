# Keyword to URL Map

One primary topic per URL. Before adding a page, check that its primary topic
is not already owned below — if it is, improve that page instead.

---

## A note on the "volume" column

**There is no volume column, deliberately.** No keyword research tool was used
in this phase, and publishing invented monthly search volumes would be exactly
the kind of fabricated statistic this project forbids elsewhere.

What the demand column records instead is the *evidence* that an intent
exists, and where it came from:

- **Vendor-confirmed** — competitors run a page targeting this intent, which
  is itself evidence they see demand for it.
- **Category-standard** — the phrasing appears consistently across the
  category's own marketing and documentation.
- **Structural** — the query describes a task people demonstrably perform,
  evidenced by tooling existing for it.

Before investing further in any row, validate it with real data: Search
Console impressions once the site is live, or a keyword tool with the figures
attributed and dated.

---

## Primary mapping

| Primary topic | URL | Intent | Demand evidence | Distinct value proposition |
| --- | --- | --- | --- | --- |
| AI video repurposing tool | `/` | Commercial | Category-standard | The product itself; one-time credits, no subscription |
| AI video repurposing software | `/ai-video-repurposing` | Commercial investigation | Category-standard | Pillar page: the whole workflow plus the pricing model, in one place |
| AI clip generator | `/ai-clip-generator` | Commercial investigation | Category-standard | The only page in the category that explains the scoring pipeline *and* its failure modes |
| Long video to Shorts | `/long-video-to-shorts` | Informational → commercial | Structural | Verified, dated platform specs with the conflicts between sources stated |
| AI podcast clip maker | `/podcast-clip-maker` | Commercial investigation | Vendor-confirmed | Written for conversation audio, with the recording decisions that decide clip quality |
| Webinar to clips | `/webinar-to-clips` | Commercial investigation | Vendor-confirmed | A 30-day post-event plan, not just a feature list |
| Video repurposing for creators | `/for-content-creators` | Commercial | Structural | Four common objections answered honestly, including "this may not be for you" |
| Video repurposing for agencies | `/for-agencies` | Commercial | Structural | Explicit list of what Zybble does *not* do for agencies |
| AI clipping tool comparison | `/compare` | Commercial | Vendor-confirmed | Four-way table with verification dates and Zybble's own weak rows labelled |
| OpusClip alternative | `/compare/opusclip-alternative` | Commercial (high intent) | Vendor-confirmed | Published pricing, dated, plus a verdict that often recommends OpusClip |
| Klap alternative | `/compare/klap-alternative` | Commercial (high intent) | Vendor-confirmed | Same, with the billing-unit change noted |
| Vizard alternative | `/compare/vizard-alternative` | Commercial (high intent) | Vendor-confirmed | Same, recommending Vizard's free tier for evaluation |
| Video aspect ratio calculator | `/tools/video-aspect-ratio-calculator` | Tool | Structural | Reports crop loss, not just dimensions |
| Clip duration calculator | `/tools/clip-duration-calculator` | Tool | Structural | Checks against platform limits and emits ISO 8601 for VideoObject |
| Video repurposing calculator | `/tools/video-repurposing-calculator` | Tool | Structural | Projects volume and manual hours, and refuses to guess credit cost |

---

## Article mapping

| Primary topic | URL | Intent | Supports |
| --- | --- | --- | --- |
| How to turn long videos into short clips | `/blog/how-to-turn-long-videos-into-short-clips` | Informational | `/long-video-to-shorts` |
| How AI video clipping works | `/blog/how-ai-video-clipping-works` | Informational | `/ai-clip-generator` |
| How to make podcast clips | `/blog/how-to-make-podcast-clips` | Informational | `/podcast-clip-maker` |
| Multiple clips from one podcast | `/blog/multiple-clips-from-one-podcast` | Informational | `/podcast-clip-maker` |
| Convert interviews into short videos | `/blog/convert-interviews-into-short-videos` | Informational | `/podcast-clip-maker` |
| How to repurpose YouTube videos | `/blog/how-to-repurpose-youtube-videos` | Informational | `/for-content-creators` |
| How to repurpose webinars | `/blog/how-to-repurpose-webinars` | Informational | `/webinar-to-clips` |
| How to add captions to short videos | `/blog/how-to-add-captions-to-short-videos` | Informational | `/features` |
| Best AI video repurposing tools | `/blog/best-ai-video-repurposing-tools` | Commercial investigation | `/compare` |
| AI video repurposing cost guide | `/blog/ai-video-repurposing-cost-guide` | Commercial investigation | `/pricing` |

---

## Supporting topics per page

Supporting topics are covered *within* a page, never given their own URL.
Splitting these out would create thin pages competing with their own parent.

| Page | Supporting topics it absorbs |
| --- | --- |
| `/ai-video-repurposing` | video repurposing workflow, repurposing vs manual editing, credit-based video pricing |
| `/ai-clip-generator` | automatic clip selection, clip generation settings, why AI picks bad clips |
| `/long-video-to-shorts` | 16:9 to 9:16 conversion, YouTube Shorts specs, Reels specs, TikTok specs, safe areas |
| `/podcast-clip-maker` | podcast clip workflow, podcast audio for clipping, guest clip permission |
| `/webinar-to-clips` | webinar repurposing, sales enablement clips, gated content and clips |
| `/for-agencies` | agency clip production, per-seat vs one-time billing, client cost attribution |
| `/compare` | AI clipper billing models, how to choose a clipping tool |

---

## Cannibalisation guard

Run before publishing any new page:

1. Is this page's primary topic already in the table above? If yes, improve
   that page instead of adding one.
2. Does it reuse an H1 pattern from an existing page? If yes, the intent
   overlaps and one of them should absorb the other.
3. Does its FAQ repeat a question from another page? Questions are
   page-specific by rule; move or rewrite it.
4. Does it link to the page it is closest to, and does that page link back?
   An orphan in a cluster will be read as a near-duplicate.

---

## Deferred

| Intent | URL it would take | Blocked by |
| --- | --- | --- |
| YouTube to Shorts | `/youtube-to-shorts` | No YouTube ingestion workflow exists, and YouTube's Terms restrict downloading to means YouTube permits. See `DEFERRED_ROUTES` in `src/content/solutions.ts`. |
| Zoom recording to clips | `/zoom-to-clips` | Nothing to say that `/webinar-to-clips` does not already cover. Would be a near-duplicate today. |
| Per-platform pages (Shorts / Reels / TikTok) | — | The platform differences fit in one table on `/long-video-to-shorts`. Three pages would be the same content three times. |
