/**
 * Competitor facts for the comparison pages, the cost guide and the tools
 * round-up.
 *
 * Everything here was read from the vendor's own pricing or help pages on the
 * date in each record's `verifiedOn`. Prices are US list prices and change
 * without notice; the pages that use this data show the verification date and
 * link to the source, so a reader can check it themselves.
 *
 * Rules for editing this file:
 *  - Only facts that appear on the vendor's own page. No third-party summaries.
 *  - Where the vendor's pages disagree, the uncertainty is stated rather than
 *    resolved in our favour.
 *  - No comparative adjectives ("cheaper", "better", "simpler") live here.
 *    The data is neutral; the prose around it may draw a conclusion.
 *  - A price that is not shown is not guessed, and a feature that is not
 *    mentioned is not treated as absent.
 */

/**
 * The date the first three records were read. Two blog articles cite it, so it
 * stays a named constant; every record also carries its own `verifiedOn`.
 */
export const COMPETITORS_VERIFIED_ON = "3 December 2026";

export type Competitor = {
  slug: string;
  name: string;
  /** What the product is for, in its own terms. */
  positioning: string;
  pricingUrl: string;
  /** The date this record was read from the vendor's own pages. */
  verifiedOn: string;
  billingModel: string;
  billingUnit: string;
  plans: Array<{
    name: string;
    price: string;
    includes: string;
    notes?: string;
  }>;
  /** What every paid plan includes, as the vendor lists it. */
  included: string[];
  /** Limits and caveats worth knowing before choosing. */
  caveats: string[];
  /** Where Zybble differs. Facts only. */
  differs: string[];
  /** The vendor's own feature or help pages that back this record. */
  sources?: Array<{ label: string; url: string }>;
};

/** The date Zybble's own figures were last checked against the product. */
export const ZYBBLE_VERIFIED_ON = "8 December 2026";

export const ZYBBLE = {
  name: "Zybble",
  pricingUrl: "/pricing",
  billingModel: "One-time credit packs. No subscription, no renewal.",
  billingUnit:
    "1 credit per started minute of source video, rounded up, or the total minutes of the clips returned, whichever is greater. For a standard source the number of clips only matters when the clips add up to more than the source. A source above 1080p, above 60 fps or at a high bitrate bills clip minutes at a higher rate.",
  plans: [
    { name: "Starter", price: "$9 once", includes: "100 credits" },
    { name: "Creator", price: "$19 once", includes: "250 credits" },
    { name: "Studio", price: "$39 once", includes: "600 credits" },
  ],
  included: [
    "Highlight detection and multiple clips from one upload",
    "Captions burned in, plus SRT and VTT files",
    "Reframing (auto, centre, none) and four aspect ratios",
    "MP4, poster image, SRT and VTT for every clip",
    "The complete product in every pack — there are no feature tiers",
  ],
  notIncluded: [
    "Publishing, scheduling or posting to social platforms",
    "Connections to social accounts",
    "A timeline editor, b-roll or colour grading",
    "Team seats, shared workspaces or client portals",
  ],
};

