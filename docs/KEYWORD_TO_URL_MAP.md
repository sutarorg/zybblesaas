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
- **Not yet evidenced** — no evidence has been gathered. The row is a
  hypothesis to validate, not a finding.

Before investing further in any row, validate it with real data: Search
Console impressions once the site is live, or a keyword tool with the figures
attributed and dated.

---

## Primary mapping

| Primary topic | URL | Intent | Demand evidence | Distinct value proposition |
| --- | --- | --- | --- | --- |
| AI video repurposing tool | `/` | Commercial | Category-standard | The product itself; one-time credits, no subscription |
| AI video repurposing software | `/ai-video-repurposing` | Commercial investigation | Category-standard | Pillar page: the whole workflow plus the pricing model, in one place |
| AI clip generator | `/ai-clip-generator` | Commercial investigation | Category-standard | A prompt builder and starting settings for four kinds of recording, plus what the generator cannot find |
| Long video to Shorts | `/long-video-to-shorts` | Informational → commercial | Structural | Platform specs in one dated table, and a plan for turning a two-hour recording into a set of Shorts |
| AI podcast clip maker | `/podcast-clip-maker` | Commercial investigation | Vendor-confirmed | Written for conversation audio, with the recording decisions that decide clip quality |
| Webinar to clips | `/webinar-to-clips` | Commercial investigation | Vendor-confirmed | A segment-by-segment table of what in a webinar is worth cutting, and what to do about slides and small camera tiles |
| Video repurposing for creators | `/for-content-creators` | Commercial | Structural | One recording turned into a week of posts, with the credit cost of the rhythm and what Zybble does not do for a creator |
| Video repurposing for agencies | `/for-agencies` | Commercial | Structural | A five-step workflow, the cost per client, and an explicit list of what Zybble does not have for teams |
| AI clipping tool comparison | `/compare` | Commercial | Vendor-confirmed | Nine-way table dated per product to the vendor pages, with a section on what Zybble does not have and how to run a fair test |
| OpusClip alternative | `/compare/opusclip-alternative` | Commercial (high intent) | Vendor-confirmed | Both plan tables side by side, dated, and a list of the cases where OpusClip is the better choice |
| Klap alternative | `/compare/klap-alternative` | Commercial (high intent) | Vendor-confirmed | Same, with per-clip billing worked through against per-minute credits |
| Vizard alternative | `/compare/vizard-alternative` | Commercial (high intent) | Vendor-confirmed | Same, with rollover and tiers worked through |
| 2short.ai alternative | `/compare/2short-ai-alternative` | Commercial (high intent) | Not yet evidenced | Same, with what each product states about its billing unit and what it leaves open |
| Descript alternative | `/compare/descript-alternative` | Commercial (high intent) | Not yet evidenced | Same, with media hours and AI credits set side by side against a one-time pack |
| Riverside alternative | `/compare/riverside-alternative` | Commercial (high intent) | Not yet evidenced | Same, with one hour of conversation costed under each product |
| Submagic alternative | `/compare/submagic-alternative` | Commercial (high intent) | Not yet evidenced | Same, with what one month of credits covers on each plan |
| VEED alternative | `/compare/veed-alternative` | Commercial (high intent) | Not yet evidenced | Same, with the Creator plan's meters set beside a one-time pack |
| Video aspect ratio calculator | `/tools/video-aspect-ratio-calculator` | Tool | Structural | Shows the centre crop and the letterboxed fit, and how much picture each keeps |
| Clip duration calculator | `/tools/clip-duration-calculator` | Tool | Structural | Seconds, frames, timecode and ISO 8601 from one length, checked against platform limits |
| Video repurposing calculator | `/tools/video-repurposing-calculator` | Tool | Structural | Turns a publishing schedule into credits and cost, and names the cheapest pack combination |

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
| `/compare` | AI clipper billing models, what a unit buys, how to choose a clipping tool |
| `/for-content-creators` | creator batching routine, publishing cadence, cost of a weekly rhythm |
| `/guides` | reading order for the articles, by recording format |
| `/tutorials` | step-by-step procedures for the product |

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
| YouTube to Shorts | `/youtube-to-shorts` | No YouTube ingestion workflow exists, and YouTube's Terms restrict downloading to means YouTube permits. |
| Zoom recording to clips | `/zoom-to-clips` | Nothing to say that `/webinar-to-clips` does not already cover. Would be a near-duplicate today. |
| Per-platform pages (Shorts / Reels / TikTok) | — | The platform differences fit in one table on `/long-video-to-shorts`. Three pages would be the same content three times. |
