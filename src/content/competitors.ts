/**
 * Competitor reference data.
 *
 * HOW THIS WAS COMPILED — read before editing.
 *
 * Every figure below was gathered on 1 December 2026 from each vendor's own
 * public pricing page plus recent independent write-ups that cite those pages
 * with their own verification dates. Nothing here is estimated, inferred from
 * a competitor's marketing claims, or invented.
 *
 * What this is NOT: Zybble has not purchased, benchmarked or stress-tested any
 * of these products. The comparison covers published pricing, published
 * billing units and published capabilities — not output quality, which is
 * subjective and would need a controlled test to claim anything about.
 *
 * Pricing in this category changes often. Klap's billing unit, for example,
 * has already shifted between "clips per month" and "uploaded minutes per
 * month" during 2026. Re-verify every entry on the review schedule below and
 * update `verifiedOn`. A stale comparison table is worse than no page.
 */

export const COMPETITOR_VERIFIED_ON = "1 December 2026";
export const COMPETITOR_REVIEW_CADENCE_MONTHS = 6;

export type PlanRow = {
  name: string;
  /** Headline month-to-month price, or null where none is published. */
  monthlyUsd: number | null;
  /** Effective monthly price on annual billing, where offered. */
  annualMonthlyUsd: number | null;
  /** Total annual commitment, where offered. */
  annualTotalUsd: number | null;
  allowance: string;
  notes: string;
};

export type Competitor = {
  slug: string;
  name: string;
  site: string;
  /** One honest sentence about what the product is. */
  summary: string;
  billingModel: string;
  /** The unit the vendor meters, stated in their own terms. */
  meteringUnit: string;
  freeOffer: string;
  plans: PlanRow[];
  /** Capabilities the vendor publicly advertises. */
  capabilities: string[];
  /** Genuine strengths. No faint praise. */
  strengths: string[];
  /**
   * Genuine limitations, each one a published fact or a structural
   * consequence of the pricing model — never an invented weakness.
   */
  limitations: string[];
  bestFor: string[];
  /** Why someone might reasonably pick Zybble instead. */
  zybbleFitsWhen: string[];
  /** Why someone might reasonably stay with them. */
  stayWhen: string[];
  /**
   * Editorial written specifically for this competitor. Deliberately not
   * generated from a shared sentence pattern — a set of comparison pages that
   * differ only by a swapped product name is the thin-content failure mode
   * these pages exist to avoid.
   */
  narrative: {
    /** Honest reading of why someone searches "<product> alternative". */
    whySearching: string[];
    /** Two or three paragraphs of genuine assessment. */
    verdict: string[];
    /** Practical notes on moving across, if someone decides to. */
    switching: string[];
  };
  sources: Array<{ label: string; url: string }>;
};