export const COMPETITORS: Competitor[] = [
  {
    slug: "opusclip-alternative",
    name: "OpusClip",
    positioning:
      "A clip generator with a credit allowance each month, a scheduler and export to editing software.",
    pricingUrl: "https://www.opus.pro/pricing",
    verifiedOn: COMPETITORS_VERIFIED_ON,
    billingModel: "Monthly or yearly subscription with a monthly credit allowance. A free tier is available.",
    billingUnit:
      "1 credit per minute of source video. Partial minutes round down, and a video under one minute costs 1 credit. Credits from a monthly plan are listed as lasting 60 days.",
    plans: [
      {
        name: "Free",
        price: "$0",
        includes: "60 credits a month",
        notes:
          "Watermarked, 9:16 only, up to 1080p, and exports stay available for 3 days. No watermark-free export and no social posting.",
      },
      {
        name: "Starter",
        price: "$15 a month",
        includes: "150 credits a month",
        notes: "Monthly billing only. No team seats.",
      },
      {
        name: "Pro",
        price: "$29 a month, or $14.50 a month billed $174 a year",
        includes: "300 credits a month per pack",
        notes:
          "2 seats, 100 GB storage, 16:9, 1:1 and 9:16, export to Premiere and DaVinci, and a scheduler.",
      },
      {
        name: "Business",
        price: "Custom",
        includes: "Custom",
      },
    ],
    included: [
      "Clip generation from long video",
      "Captioning",
      "A scheduler on paid plans",
      "Export to editing software on Pro",
    ],
    caveats: [
      "Prices are geo-tiered: lower list prices were shown in some regions on the day of checking.",
      "The vendor's pages differ on whether yearly credits arrive up front or monthly.",
      "Posting to X is listed as costing 3 credits per clip per account.",
      "The free tier is watermarked and limited to 9:16.",
    ],
    differs: [
      "Zybble sells one-time packs; OpusClip sells a monthly allowance.",
      "Zybble's credits do not expire; OpusClip's monthly credits are listed as lasting 60 days.",
      "Zybble rounds started minutes up; OpusClip rounds partial minutes down.",
      "Zybble does not schedule or post; OpusClip has a scheduler on its paid plans.",
      "Zybble has no free tier and no watermark-free-export tier: every pack is the complete product.",
    ],
  },
  {
    slug: "klap-alternative",
    name: "Klap",
    positioning:
      "A clip generator that bills by the number of shorts produced, with publishing to several social platforms on every plan.",
    pricingUrl: "https://klap.app/pricing",
    verifiedOn: COMPETITORS_VERIFIED_ON,
    billingModel: "Monthly or yearly subscription with a monthly clip allowance. A free trial processes one video.",
    billingUnit:
      "Each generated short counts as one clip. The length of the source does not consume the plan. Sources up to 3 hours.",
    plans: [
      {
        name: "Basic",
        price: "$29 a month, or $14.50 a month billed $174 a year",
        includes: "100 clips a month",
      },
      {
        name: "Pro",
        price: "$79 a month, or $39.50 a month billed $474 a year",
        includes: "300 clips a month",
      },
      {
        name: "Pro+",
        price: "$189 a month, or $94.50 a month billed $1,134 a year",
        includes: "1,000 clips a month",
      },
    ],
    included: [
      "A virality score for each clip",
      "Active-speaker reframing and animated captions",
      "99+ languages",
      "Scheduling and publishing to TikTok, YouTube, Instagram, LinkedIn and Facebook",
      "Unlimited social accounts and analytics",
      "An editor with b-roll and hook titles",
      "No watermark on any plan",
    ],
    caveats: [
      "The free trial covers one video, needs no card, and allows preview and editing only — downloads and posting need a paid plan.",
      "Yearly plans grant the year's clips at once; unused clips do not roll over. Failed jobs return clips.",
      "The pricing page states prices were last updated on 4 November 2026.",
      "An API is priced separately, per input, per short and per export.",
    ],
    differs: [
      "Zybble bills by the minute of source, or the total minutes of the clips if they come to more; Klap bills by the number of shorts. A one-hour source that yields many clips costs more on Klap and the same on Zybble, as long as the clips add up to no more than an hour.",
      "Zybble sells one-time packs with no expiry; Klap sells a monthly allowance that does not roll over.",
      "Zybble does not publish or schedule; Klap publishes to five platforms on every plan.",
      "Zybble has no virality score and no in-app editor; Klap lists both.",
      "Zybble's longest clip is 90 seconds; Klap's limit is not stated in the same terms.",
    ],
  },
  {
    slug: "vizard-alternative",
    name: "Vizard",
    positioning:
      "A clip generator with a per-minute credit allowance, a free tier, 4K export on paid plans and social scheduling.",
    pricingUrl: "https://vizard.ai/pricing",
    verifiedOn: COMPETITORS_VERIFIED_ON,
    billingModel: "Monthly or yearly subscription with a monthly credit allowance. A free tier is available.",
    billingUnit: "1 credit per minute of video uploaded. Paid-plan credits roll over for 2 months; free credits do not.",
    plans: [
      {
        name: "Free",
        price: "$0",
        includes: "60 credits a month",
        notes:
          "720p, a 10-minute export cap, 60-minute and 1 GB uploads, 3-day storage and 1 social account.",
      },
      {
        name: "Creator",
        price: "$29 a month, or $14.50 a month billed $174 a year",
        includes: "From 600 credits a month",
        notes:
          "4K, no watermark, 10-hour and 30 GB uploads, 100 GB storage, 6 social accounts and scheduling.",
      },
      {
        name: "Business",
        price: "$39 a month, or $19.50 a month billed $234 a year",
        includes: "600 credits a month",
        notes: "Unlimited storage, 20 social accounts. Extra seats are $5 a month each.",
      },
    ],
    included: [
      "Clip generation from long video",
      "Captioning",
      "Scheduling and social accounts on paid plans",
      "4K export on paid plans",
    ],
    caveats: [
      "Credit tiers run from 600 to 6,200 credits a month in steps of 400; each step raises the monthly price.",
      "Subtitle translation, TXT and SRT transcripts and face tracking are listed as paid features.",
      "The free tier is 720p with a 10-minute export cap and 3-day storage.",
      "The full comparison table on the pricing page was not read in full when this data was compiled.",
    ],
    differs: [
      "Zybble sells one-time packs; Vizard sells a monthly allowance with a two-month rollover on paid plans.",
      "Zybble's exports are 1080p in four aspect ratios; Vizard lists 4K on paid plans.",
      "Zybble includes SRT and VTT with every clip; Vizard lists transcripts as a paid feature.",
      "Zybble does not schedule or connect accounts; Vizard includes social accounts and scheduling on paid plans.",
      "Zybble has no free tier.",
    ],
  },
  {
    slug: "2short-ai-alternative",
    name: "2short.ai",
    positioning:
      "A clip generator for YouTube videos: paste a link and it returns short clips with facial tracking and animated subtitles. Plans differ in hours of AI video analysis.",
    pricingUrl: "https://www.2short.ai/pricing",
    verifiedOn: "8 December 2026",
    billingModel:
      "Monthly subscription with a monthly allowance of AI video analysis hours. A free Starter plan is available. No annual price is shown on the pricing page.",
    billingUnit:
      "Hours of AI video analyzing per month. Lite also includes 60 minutes of fast server-side exports per month; Pro and Premium list unlimited fast server-side exports. The pricing page does not say how analysis hours are measured, or whether unused hours carry over.",
    plans: [
      {
        name: "Starter",
        price: "Free",
        includes: "30 minutes of AI video analyzing per month",
        notes:
          "View and export already generated short clips; full access to all features. The closing banner on the same page says the free plan gives 15 minutes of AI video analysis.",
      },
      {
        name: "Lite",
        price: "$9.90 a month",
        includes: "5 hours of AI video analyzing per month",
        notes:
          "Everything in Starter, plus 60 minutes of fast server-side exports per month, video imports from Google Drive and public URLs, and no ads.",
      },
      {
        name: "Pro",
        price: "$19.90 a month",
        includes: "15 hours of AI video analyzing per month",
        notes: "Everything in Lite, plus unlimited fast server-side exports.",
      },
      {
        name: "Premium",
        price: "$49.90 a month",
        includes: "50 hours of AI video analyzing per month",
        notes: "Everything in Pro, plus priority support and access to the newest beta features.",
      },
    ],
    included: [
      "Center-stage facial tracking",
      "One-click animated subtitles",
      "Unlimited high-quality exports, described as watermark-free and 1080p",
      "Vertical, square and horizontal aspect ratios",
      "Advanced editing and cropping tools",
      "Brand presets with logos and overlays",
      "Full access to every feature on every plan, including the free one",
    ],
    caveats: [
      "The feature list describes exports as unlimited, 1080p and watermark-free, while the Lite plan lists 60 minutes of fast server-side exports per month. The page does not say what happens to exports beyond that allowance.",
      "The Starter plan card says 30 minutes of AI video analyzing per month; the closing banner on the same page says 15 minutes.",
      "2short.ai says it can only process videos with captions, and that it works from spoken words. It notes that YouTube auto-generates captions for most videos.",
      "How analysis hours are measured, and whether unused hours carry over, is not stated on the pricing page.",
      "Annual billing, team seats, an API, caption file export, publishing and scheduling are not stated on the pricing page.",
      "A maximum source length and a maximum clip length are not stated on the pricing page.",
      "The FAQ describes the starting flow as copying a video link from YouTube and pasting it into the app. Google Drive and public URL imports are listed from the Lite plan upward.",
      "The FAQ lists 26 languages: Bulgarian, Czech, Danish, Dutch, English, French, Finnish, German, Greek, Hungarian, Indonesian, Italian, Japanese, Korean, Latvian, Lithuanian, Norwegian, Polish, Portuguese, Romanian, Russian, Slovak, Spanish, Swedish, Turkish and Ukrainian.",
    ],
    differs: [
      "Zybble sells one-time credit packs; 2short.ai sells a monthly allowance of analysis hours.",
      "Zybble's credits do not expire; whether 2short.ai's unused hours carry over is not stated on its pricing page.",
      "Zybble takes an uploaded video file in MP4, MOV, WebM or MKV up to 5 GB, or a YouTube, TikTok or Twitch link to a video you own, or a direct link to a video file. 2short.ai's FAQ describes pasting a YouTube link, with Google Drive and public URL imports from the Lite plan.",
      "2short.ai says it can only process videos with captions. Zybble transcribes the speech in the recording, in one of nine languages or by automatic detection.",
      "Zybble returns SRT and VTT caption files with every clip; caption file export is not stated on 2short.ai's pricing page.",
      "Zybble has no free tier; 2short.ai has a free Starter plan.",
      "Zybble does not publish or schedule; publishing and scheduling are not stated on 2short.ai's pricing page.",
      "2short.ai's FAQ lists 26 languages; Zybble's language selector offers nine plus automatic detection.",
    ],
  },
  {
    slug: "descript-alternative",
    name: "Descript",
    positioning:
      "A text-based video and audio editor with an AI co-editor called Underlord, remote recording and transcription. Its Repurpose tools include Create clips, which pulls short cuts out of a composition.",
    pricingUrl: "https://www.descript.com/pricing",
    verifiedOn: "8 December 2026",
    billingModel:
      "Monthly or annual subscription priced per person. Each editor gets two allowances: media minutes and AI credits. A free plan is available, with no credit card needed. The page says annual billing saves up to 35% over monthly.",
    billingUnit:
      "Media minutes count the media you upload or record in Descript, per editor, whether or not it is transcribed. AI credits pay for AI features such as Underlord, Studio Sound, Green Screen, Eye Contact and AI-generated media. Neither allowance rolls over. The help centre does not publish a credit cost for one Create clips run.",
    plans: [
      {
        name: "Free",
        price: "$0",
        includes: "60 minutes (1 hour) of media a month; 100 AI credits, one time",
        notes:
          "720p export with a watermark; 2 hours of recording session time per drive; AI tools limited; no top-ups.",
      },
      {
        name: "Hobbyist",
        price: "$24 a month, or $16 per person per month billed annually",
        includes: "10 media hours a month; 400 AI credits a month",
        notes:
          "1080p watermark-free export; 5 recording hours a month; access to Underlord; no top-ups. The page does not state the annual total.",
      },
      {
        name: "Creator",
        price: "$35 a month, or $24 per person per month billed annually",
        includes: "30 media hours a month; 800 AI credits a month",
        notes:
          "4K watermark-free export; 15 recording hours a month; scale to a team of 3, billed separately; full access to Underlord and 20+ more AI tools; top-ups for media minutes and AI credits.",
      },
      {
        name: "Business",
        price: "$65 a month, or $50 per person per month billed annually",
        includes: "40 media hours a month; 1,500 AI credits a month",
        notes:
          "4K watermark-free export; 25 recording hours a month; scale to a team of 5, billed separately; Brand Studio; translation and dubbing in 30+ languages with proofread; priority support with an SLA; top-ups.",
      },
      {
        name: "Enterprise",
        price: "Custom",
        includes: "AI credits and media hours sized to your team",
        notes:
          "Brand Studio; AI and data controls including opt-out of training and custom retention; SOC 2 Type II with SSO, SCIM and audit logs; dedicated customer success manager.",
      },
    ],
    included: [
      "Text-based editing: edit video by editing a document",
      "Transcription in 25 languages, with detection of 8 or more speakers",
      "Dynamic captions, listed as unlimited on every plan",
      "Create clips, highlights and the other Repurpose tools, under Underlord",
      "Underlord, the AI co-editor: limited on Free, included on Hobbyist, full access with 20+ more AI tools on Creator",
      "Studio Sound, Remove Filler Words, Green Screen and Eye Contact: limited on Free, included on the paid plans",
      "Caption translation in 61 languages and audio dubbing in 30: limited on Free, included on the paid plans",
      "Remote recording for up to 10 participants per room",
      "Unlimited projects, shareable pages and links",
    ],
    caveats: [
      "The plan cards show an annual rate per person per month beside the monthly rate and say annual billing saves up to 35%. The annual total is not stated.",
      "Media minutes and AI credits are per editor and reset each cycle; unused amounts do not roll over. The Free plan's 100 AI credits are a one-time allowance.",
      "Top-ups are available on Creator and Business only. The help centre lists 350 AI credits for $35, 1,000 for $80 and 4,000 for $200, and 5 media hours for $25, 20 for $80 and 50 for $150. Top-ups expire 12 months after purchase and are non-refundable.",
      "Create clips and the other Repurpose tools use AI credits. The help centre says the credit cost depends on the length of the media and the model used, and that Underlord's cost is not fixed. No credit cost for one Create clips run is published.",
      "Studio Sound and Remove Filler Words are capped at 30 credits per file.",
      "Create clips makes 1 to 20 clips of 10 seconds to 5 minutes from an existing composition, in portrait or square layouts. The source must be at least as long as the clips, and a composition under one minute may produce none.",
      "Free exports are 720p with a watermark. Watermark-free export starts at Hobbyist at 1080p, and 4K export starts at Creator.",
      "File uploads are limited to 1 GB on Free, 10 GB on Hobbyist, 20 GB on Creator and 50 GB on Business.",
      "Recording session hours per drive are 2 hours on Free and 5, 15 and 25 hours a month on the paid plans.",
      "Timeline export to editing software, batch export, ProRes and QuickTime RLE uploads, and translation proofreading are listed from Creator or Business upward.",
      "Publishing to social platforms and scheduling are not stated on the pricing page. Underlord can draft social posts, and every plan can share a web page with a link.",
      "Caption file export in SRT or VTT is not stated on the pricing page.",
    ],
    differs: [
      "Zybble sells one-time credit packs; Descript sells a subscription priced per person with two monthly allowances.",
      "Zybble's credits do not expire; Descript's media minutes and AI credits reset each cycle.",
      "Descript is an editor: a document-like timeline, remote recording and an AI co-editor. Zybble has no editor and returns clips to download.",
      "Zybble's unit is the minute of source video; Descript's units are media minutes for what you upload or record, and AI credits for what the AI does.",
      "Zybble returns MP4, a poster image, SRT and VTT for every clip; caption file export is not stated on Descript's pricing page.",
      "Zybble has no free tier; Descript's free plan gives 1 media hour a month and 100 one-time AI credits, with a watermark.",
      "Zybble has one login and no seats; Descript's allowances are per editor and its Creator and Business plans add paid seats.",
      "Descript transcribes in 25 languages and translates captions into 61; Zybble produces captions in the language spoken, in one of nine languages or by automatic detection, and does not translate.",
      "Zybble's clips run from 10 to 90 seconds; Descript's Create clips makes clips of 10 seconds to 5 minutes.",
    ],
    sources: [
      {
        label: "Descript: Create clips from your content",
        url: "https://help.descript.com/repurpose/create-clips-from-your-content",
      },
      {
        label: "Descript: media minutes and AI credits",
        url: "https://help.descript.com/billing-payments-plans/track-and-understand-your-media-minutes-and-ai-credits",
      },
      {
        label: "Descript: top-ups",
        url: "https://help.descript.com/billing-payments-plans/top-ups",
      },
      {
        label: "Descript: Repurpose tools",
        url: "https://help.descript.com/descript-tour/repurpose-tools",
      },
    ],
  },
  {
    slug: "riverside-alternative",
    name: "Riverside",
    positioning:
      "A recording studio in the browser: record up to 4K video and 48 kHz audio in separate tracks, edit by text, repurpose with Magic Clips, and host or publish the result.",
    pricingUrl: "https://riverside.com/pricing",
    verifiedOn: "8 December 2026",
    billingModel:
      "Monthly or annual subscription. Pro, Grow and Webinar offer a 14-day free trial; Business is priced on request. The pricing page as read listed no free plan.",
    billingUnit:
      "Recording hours are unlimited on every plan. Separate audio and video track downloads are metered: 15 hours a month on Pro, 20 on Grow, 25 on Webinar, unlimited on Business. AI credits are a starting balance for select AI features; the pricing FAQ says Magic Clips, Magic Audio and the AI Co-Creator do not use credits.",
    plans: [
      {
        name: "Pro",
        price: "$35 a month, or $24 a month billed $288 annually",
        includes: "1 studio; 15 hours of separate track downloads a month",
        notes:
          "Up to 4K video and 48 kHz audio with no watermark; teleprompter for the host; in-person multi-cam recording; unlimited text-based editing and transcription; Magic Clips and show notes; podcast hosting and analytics for 1 show; publishing to YouTube, Spotify, Apple, Instagram, LinkedIn and more; 1 seat; 400 AI credits to start.",
      },
      {
        name: "Grow",
        price: "$45 a month, or $34 a month billed $408 annually",
        includes: "2 studios; 20 hours of separate track downloads a month",
        notes:
          "Everything in Pro, plus social media scheduling, a newsletter, a creator website, podcast hosting for 2 shows, video hosting, AI thumbnails, Riverside MCP, custom studio links, 1080p live streaming and multistreaming to unlimited destinations; 600 AI credits to start.",
      },
      {
        name: "Webinar",
        price: "$99 a month, or $79 a month billed $948 annually",
        includes: "3 studios; 25 hours of separate track downloads a month",
        notes:
          "Everything in Grow, plus webinars for up to 100 registrants, Q&A, live call-ins, polls and reactions, lead capture, a branded registration form, webinar analytics and a HubSpot integration; 1,000 AI credits to start.",
      },
      {
        name: "Business",
        price: "Custom",
        includes: "Unlimited studios and separate track downloads",
        notes:
          "Everything in Webinar, plus up to 10,000 webinar registrants, unlimited video storage and hosting, producer mode, production workspaces and custom roles, collaborative editing, timeline exports, API access, SSO, SOC 2 and ISO 27001, a dedicated customer success manager and 24/7 live priority chat; 12,000 AI credits to start.",
      },
    ],
    included: [
      "Recording of up to 4K video and 48 kHz audio, with up to 10 people in a session",
      "Unlimited recording hours, text-based editing and transcription in 100+ languages",
      "Magic Clips on every plan, with one automatically generated set per recording or upload",
      "Clip export up to 4K",
      "Podcast hosting and analytics, and publishing to YouTube, Spotify, Apple, Instagram, LinkedIn and more",
      "Social media scheduling, a newsletter, a creator website and live streaming from Grow",
      "Webinar tools from Webinar, and production workspaces, collaborative editing and an API on Business",
      "Download of the video, audio, transcript or timeline from the share panel",
    ],
    caveats: [
      "The plan cards show Pro at $35 a month and Grow at $45 a month. The FAQ on the same page says Pro drops from $29 to $24 and Grow from $39 to $34 with annual billing.",
      "The page as read carried a notice saying it was being viewed in a staging environment and that the information might not be up to date.",
      "Separate track downloads are metered at 15, 20 or 25 hours a month. Recording itself is unlimited; past the cap, new separate tracks cannot be downloaded until the next billing cycle or an upgrade.",
      "The pricing FAQ says Magic Clips, Magic Audio and the AI Co-Creator do not require AI credits. Credits apply to select features such as AI Translation, AI B-Roll, Animated Clips and VideoDub, and more can be purchased.",
      "One section of the help article says Pro and Business users can generate additional Magic Clips. The same article later lists Pro, Grow and Webinar with up to 2 additional sets per recording (3 in total) and Business with up to 4 (5 in total).",
      "Magic Clips are created automatically for content longer than 3 minutes with a transcript. Riverside says the feature is experimental, that it typically identifies 2 clips for every 5 minutes of recorded conversation, that each clip is generally 30 to 90 seconds, and that results may vary.",
      "Each Magic Clip gets a score between 99 and 70, ranked against the other clips in the same batch. Scoring shows only for clips generated after October 2025.",
      "Pro, Grow and Webinar include 1 seat, and one extra editor seat is a paid add-on. Business is the only plan with collaborative editing and custom roles built in.",
      "The pricing page as read listed no free plan. It offers a 14-day free trial on Pro, Grow and Webinar.",
    ],
    differs: [
      "Zybble does not record. Riverside is a recording studio with separate tracks, a teleprompter and live streaming.",
      "Zybble sells one-time credit packs; Riverside sells a monthly or annual subscription.",
      "Zybble's credits do not expire; Riverside's separate-track download hours are a monthly allowance.",
      "Zybble does not publish, schedule or host; Riverside hosts podcasts, publishes to platforms and schedules social posts from Grow.",
      "Zybble exports clips at 1080p; Riverside lists clip export up to 4K.",
      "Zybble returns SRT and VTT with every clip; Riverside's share panel offers a transcript download, and SRT and VTT are not stated.",
      "Zybble has one account and no seats; Riverside sells an extra editor seat as an add-on on Pro, Grow and Webinar.",
      "Riverside's AI credits are a starting balance for select AI features; Zybble has a single credit balance spent on processing.",
      "Zybble takes an uploaded video file and returns clips from it; Riverside generates Magic Clips from recordings made or uploaded in a studio.",
    ],
    sources: [
      {
        label: "Riverside: About Magic Clips",
        url: "https://support.riverside.com/hc/en-us/articles/12124048765981-About-Magic-Clips",
      },
      { label: "Riverside: Magic Clips", url: "https://riverside.com/magic-clips" },
    ],
  },
  {
    slug: "submagic-alternative",
    name: "Submagic",
    positioning:
      "A short-form video editor built around captions and AI edits: caption a video, run Magic Clips on a long video, edit with Iris, and publish to social accounts.",
    pricingUrl: "https://www.submagic.co/pricing",
    verifiedOn: "8 December 2026",
    billingModel:
      "Monthly or annual subscription priced per member, with a monthly credit balance that pays for uploads and AI features. The help centre describes a free plan with 15 credits; the pricing page as read listed Starter, Pro, Business and a custom plan.",
    billingUnit:
      "Credits are deducted when a video is uploaded, not when it is exported. An upload costs 3 credits and AI captions are free; AI Auto Edit costs 6 in place of the 3 upload credits; an Iris edit costs 8, including the first 20 chat messages; other AI features cost 1 to 3 credits each. The Magic Clips page says each long video run through Magic Clips uses 8 credits, whatever its length up to 3 hours, and that exporting the clips uses none.",
    plans: [
      {
        name: "Starter",
        price: "$19 a month per member, or $12 a month billed $144 a year",
        includes: "45 credits a month",
        notes:
          "15 captioned videos; 2 videos edited by Iris; 5 long videos clipped; 2-minute video duration; export in 1080p at 30 fps; no watermark; free b-rolls and audio; text-based trimming; API and integrations 10 min/mo.",
      },
      {
        name: "Pro",
        price: "$39 a month per member, or $23 a month billed $276 a year",
        includes: "120 credits a month",
        notes:
          "40 captioned videos; 6 Iris edits; 15 long videos clipped; 5-minute video duration; export in 2K at 30 fps; Pro caption templates; AI removal of bad takes and silences; AI clean audio; publishing and analytics for social; Storyblocks b-rolls and audio; Brand Kit; API and integrations 10 min/mo.",
      },
      {
        name: "Business",
        price: "$69 a month per member, or $41 a month billed $492 a year",
        includes: "300 credits a month",
        notes:
          "100 captioned videos; 15 Iris edits; 37 long videos clipped; 30-minute video duration; export in 4K at 60 fps; 30 custom templates; API and integrations 100 min/mo; 3 social accounts per platform; priority support and rendering; logos and brand assets; custom words dictionary.",
      },
      {
        name: "Custom",
        price: "Custom",
        includes: "Custom videos, minutes, members, Magic Clips limits, templates and API limits",
        notes: "Dedicated customer success, advanced security and SSO.",
      },
    ],
    included: [
      "AI captions in 118 languages",
      "Magic Clips on every plan, for sources up to 3 hours, with clips reframed to 9:16 and a virality score",
      "Iris, an AI editor whose 8 credits cover cuts, captions, zooms, b-roll, music, sound effects and motion graphics",
      "B-roll, sound effects, music, zooms and transitions",
      "Publishing and analytics for social accounts from Pro",
      "Brand Kit, custom templates and a custom words dictionary",
      "An API and integrations, with credit packs sold separately",
      "Translation of captions into 38 languages on Pro and Business",
    ],
    caveats: [
      "The help centre's cost article says the free plan's 15 credits are granted once at sign-up. The free-trial article and the Magic Clips page say 15 credits a month, and the free-trial article says they reset monthly. All three help articles are dated 15 November 2026.",
      "The Magic Clips page says a free account's 15 credits cover one Magic Clips run, but exporting the clips needs a paid plan. The help centre says free-plan exports carry a Submagic watermark.",
      "The help centre's feature table lists Magic Clips at 8 credits \"per clip\", with a worked example for \"one Magic Clip\". The Magic Clips page says each long video uses 8 credits whatever its length, and the plans' allowances — 5, 15 and 37 long videos from 45, 120 and 300 credits — work out at 8 credits per long video.",
      "The plan allowances — 15 captioned videos, 5 long videos clipped and so on — are what the credit balance covers when it is spent on that activity alone. They cannot all be used in the same month.",
      "The pricing page lists 2, 6 and 15 Iris videos a month, and the help centre says an Iris edit costs 8 credits. The pages do not explain how the Iris limit and the credit cost relate.",
      "The per-video duration caps of 2, 5 and 30 minutes are for the captioning workflow. Magic Clips accepts sources up to 3 hours on every plan.",
      "Magic Clips clip length is set to Auto (15 to 80 seconds) or to under 30, 30 to 59, or 60 to 89 seconds. The AI aims for about 6 clips from a video of 3 minutes or less, 10 up to 5 minutes, 20 up to 10 minutes, 25 up to 30 minutes and 30 from anything longer.",
      "API minutes are 10 a month on Starter and Pro and 100 on Business. API credit packs are sold separately, from 250 minutes for $57 a month to 10,000 minutes for $1,000 a month.",
      "Prices are per member. The pricing page shows annual billing with \"save up to 41%\"; the struck-through prices are the monthly rates.",
      "Caption file export in SRT or VTT is not stated on the pricing page.",
      "A free plan is described in the help centre but was not shown among the plans on the pricing page as read.",
    ],
    differs: [
      "Zybble sells one-time credit packs; Submagic sells a monthly subscription priced per member.",
      "Zybble's cost is based on the length of the source video; Submagic charges credits per upload, per Magic Clips run and per AI feature.",
      "Zybble takes an uploaded MP4, MOV, WebM or MKV, or a YouTube, TikTok or Twitch link to a video you own, or a direct link to a video file. Whether Submagic imports from a link is not stated on the pages read.",
      "Zybble's credits do not expire; Submagic's help centre says unused free-plan credits do not roll over and does not state a rollover for paid plans.",
      "Submagic is an editor with caption styles, b-roll, zooms, sound effects and templates; Zybble returns clips to download and has no editor.",
      "Submagic publishes to social accounts and shows analytics; Zybble does not.",
      "Zybble returns SRT and VTT with every clip; caption file export is not stated on Submagic's pricing page.",
      "Zybble's clips run from 10 to 90 seconds; Submagic's Magic Clips are up to about 90 seconds, and its captioning workflow takes videos up to 2, 5 or 30 minutes by plan.",
      "Zybble has no free tier; Submagic's help centre describes a free plan with 15 credits.",
      "Zybble has no seats; Submagic prices per member and offers a custom plan with SSO.",
    ],
    sources: [
      { label: "Submagic: Magic Clips", url: "https://www.submagic.co/features/magic-clips" },
      {
        label: "Submagic: how much does it cost",
        url: "https://care.submagic.co/en/article/how-much-does-it-cost-to-use-submagic-1xm83pa/",
      },
      {
        label: "Submagic: what each feature costs in credits",
        url: "https://care.submagic.co/en/article/how-many-credits-does-each-feature-cost-1fp2nwg/",
      },
      {
        label: "Submagic: free trial",
        url: "https://care.submagic.co/en/article/does-submagic-have-a-free-trial-7opyg3/",
      },
    ],
  },
  {
    slug: "veed-alternative",
    name: "VEED",
    positioning:
      "An all-in-one browser video editor with subtitles, a Clips tool for long videos, an AI editing agent, AI talking-video and asset generation, brand kits and voice clones.",
    pricingUrl: "https://www.veed.io/pricing",
    verifiedOn: "8 December 2026",
    billingModel:
      "Monthly or annual subscription priced per user. The pricing page as read showed the yearly rates: $12 and $22 per user per month, billed yearly. A free plan exists; its allowances were not shown on the pricing page.",
    billingUnit:
      "Three meters. AI credits pay for AI generations: 6,000 a year on Creator and 18,000 on Pro, refreshed at renewal. Subtitles and Clips from long videos are counted in hours, and translations in minutes. The plan price is multiplied by the number of editors in the workspace.",
    plans: [
      {
        name: "Creator",
        price: "$12 per user per month, billed yearly",
        includes: "6,000 AI credits a year; 10h subtitles and 20h Clips from long videos a month",
        notes:
          "5 GB storage; 1080p HD exports without the VEED logo; 1 Brand Kit and 1 voice clone; AI editing agent 20× usage; AI talking video up to 12 min; AI video assets up to 125 min; one-click AI fixes; premium stock footage and music. The page does not state the annual total or the monthly rate.",
      },
      {
        name: "Pro",
        price: "$22 per user per month, billed yearly",
        includes: "18,000 AI credits a year; unlimited subtitles and Clips from long videos",
        notes:
          "50 GB storage; 4K Ultra HD exports; brand kits and voice clone; AI editing agent 60× usage; AI talking video up to 37 min; AI video assets up to 375 min. The page does not state the annual total or the monthly rate.",
      },
      {
        name: "Enterprise",
        price: "Custom",
        includes: "Custom limits, templates, user and privacy controls, reviews, dedicated support and analytics",
        notes: "A free trial is offered to enterprise customers with at least 3 users.",
      },
    ],
    included: [
      "A browser video editor with premium stock footage and music",
      "Subtitles, and translations counted in minutes",
      "Clips from long videos, with auto-framing, auto-trim, subtitles in over 100 languages and a clip rating",
      "An AI editing agent, with usage counted as 20× on Creator and 60× on Pro",
      "AI talking video and AI video asset generation, paid in credits",
      "Brand kits and voice clones",
      "One-click AI fixes: clean audio, trim silences, eye contact, background removal and more",
    ],
    caveats: [
      "The pricing page as read showed yearly billing only. The monthly rate sits behind the page's Monthly toggle and was not visible in the text that could be read; the annual total is not stated either. The page says yearly billing is \"Up to 51% Off\" without showing the monthly prices it is measured against.",
      "The Creator card lists 10h subtitles and 20h Clips from long videos a month. The FAQ on the same page says all paid plans include unlimited subtitle generation, subject to a fair use limit of 50 hours per month.",
      "The Clips help article says Creator, Pro, Studio and Enterprise have unlimited access to Clips, and that the free plan can try it once per account. The pricing page lists 20h a month for Creator and unlimited for Pro, and does not list a Studio plan.",
      "The Clips tool needs between 1 minute and 3 hours of speech in the file; the video itself can be longer. It cannot be used on videos already in the account library or on exported versions of a project, and it cannot import a YouTube link: the file has to be uploaded.",
      "Clips are designed for short clips, mainly a minute or shorter. For longer clips VEED suggests trimming in the editor. The maximum clip length is set before generating.",
      "AI credits refresh at renewal and do not carry over. Moving to a higher credit allowance works like a subscription upgrade; the help centre says upgrading resets the billing period. Translation minutes do not roll over.",
      "Plans are charged per seat: the plan price is multiplied by the number of editors in the workspace, and you are charged when you invite a user. Cancelling turns off auto-renewal and keeps access until the end of the billing cycle; the help centre says cancelling does not refund the current period.",
      "Prices are listed in your local currency if available, and in USD if not.",
      "Caption file export in SRT or VTT is not stated on the pricing page.",
    ],
    differs: [
      "Zybble sells one-time credit packs; VEED sells a per-seat subscription with monthly and annual billing.",
      "Zybble's credits do not expire; VEED's AI credits, subtitle and Clips hours and translation minutes refresh with the billing cycle.",
      "VEED is an editor with stock media, brand kits, voice clones and an AI editing agent; Zybble returns clips to download and has no editor.",
      "VEED's Clips tool cannot import a YouTube link and needs the file uploaded; Zybble takes an uploaded video file in MP4, MOV, WebM or MKV up to 5 GB, or a YouTube, TikTok or Twitch link to a video you own, or a direct link to a video file.",
      "Zybble returns SRT and VTT with every clip; caption file export is not stated on VEED's pricing page.",
      "Zybble exports at 1080p; VEED lists 4K Ultra HD exports on Pro.",
      "Zybble has one account and no seats; VEED charges per editor seat.",
      "Zybble has no free tier; VEED has a free plan, and its Clips tool can be tried once per account on it.",
      "VEED's AI credits pay for generated talking videos, video assets and agent usage; Zybble's credits pay for processing a source video into clips.",
      "Zybble's clips run from 10 to 90 seconds; VEED's Clips are designed mainly for clips of a minute or shorter.",
    ],
    sources: [
      {
        label: "VEED: how to use the Clips feature",
        url: "https://support.veed.io/en/articles/11652474-how-to-use-our-clips-feature",
      },
      {
        label: "VEED: how to subscribe and manage your subscription",
        url: "https://support.veed.io/en/articles/11433566-how-to-subscribe-and-manage-your-subscription",
      },
      {
        label: "VEED: VEED AI, an AI video editing agent",
        url: "https://www.veed.io/newsroom/veed-ai-video-editing-agent",
      },
    ],
  },
];

