/**
 * Competitor facts for the comparison pages, the cost guide and the tools
 * round-up.
 *
 * Everything here was read from the vendor's own pricing page on the date
 * below. Prices are US list prices and change without notice; the pages that
 * use this data show the verification date and link to the source, so a
 * reader can check it themselves.
 *
 * Rules for editing this file:
 *  - Only facts that appear on the vendor's own page. No third-party summaries.
 *  - Where the vendor's pages disagree, the uncertainty is stated rather than
 *    resolved in our favour.
 *  - No comparative adjectives ("cheaper", "better", "simpler") live here.
 *    The data is neutral; the prose around it may draw a conclusion.
 */

export const COMPETITORS_VERIFIED_ON = "3 December 2026";

export type Competitor = {
  slug: string;
  name: string;
  /** What the product is for, in its own terms. */
  positioning: string;
  pricingUrl: string;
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
};

export const ZYBBLE = {
  name: "Zybble",
  pricingUrl: "/pricing",
  billingModel: "One-time credit packs. No subscription, no renewal.",
  billingUnit: "1 credit per started minute of source video, rounded up. The number of clips does not change the cost.",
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
      "Zybble bills by the minute of source; Klap bills by the number of shorts. A source that yields many clips costs more on Klap and the same on Zybble.",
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
];

export function competitorBySlug(slug: string): Competitor | undefined {
  return COMPETITORS.find((competitor) => competitor.slug === slug);
}

/**
 * A neutral, side-by-side table of the facts that decide the choice.
 * Rows are phrased so the same cell type works for every product.
 */
export const COMPARISON_ROWS: Array<{
  label: string;
  zybble: string;
  opusclip: string;
  klap: string;
  vizard: string;
}> = [
  {
    label: "How you pay",
    zybble: "One-time pack",
    opusclip: "Monthly or yearly subscription",
    klap: "Monthly or yearly subscription",
    vizard: "Monthly or yearly subscription",
  },
  {
    label: "What a unit buys",
    zybble: "1 started minute of source",
    opusclip: "1 minute of source",
    klap: "1 generated short",
    vizard: "1 minute uploaded",
  },
  {
    label: "Free tier",
    zybble: "None",
    opusclip: "60 credits a month, watermarked",
    klap: "One video, preview and edit only",
    vizard: "60 credits a month, 720p",
  },
  {
    label: "Lowest paid price",
    zybble: "$9 once",
    opusclip: "$15 a month",
    klap: "$14.50 a month billed yearly",
    vizard: "$14.50 a month billed yearly",
  },
  {
    label: "Unused allowance",
    zybble: "Kept; credits do not expire",
    opusclip: "Monthly credits listed as lasting 60 days",
    klap: "Does not roll over",
    vizard: "Rolls over 2 months on paid plans",
  },
  {
    label: "Publishing and scheduling",
    zybble: "Not included",
    opusclip: "Scheduler on paid plans",
    klap: "Included on every plan",
    vizard: "Included on paid plans",
  },
  {
    label: "Caption files",
    zybble: "SRT and VTT with every clip",
    opusclip: "Not stated in the plan cards",
    klap: "Not stated in the plan cards",
    vizard: "Transcripts listed as a paid feature",
  },
  {
    label: "Team seats",
    zybble: "None",
    opusclip: "2 seats on Pro",
    klap: "Not stated in the plan cards",
    vizard: "$5 a month per extra seat on Business",
  },
];