export const COMPETITORS: Competitor[] = [
  {
    slug: "opusclip",
    name: "OpusClip",
    site: "https://www.opus.pro",
    summary:
      "The most established tool in the category. It imports a long video, scores candidate moments, cuts vertical clips with animated captions, and can publish or schedule them to social platforms.",
    billingModel: "Monthly or annual subscription, with a permanent free tier.",
    meteringUnit:
      "1 credit = 1 minute of source video imported, however many clips come out of it.",
    freeOffer:
      "Free plan: 60 credits a month. Exports carry a watermark on animated caption templates, are capped at 1080p, and must be downloaded within 3 days.",
    plans: [
      {
        name: "Free",
        monthlyUsd: 0,
        annualMonthlyUsd: null,
        annualTotalUsd: null,
        allowance: "60 credits / month",
        notes: "Watermarked, 1080p cap, 3-day export window, 9:16 only",
      },
      {
        name: "Starter",
        monthlyUsd: 15,
        annualMonthlyUsd: null,
        annualTotalUsd: null,
        allowance: "150 credits / month",
        notes: "Monthly billing only — no annual discount on this tier",
      },
      {
        name: "Pro",
        monthlyUsd: 29,
        annualMonthlyUsd: 14.5,
        annualTotalUsd: 174,
        allowance: "300 credits / month per pack",
        notes: "2 seats per pack, scheduler, B-roll, NLE export, limited API",
      },
      {
        name: "Business",
        monthlyUsd: null,
        annualMonthlyUsd: null,
        annualTotalUsd: null,
        allowance: "Custom",
        notes: "Quoted by sales; adds SSO, API and priority processing",
      },
    ],
    capabilities: [
      "AI clip selection with a virality score",
      "Animated captions in a wide range of languages",
      "Active-speaker reframing to vertical",
      "In-browser editor and timeline trimming",
      "AI B-roll (Pro)",
      "Posting to YouTube Shorts, TikTok and Instagram (Starter+)",
      "Scheduling across more platforms (Pro)",
      "Export to Premiere Pro and DaVinci Resolve (Pro)",
    ],
    strengths: [
      "The deepest feature set of the three, and the most widely used — there is a large body of public tutorials and community discussion to draw on.",
      "A genuinely usable permanent free tier at 60 source minutes a month, which is enough to judge clip quality on your own footage before paying anything.",
      "Publishing and scheduling are built in, so clipping and distribution live in one tool.",
      "Timeline export to Premiere Pro and DaVinci Resolve on Pro, which matters if clips go to an editor for finishing.",
    ],
    limitations: [
      "Subscription only. If you skip a month of recording you still pay, and stopping means losing access.",
      "Metered on source minutes, so a two-hour recording costs the same whether you keep one clip or twelve.",
      "The Starter tier is month-to-month only, so the annual discount is unavailable at the entry price.",
      "Credits expire: monthly-plan credits after 60 days, annual-plan credits after 12 months.",
      "Free-tier exports must be downloaded within 3 days and carry a watermark on animated caption templates.",
    ],
    bestFor: [
      "Creators who want clipping and social scheduling in a single subscription",
      "Teams that need seats, B-roll and NLE handoff",
      "Anyone who wants to evaluate a clipper properly before paying",
    ],
    zybbleFitsWhen: [
      "You record irregularly and resent paying in the months you publish nothing",
      "You already have a scheduling tool and do not want to pay for another",
      "You want every feature available at the lowest price point rather than tiered",
    ],
    stayWhen: [
      "You publish constantly and the subscription maths works out cheaper",
      "Scheduling, B-roll or NLE export are part of your workflow",
      "You need a free tier to keep experimenting at zero cost",
    ],
    narrative: {
      whySearching: [
        "The jump from Starter to Pro nearly doubles the bill, and Starter has no annual option — so the moment you need more than 150 source minutes a month, the price roughly doubles.",
        "Credits are metered on source minutes, which punishes long recordings. A two-hour panel costs 120 credits whether you keep one clip or ten.",
        "Credit expiry catches people out: monthly-plan credits lapse after 60 days, so a quiet month loses what you already paid for.",
        "The subscription keeps charging in months where nothing is recorded.",
      ],
      verdict: [
        "OpusClip is the most complete product in this category and the fairest thing we can say is that most people evaluating it should probably buy it. The free tier is genuinely usable, the editor is good, and having clipping and scheduling in one subscription removes a tool from the stack rather than adding one.",
        "The case for Zybble instead is narrow and specific: it is about the billing shape, not the feature list. If your recording is irregular, OpusClip's subscription charges your quiet months at the same rate as your busy ones and expires credits you already paid for. Zybble's credits sit on the account until you use them, and a month with no recording costs nothing.",
        "If that does not describe you, OpusClip is very likely the better tool and we would rather say that here than have you find out after a purchase.",
      ],
      switching: [
        "There is nothing to migrate. Clips are files; neither product holds anything you need to move.",
        "Check what you actually used over the last three months before switching — if it was consistently above 150 source minutes, OpusClip Pro on annual billing is hard to beat on price alone.",
        "Zybble has no scheduler. If you publish from OpusClip today, you will need somewhere else to publish from.",
      ],
    },
    sources: [
      { label: "OpusClip pricing page", url: "https://www.opus.pro/pricing" },
      {
        label: "OpusClip help centre — plans and credits",
        url: "https://help.opus.pro/docs/article/plans-and-credits",
      },
    ],
  },
  {
    slug: "klap",
    name: "Klap",
    site: "https://klap.app",
    summary:
      "An AI clipper that meters by the clips you generate rather than the minutes you upload, with layout-aware reframing, scheduling, analytics and a public REST API.",
    billingModel:
      "Monthly or annual subscription. Annual billing is advertised at roughly half the monthly rate.",
    meteringUnit:
      "Clips per month, per Klap's published pricing page. Note that this unit has changed during 2026 — some tiers were previously shown as uploaded minutes — so confirm the current terms before relying on it.",
    freeOffer:
      "A free trial covering one video. You can preview and edit the clips, but downloading or posting them requires a paid plan.",
    plans: [
      {
        name: "Basic",
        monthlyUsd: 29,
        annualMonthlyUsd: 14.5,
        annualTotalUsd: 174,
        allowance: "100 clips / month",
        notes: "Positioned for individuals",
      },
      {
        name: "Pro",
        monthlyUsd: 79,
        annualMonthlyUsd: 39.5,
        annualTotalUsd: 474,
        allowance: "300 clips / month",
        notes: "Positioned for professionals",
      },
      {
        name: "Pro+",
        monthlyUsd: 189,
        annualMonthlyUsd: 94.5,
        annualTotalUsd: 1134,
        allowance: "1,000 clips / month",
        notes: "Positioned for teams",
      },
    ],
    capabilities: [
      "AI clip selection with a virality score",
      "AI Reframe 2 — picks a layout such as split screen or screencast",
      "Automatic captions across a wide range of languages",
      "Brand presets",
      "Publishing and scheduling to TikTok, YouTube, Instagram and LinkedIn",
      "Analytics on published clips",
      "Public REST API priced per operation",
    ],
    limitations: [
      "No ongoing free tier — one trial video, and downloading or posting anything requires a paid plan.",
      "The highest month-to-month entry price of the three at $29, and the advertised saving requires a twelve-month commitment.",
      "The billing unit has changed during 2026, which makes long-term cost planning harder than a stable unit would.",
      "API usage is billed separately from plan allowances, so an automated workflow is a second line item.",
    ],
    strengths: [
      "Metering by generated clips rather than source minutes is genuinely better value if you feed in very long recordings and only want a handful of clips.",
      "Reframe 2 picking a layout per scene — split screen, screencast — handles multi-speaker and screen-share footage more gracefully than a single pan-and-scan crop.",
      "A documented public REST API with per-operation pricing, which none of the others match at this price point.",
      "Unlimited connected social accounts on every plan.",
    ],
    bestFor: [
      "Podcasters cutting a small number of clips from very long episodes",
      "Teams automating clip production through an API",
      "Anyone working with screen-share or multi-camera source footage",
    ],
    zybbleFitsWhen: [
      "You want to try a paid product without committing to a year for the real price",
      "Your volume is low enough that a $29/month floor is poor value",
      "You do not need publishing, scheduling or analytics",
    ],
    stayWhen: [
      "You need the API or the scheduling and analytics stack",
      "Your source videos are long and you want few clips from each",
      "Layout-aware reframing materially improves your footage",
    ],
    narrative: {
      whySearching: [
        "There is no ongoing free tier. One trial video, and downloading or posting anything at all requires a paid plan — so evaluating it properly means paying first.",
        "At $29 month to month it has the highest entry price of the three, and the advertised half-price rate needs a twelve-month commitment.",
        "The billing unit changed during 2026, which makes it harder to plan a budget around than a stable meter would.",
        "API usage is billed separately from the plan allowance, so automating is a second, variable line item.",
      ],
      verdict: [
        "Klap's clip-based metering is genuinely the best-designed pricing in this group for one specific case: very long source recordings that you only want a few clips from. Everyone else charges by the minute you upload, which means a three-hour stream costs the same whether you keep two clips or twenty. Klap charges for what you take out.",
        "It also has the best automation story here — a documented REST API with transparent per-operation pricing is something neither of the other two matches at this price point, and Reframe 2 handles screen-share and multi-camera footage more gracefully than a single speaker crop.",
        "Where Zybble differs is the commitment. Klap asks for $29 a month, or a year up front for the real price, before you can download a single clip. Zybble asks $9 once. For someone who wants to find out whether automatic clipping works on their footage at all, that is a materially different risk.",
      ],
      switching: [
        "Export anything you still need from Klap first — clips are stored in your account, not on your machine.",
        "If you are using the Klap API in a pipeline, Zybble has no equivalent and will not for the foreseeable future. That is a hard blocker, not an inconvenience.",
        "Klap's scheduling and analytics have no Zybble counterpart. Plan where publishing moves to before you cancel anything.",
      ],
    },
    sources: [
      { label: "Klap pricing page", url: "https://klap.app/pricing" },
      { label: "Klap API documentation", url: "https://docs.klap.app" },
    ],
  },
  {
    slug: "vizard",
    name: "Vizard",
    site: "https://vizard.ai",
    summary:
      "An AI clipper built around a transcript-based editor, with the most generous evaluation tier in the category and native scheduling to a large number of connected accounts.",
    billingModel:
      "Monthly or annual subscription, with a permanent free tier. Annual billing is roughly half the monthly rate.",
    meteringUnit:
      "1 credit = 1 minute of video uploaded, however many clips you export from it.",
    freeOffer:
      "Free plan: 60 credits a month with the full clipping pipeline and the browser editor. Exports are 720p with a watermark, capped at 10 minutes, and projects are deleted after 3 days.",
    plans: [
      {
        name: "Free",
        monthlyUsd: 0,
        annualMonthlyUsd: null,
        annualTotalUsd: null,
        allowance: "60 credits / month",
        notes: "720p + watermark, 10-min export cap, 1 social account, 3-day storage",
      },
      {
        name: "Creator",
        monthlyUsd: 29,
        annualMonthlyUsd: 14.5,
        annualTotalUsd: 174,
        allowance: "From 600 credits / month",
        notes: "Up to 4K, no watermark, 6 social accounts, scheduling, API",
      },
      {
        name: "Business",
        monthlyUsd: 39,
        annualMonthlyUsd: 19.5,
        annualTotalUsd: 234,
        allowance: "From 600 credits / month",
        notes: "Shared workspace, team seats, 20 social accounts, brand kit, AI B-roll",
      },
    ],
    capabilities: [
      "AI clip selection with a score and a stated reason",
      "Transcript-based editing — trim the video by editing the text",
      "Automatic captions with translation across many languages",
      "Speaker tracking and split-screen layouts",
      "Silence and filler removal",
      "Up to 4K export on paid plans",
      "Scheduling and publishing to connected accounts",
      "REST API on all plans, including Free",
    ],
    strengths: [
      "The most useful free tier for evaluation: 60 source minutes a month through the full pipeline, which is enough to judge clip selection on real footage.",
      "The transcript editor is the best fit in this category if you want to review and adjust every clip rather than accept what the model produced.",
      "4K export on paid plans, above the 1080p ceiling several rivals impose.",
      "API access on every plan, free tier included.",
    ],
    limitations: [
      "Month-to-month billing costs roughly double the annual rate, so the headline price is only available with a year's commitment.",
      "The free tier is capped at 720p with a watermark, a 10-minute export limit and 3-day storage, so it is strictly an evaluation tier.",
      "Metered on uploaded minutes, so raw stream length is what you pay for — trimming dead air before upload matters.",
      "The interface is built around team workflows, which is more surface area than a solo creator needs.",
    ],
    bestFor: [
      "People who want to hand-edit every clip through a transcript",
      "Teams needing shared workspaces and many connected accounts",
      "Anyone who wants to test clip quality thoroughly before paying",
    ],
    zybbleFitsWhen: [
      "You want the model to do the work and do not want to sit in an editor",
      "You would rather buy credits once than hold an annual subscription",
      "You do not need scheduling, team seats or 4K",
    ],
    stayWhen: [
      "Transcript editing is central to how you work",
      "You need 4K, translation or native scheduling",
      "You want to keep evaluating at zero cost indefinitely",
    ],
    narrative: {
      whySearching: [
        "Month-to-month billing costs roughly double the annual rate, so the advertised price is only real if you commit for a year.",
        "The free tier is an evaluation tier, not a working one: 720p, a watermark, a 10-minute export cap and three-day storage.",
        "The product is built around a transcript editor, which is overhead if you did not want to edit every clip by hand.",
        "Metering on uploaded minutes means raw stream length is what you pay for, including the dead air at the start.",
      ],
      verdict: [
        "Vizard has the most useful free tier in this category by some distance — sixty source minutes a month through the full pipeline is enough to judge clip selection on your own footage without paying anything. Anyone evaluating clippers should run a recording through it before deciding anything, including before deciding about Zybble.",
        "Its transcript editor is also the real thing rather than a checkbox feature. If your workflow is to review and adjust every clip, editing video by editing text is a genuinely better interface than a timeline, and Zybble has nothing comparable.",
        "Zybble is the opposite bet: that you do not want to open an editor at all, and that you would rather buy credits once than hold a subscription. Those are two different products for two different working styles, and the transcript editor is the clearest fork in the road between them.",
      ],
      switching: [
        "Download anything you want to keep — Vizard's free-tier projects are removed after three days and paid storage ends with the subscription.",
        "If you rely on 4K export, caption translation or scheduling to several accounts, Zybble does not offer any of them.",
        "Vizard's free tier costs nothing to keep. There is no reason to cancel it while you test an alternative.",
      ],
    },
    sources: [
      { label: "Vizard pricing page", url: "https://vizard.ai/pricing" },
    ],
  },
];