export function competitorBySlug(slug: string): Competitor | undefined {
  return COMPETITORS.find((competitor) => competitor.slug === slug);
}

/** The key Zybble's own cells use in the comparison table. */
export const ZYBBLE_KEY = "zybble";

/**
 * How many products the comparison table holds: Zybble plus every competitor.
 *
 * Headings spell the number out, so it is derived here rather than written
 * into the copy — a ninth competitor cannot leave "Eight tools" behind.
 */
export const COMPARISON_TOOL_COUNT = COMPETITORS.length + 1;

const COUNT_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
] as const;

/** The count in words, lower case ("nine"), for use mid-sentence. */
export const COMPARISON_TOOL_COUNT_WORD =
  COUNT_WORDS[COMPARISON_TOOL_COUNT] ?? String(COMPARISON_TOOL_COUNT);

/** The count in words, capitalised ("Nine"), for use at the start of a heading. */
export const COMPARISON_TOOL_COUNT_LABEL =
  COMPARISON_TOOL_COUNT_WORD.charAt(0).toUpperCase() + COMPARISON_TOOL_COUNT_WORD.slice(1);

/**
 * A neutral, side-by-side table of the facts that decide the choice.
 *
 * Rows are phrased so the same cell type works for every product, and each
 * row's cells are keyed by competitor slug (plus `ZYBBLE_KEY`), so adding a
 * competitor is a matter of adding a record and a column's worth of cells —
 * the hub renders whatever is here and never names a vendor itself.
 */
export const COMPARISON_ROWS: Array<{
  label: string;
  cells: Record<string, string>;
}> = [
  {
    label: "How you pay",
    cells: {
      [ZYBBLE_KEY]: "One-time pack",
      "opusclip-alternative": "Monthly or yearly subscription",
      "klap-alternative": "Monthly or yearly subscription",
      "vizard-alternative": "Monthly or yearly subscription",
      "2short-ai-alternative": "Monthly subscription",
      "descript-alternative": "Monthly or annual subscription, per person",
      "riverside-alternative": "Monthly or annual subscription",
      "submagic-alternative": "Monthly or annual subscription, per member",
      "veed-alternative": "Monthly or annual subscription, per user",
    },
  },
  {
    label: "What a unit buys",
    cells: {
      [ZYBBLE_KEY]: "1 started minute of source",
      "opusclip-alternative": "1 minute of source",
      "klap-alternative": "1 generated short",
      "vizard-alternative": "1 minute uploaded",
      "2short-ai-alternative": "1 hour of AI video analysis",
      "descript-alternative": "1 media hour, plus AI credits for AI tools",
      "riverside-alternative": "Recording is unlimited; track downloads are metered in hours",
      "submagic-alternative": "1 credit: 3 for an upload, 8 for a Magic Clips run",
      "veed-alternative": "AI credits for generation; hours for subtitles and Clips",
    },
  },
  {
    label: "Free tier",
    cells: {
      [ZYBBLE_KEY]: "None",
      "opusclip-alternative": "60 credits a month, watermarked",
      "klap-alternative": "One video, preview and edit only",
      "vizard-alternative": "60 credits a month, 720p",
      "2short-ai-alternative": "30 minutes of analysis a month (15 in the page's banner)",
      "descript-alternative": "1 media hour a month, 100 one-time AI credits, watermarked",
      "riverside-alternative": "14-day trial; no free plan listed",
      "submagic-alternative": "15 credits; the vendor's pages disagree on monthly or one-time",
      "veed-alternative": "Free plan; Clips can be tried once per account",
    },
  },
  {
    label: "Lowest paid price",
    cells: {
      [ZYBBLE_KEY]: "$9 once",
      "opusclip-alternative": "$15 a month",
      "klap-alternative": "$14.50 a month billed yearly",
      "vizard-alternative": "$14.50 a month billed yearly",
      "2short-ai-alternative": "$9.90 a month",
      "descript-alternative": "$16 a month billed annually",
      "riverside-alternative": "$24 a month billed $288 annually",
      "submagic-alternative": "$12 a month billed $144 a year",
      "veed-alternative": "$12 a month billed yearly",
    },
  },
  {
    label: "Unused allowance",
    cells: {
      [ZYBBLE_KEY]: "Kept; credits do not expire",
      "opusclip-alternative": "Monthly credits listed as lasting 60 days",
      "klap-alternative": "Does not roll over",
      "vizard-alternative": "Rolls over 2 months on paid plans",
      "2short-ai-alternative": "Not stated on the official pricing page",
      "descript-alternative": "Does not roll over; top-ups last 12 months",
      "riverside-alternative": "Track-download hours reset each billing cycle",
      "submagic-alternative": "Not stated for paid plans; free credits do not roll over",
      "veed-alternative": "Credits and minutes do not carry over",
    },
  },
  {
    label: "Publishing and scheduling",
    cells: {
      [ZYBBLE_KEY]: "Not included",
      "opusclip-alternative": "Scheduler on paid plans",
      "klap-alternative": "Included on every plan",
      "vizard-alternative": "Included on paid plans",
      "2short-ai-alternative": "Not stated on the official pricing page",
      "descript-alternative": "Shareable web pages; no social scheduler stated",
      "riverside-alternative": "Publishing to platforms; scheduling from Grow",
      "submagic-alternative": "Publishing and analytics from Pro",
      "veed-alternative": "Not stated on the official pricing page",
    },
  },
  {
    label: "Caption files",
    cells: {
      [ZYBBLE_KEY]: "SRT and VTT with every clip",
      "opusclip-alternative": "Not stated in the plan cards",
      "klap-alternative": "Not stated in the plan cards",
      "vizard-alternative": "Transcripts listed as a paid feature",
      "2short-ai-alternative": "Not stated on the official pricing page",
      "descript-alternative": "Not stated on the official pricing page",
      "riverside-alternative": "Transcript download; SRT and VTT not stated",
      "submagic-alternative": "Not stated on the official pricing page",
      "veed-alternative": "Not stated on the official pricing page",
    },
  },
  {
    label: "Team seats",
    cells: {
      [ZYBBLE_KEY]: "None",
      "opusclip-alternative": "2 seats on Pro",
      "klap-alternative": "Not stated in the plan cards",
      "vizard-alternative": "$5 a month per extra seat on Business",
      "2short-ai-alternative": "Not stated on the official pricing page",
      "descript-alternative": "1 seat; up to 3 on Creator and 5 on Business",
      "riverside-alternative": "1 seat; an extra editor seat as a paid add-on",
      "submagic-alternative": "Priced per member",
      "veed-alternative": "Charged per seat",
    },
  },
];