export function getCompetitor(slug: string): Competitor | undefined {
  return COMPETITORS.find((competitor) => competitor.slug === slug);
}

/**
 * How Zybble actually stacks up, stated once and reused.
 *
 * `zybble` values are written against what Zybble will do once the processing
 * backend ships, and `status` records whether that is live today. Nothing is
 * described as available when it is not.
 */
export type ComparisonRow = {
  label: string;
  zybble: string;
  status: "available" | "planned" | "not-offered";
  values: Record<string, string>;
};

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    label: "Billing model",
    zybble: "One-time credit packs. No subscription, no renewal.",
    status: "available",
    values: {
      opusclip: "Monthly or annual subscription",
      klap: "Monthly or annual subscription",
      vizard: "Monthly or annual subscription",
    },
  },
  {
    label: "Entry price",
    zybble: "$9 once (100 credits)",
    status: "available",
    values: {
      opusclip: "$0 free tier, then $15/month",
      klap: "$29/month, or $14.50/month billed yearly",
      vizard: "$0 free tier, then $29/month ($14.50 billed yearly)",
    },
  },
  {
    label: "Free tier",
    zybble: "None. The smallest pack is $9.",
    status: "not-offered",
    values: {
      opusclip: "60 credits/month, watermarked, 3-day exports",
      klap: "One trial video; downloads need a paid plan",
      vizard: "60 credits/month, 720p, watermarked, 3-day storage",
    },
  },
  {
    label: "What you are metered on",
    zybble: "Credits, deducted per job based on source length and clips",
    status: "available",
    values: {
      opusclip: "Minutes of source video imported",
      klap: "Clips generated (unit changed during 2026)",
      vizard: "Minutes of video uploaded",
    },
  },
  {
    label: "Feature tiers",
    zybble: "None. Every pack unlocks the entire product.",
    status: "available",
    values: {
      opusclip: "Yes — editor, ratios, scheduler and seats gated by tier",
      klap: "No feature gating; tiers differ by clip volume",
      vizard: "Yes — resolution, accounts and team features gated by tier",
    },
  },
  {
    label: "AI highlight detection",
    zybble: "Included in every pack",
    status: "planned",
    values: { opusclip: "Yes", klap: "Yes", vizard: "Yes" },
  },
  {
    label: "Automatic captions",
    zybble: "Included in every pack",
    status: "planned",
    values: { opusclip: "Yes", klap: "Yes", vizard: "Yes" },
  },
  {
    label: "Caption customisation",
    zybble: "Supported options, included in every pack",
    status: "planned",
    values: {
      opusclip: "Yes, with animated templates",
      klap: "Yes, with brand presets",
      vizard: "Yes, with translation",
    },
  },
  {
    label: "Reframing to vertical",
    zybble: "Supported ratios, included in every pack",
    status: "planned",
    values: {
      opusclip: "Active-speaker reframing",
      klap: "Reframe 2, layout-aware",
      vizard: "Speaker tracking and split screen",
    },
  },
  {
    label: "Timeline / transcript editor",
    zybble: "No. Preview and basic customisation only.",
    status: "not-offered",
    values: {
      opusclip: "Yes, from Starter",
      klap: "Yes",
      vizard: "Yes — transcript-based, the core of the product",
    },
  },
  {
    label: "Publishing and scheduling",
    zybble: "No. Zybble produces files; you post them.",
    status: "not-offered",
    values: {
      opusclip: "Posting from Starter, scheduling from Pro",
      klap: "Yes, with analytics",
      vizard: "Yes, 6–20 connected accounts",
    },
  },
  {
    label: "Public API",
    zybble: "Not yet",
    status: "not-offered",
    values: {
      opusclip: "Limited on Pro, full on Business",
      klap: "Yes, priced per operation",
      vizard: "Yes, on all plans",
    },
  },
  {
    label: "Export formats",
    zybble: "MP4, plus SRT and VTT where available for the clip",
    status: "planned",
    values: {
      opusclip: "MP4, SRT, Premiere and DaVinci XML on Pro",
      klap: "MP4, up to 4K on Pro",
      vizard: "MP4 up to 4K, TXT and SRT transcripts",
    },
  },
  {
    label: "Unused allowance",
    zybble: "Credits stay on the account; nothing resets monthly",
    status: "available",
    values: {
      opusclip: "Expires after 60 days (monthly) or 12 months (annual)",
      klap: "Monthly allowance; check current terms for rollover",
      vizard: "Monthly allowance",
    },
  },
];
