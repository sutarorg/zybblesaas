/**
 * Editorial copy for the three comparison pages.
 *
 * The facts live in `competitors.ts`; this file holds the prose that
 * interprets them. Each page names the cases where the other tool is the
 * better choice, because a comparison that only argues one way is an
 * advertisement.
 */

import type { Block } from "../articles/types";

export type CompareCopy = {
  slug: string;
  title: string;
  description: string;
  lede: string;
  /** One paragraph after the hero, before the plans table. */
  intro: string;
  /** Shown as a highlighted panel under the hero. */
  shortVersion: string[];
  whenAlternative: string[];
  whenZybble: string[];
  /** A section unique to this comparison. */
  deepDiveTitle: string;
  deepDive: Block[];
  faqs: Array<{ question: string; answer: string }>;
};

export const COMPARE_COPY: CompareCopy[] = [
  {
    slug: "opusclip-alternative",
    title: "OpusClip Alternative: How Zybble Compares",
    description:
      "A factual comparison of Zybble and OpusClip: one-time credit packs versus a monthly allowance, credit expiry, rounding, publishing, and when OpusClip is better.",
    lede: "OpusClip sells a monthly credit allowance with a scheduler and export to editing software. Zybble sells one-time packs that do not expire and stops at the download. This page puts the two side by side with figures from OpusClip's own pricing page.",
    intro:
      "Both products take a long video and return short clips. The differences are in the billing model, what happens to unused credits, and whether the tool posts for you. Everything below was read from the vendor's pricing and help pages on the date shown; check the source before you decide.",
    shortVersion: [
      "OpusClip: a subscription with a monthly credit allowance, a free tier that watermarks, a scheduler on paid plans, and export to Premiere and DaVinci on Pro.",
      "Zybble: one-time packs from $9, credits that do not expire, no free tier, and no publishing or scheduling.",
      "Choose OpusClip if you want the tool to schedule posts or you need a free tier. Choose Zybble if your usage comes in bursts and you would rather not have a monthly bill.",
    ],
    whenAlternative: [
      "You want the tool to publish or schedule posts. OpusClip has a scheduler on its paid plans; Zybble does not publish at all.",
      "You need a free tier to try the product properly. OpusClip's free plan gives 60 credits a month with a watermark.",
      "You want to finish the clip in editing software. OpusClip's Pro plan exports to Premiere and DaVinci.",
      "You work in a small team. OpusClip's Pro plan includes two seats; Zybble has no seats.",
      "You process video every week, all year. A subscription is predictable, and the price difference is small at that volume.",
    ],
    whenZybble: [
      "Your usage comes in bursts — a season of episodes, a back catalogue, a client's quarterly webinar — with quiet months in between.",
      "You do not want a recurring bill. A Zybble pack is bought once, and nothing renews.",
      "You want unused credits to stay. Zybble's credits do not expire; OpusClip's monthly credits are listed as lasting 60 days.",
      "You generate many clips and choose the best. Zybble charges on the source length, so twenty clips cost the same as three.",
      "You would rather not give a third party access to your social accounts. Zybble never connects to them.",
    ],
    deepDiveTitle: "The 60-day credit window, and what it means",
    deepDive: [
      {
        type: "p",
        text: "OpusClip's help pages state that credits from a monthly plan last 60 days. That is a different model from both a hard monthly reset and a never-expiring balance: a credit earned in January is available until roughly the end of March, which softens the end-of-month cliff but does not remove it.",
      },
      {
        type: "p",
        text: "For a steady user who spends the allowance each month, the difference is theoretical. For a bursty user — two months of heavy processing, then four quiet ones — it is the whole cost. The [cost guide](/blog/ai-video-repurposing-cost-guide) works through a six-month example for both patterns.",
      },
      {
        type: "table",
        caption: "Unused credits under each model",
        columns: ["Pattern", "Monthly reset", "60-day window", "No expiry (Zybble)"],
        rows: [
          ["Steady use every month", "No loss", "No loss", "No loss"],
          ["Heavy for 2 months, then idle", "4 months of allowance lost", "Most of the idle-period allowance lost", "Nothing lost"],
          ["Back catalogue in one month", "Bounded by the allowance", "Bounded by the allowance", "Bounded only by the balance you buy"],
        ],
      },
      {
        type: "callout",
        title: "Rounding goes the other way",
        text: "OpusClip rounds partial minutes down, so a 61-second video costs 1 credit. Zybble rounds started minutes up, so the same video costs 2. Over a single video that is a one-credit difference; over a batch of short clips it adds up, and it is worth knowing which way each tool rounds.",
      },
    ],
    faqs: [
      {
        question: "Does Zybble do everything OpusClip does?",
        answer:
          "No. Zybble does not publish, schedule, export to editing software, or offer a free tier, and it has no team seats. It does the clipping, framing, captioning and export, and it charges once rather than monthly.",
      },
      {
        question: "Can I import a YouTube link in both?",
        answer:
          "Zybble accepts a YouTube, TikTok or Twitch link to a video you own, or a direct link to a video file. Check OpusClip's current import options on its own site.",
      },
      {
        question: "Which is cheaper for 60 minutes of video a month?",
        answer:
          "Zybble's Starter pack is $9 once for 100 credits, so a steady 60 minutes a month uses about 60 credits a month and the pack lasts roughly a month and a half. OpusClip's free tier covers 60 credits a month with a watermark, and its Starter plan is $15 a month. Over a year the one-time pack is far cheaper; over a single month with a watermark-free requirement, OpusClip's Starter is the lower cash outlay.",
      },
      {
        question: "Are the prices on this page current?",
        answer:
          "They were read from the vendor's pricing page on the date shown on this page. Vendors change prices and regional tiers without notice, so check the source before deciding.",
      },
    ],
  },
  {
    slug: "klap-alternative",
    title: "Klap Alternative: How Zybble Compares",
    description:
      "A factual comparison of Zybble and Klap: per-minute credits versus per-clip billing, publishing to five platforms, virality score, and when Klap is better.",
    lede: "Klap bills by the number of shorts produced and publishes to five social platforms on every plan. Zybble bills by the minute of source and stops at the download. This page compares the two with figures from Klap's own pricing page.",
    intro:
      "The two products make opposite bets about what to charge for. Klap counts outputs, so a long source that yields a few clips is cheap and a short source that yields many is expensive. Zybble counts inputs, so the cost is known before the job starts and asking for more clips is free. Everything below was read from the vendor's pricing page on the date shown.",
    shortVersion: [
      "Klap: a subscription with a monthly clip allowance, a one-video free trial, publishing to TikTok, YouTube, Instagram, LinkedIn and Facebook on every plan, a virality score, an editor with b-roll and hook titles, and no watermark.",
      "Zybble: one-time packs from $9, credits that do not expire, per-minute billing, and no publishing, virality score or in-app editor.",
      "Choose Klap if you want the tool to post for you, or if you generate exactly the clips you will publish. Choose Zybble if you generate many clips and choose the best.",
    ],
    whenAlternative: [
      "You want the tool to publish. Klap posts to five platforms on every plan, with unlimited social accounts and analytics.",
      "You want a virality score or an in-app editor with b-roll and hook titles. Zybble has neither.",
      "You generate only the clips you will post. Per-clip billing rewards precision; a ten-minute source that yields two clips uses two clips' worth of allowance.",
      "You need a free trial. Klap's trial processes one video with no card, for preview and editing.",
      "You work in many languages. Klap lists 99+ languages; Zybble supports nine plus automatic detection.",
    ],
    whenZybble: [
      "You generate more clips than you post. Zybble charges on the source length, so twenty clips cost the same as three.",
      "You want to know the cost before the job starts. A 42-minute recording is 42 credits, whatever comes back.",
      "You do not want a recurring bill or an allowance that resets. Klap's unused clips do not roll over; Zybble's credits do not expire.",
      "You would rather not connect your social accounts to a third party. Zybble never asks for access.",
      "You want caption files with every clip. Zybble returns SRT and VTT alongside the MP4.",
    ],
    deepDiveTitle: "Per-clip billing, worked through",
    deepDive: [
      {
        type: "p",
        text: "Klap's entry plan includes 100 clips a month, and each generated short counts as one clip. The length of the source does not consume the plan. That makes the cost depend on how many clips you generate, not on how much video you process.",
      },
      {
        type: "table",
        caption: "The same recordings under per-clip and per-minute billing",
        columns: ["Workload", "Zybble (per minute)", "Klap (per clip)"],
        rows: [
          ["One 60-minute episode, 5 clips", "60 credits", "5 clips"],
          ["One 60-minute episode, 20 clips", "60 credits", "20 clips"],
          ["Six 10-minute videos, 3 clips each", "60 credits", "18 clips"],
          ["Ten 6-minute videos, 10 clips each", "60 credits", "100 clips"],
        ],
      },
      {
        type: "p",
        text: "The last row is the one that matters. The same 60 minutes of source uses the whole of Klap's entry allowance, because it produced a hundred shorts — while Zybble's cost is unchanged. If your habit is to generate generously and choose, per-minute billing is the better fit. If you generate exactly what you will post, per-clip billing can be cheaper for you.",
      },
      {
        type: "callout",
        title: "What happens to a failed job",
        text: "Klap's pricing page states that failed jobs return clips to the allowance. Zybble releases the whole credit reservation when a job fails, is cancelled, or returns no clips. Both tools avoid charging for output you did not receive; the mechanism differs because the unit differs.",
      },
    ],
    faqs: [
      {
        question: "Is Klap or Zybble cheaper for a weekly podcast?",
        answer:
          "For four episodes a month of about 45 minutes, Zybble uses about 180 credits, which one Creator pack ($19) covers for more than a month. On Klap, four episodes at ten clips each use 40 of the 100 clips on the entry plan, which is $14.50 a month billed yearly or $29 monthly. The totals are close; the difference is that Zybble's is a one-time purchase and Klap's is a subscription.",
      },
      {
        question: "Does Zybble have a virality score?",
        answer:
          "No. Zybble does not score, rank or predict the performance of a clip. It selects passages that stand on their own; whether they will perform is not something it claims to know.",
      },
      {
        question: "Can I try Klap without paying?",
        answer:
          "Klap's pricing page describes a free trial that processes one video with no card, for preview and editing. Downloads and posting need a paid plan. Zybble has no trial; the smallest pack is $9 for 100 credits.",
      },
      {
        question: "Does Zybble publish to social platforms?",
        answer:
          "No, and that is the main functional difference. Klap publishes to TikTok, YouTube, Instagram, LinkedIn and Facebook on every plan. Zybble returns files for you to post yourself.",
      },
    ],
  },
  {
    slug: "vizard-alternative",
    title: "Vizard Alternative: How Zybble Compares",
    description:
      "A factual comparison of Zybble and Vizard: one-time packs versus a monthly credit allowance with rollover, 4K export, scheduling, and when Vizard is better.",
    lede: "Vizard sells a monthly credit allowance with a free tier, 4K export on paid plans and social scheduling. Zybble sells one-time packs that do not expire and stops at the download. This page compares the two with figures from Vizard's own pricing page.",
    intro:
      "Both products count minutes of uploaded video, so the unit is the same. The differences are the billing model, the export resolution, whether caption files are included, and whether the tool schedules posts. Everything below was read from the vendor's pricing page on the date shown.",
    shortVersion: [
      "Vizard: a subscription with a monthly credit allowance that rolls over for two months on paid plans, a free tier at 720p, 4K export on paid plans, social accounts and scheduling, and transcripts listed as a paid feature.",
      "Zybble: one-time packs from $9, credits that do not expire, 1080p export in four aspect ratios, SRT and VTT with every clip, and no scheduling.",
      "Choose Vizard if you need 4K, a free tier or scheduling. Choose Zybble if you want caption files included, no recurring bill, and credits that never expire.",
    ],
    whenAlternative: [
      "You need 4K export. Vizard lists 4K on its paid plans; Zybble exports at 1080p.",
      "You want a free tier. Vizard's free plan gives 60 credits a month at 720p with a 10-minute export cap.",
      "You want the tool to schedule posts and connect social accounts. Vizard includes both on paid plans.",
      "You need very long uploads. Vizard lists 10-hour and 30 GB uploads on Creator; Zybble accepts up to 48 hours but processes only the first three.",
      "You need subtitle translation. Vizard lists it as a paid feature; Zybble does not translate captions.",
    ],
    whenZybble: [
      "You want caption files without paying extra. Zybble returns SRT and VTT with every clip; Vizard lists transcripts as a paid feature.",
      "You do not want a recurring bill. Vizard's allowance rolls over for two months on paid plans, which is more generous than a hard reset but still expires; Zybble's credits do not.",
      "Your usage is bursty. A pack bought for a busy quarter is still there next year.",
      "You generate many clips and choose. The unit is the same — minutes of source — so the cost does not rise with the clip count.",
      "You prefer that no third party holds your social credentials. Zybble never connects to accounts.",
    ],
    deepDiveTitle: "Rollover, tiers and what they add up to",
    deepDive: [
      {
        type: "p",
        text: "Vizard's paid plans include a credit allowance that rolls over for two months, and the allowance is tiered: the pricing page lists tiers from 600 to 6,200 credits a month in steps of 400, with each step raising the monthly price. That structure suits a team whose volume is stable and known, because the tier can be set once and left alone.",
      },
      {
        type: "table",
        caption: "Allowance behaviour",
        columns: ["", "Vizard", "Zybble"],
        rows: [
          ["Allowance", "600 credits a month on Creator and Business", "Whatever pack you bought"],
          ["Unused credits", "Roll over for 2 months on paid plans", "Do not expire"],
          ["Raising the allowance", "Move to a higher tier at a higher monthly price", "Buy another pack"],
          ["Lowering it", "Move to a lower tier", "Do nothing; there is nothing to lower"],
          ["Cost in a month with no uploads", "The monthly price", "Zero"],
        ],
      },
      {
        type: "callout",
        title: "A note on the source data",
        text: "The full plan-comparison table on Vizard's pricing page was not read in full when these figures were compiled; the plan cards and the visible comparison rows were. Anything marked as a paid feature here is quoted from those rows. Check the vendor's page for the current detail.",
      },
    ],
    faqs: [
      {
        question: "Does Zybble export in 4K?",
        answer:
          "No. Zybble exports at 1080 × 1920, 1080 × 1080, 1080 × 1350 and 1920 × 1080. If you need 4K, Vizard lists it on its paid plans.",
      },
      {
        question: "Are transcripts really a paid feature on Vizard?",
        answer:
          "Vizard's pricing page lists subtitle translation, TXT and SRT transcripts and face tracking as paid features. Zybble includes SRT and VTT caption files with every clip in every pack.",
      },
      {
        question: "Which is cheaper for 120 minutes a month?",
        answer:
          "Vizard's Creator plan is $14.50 a month billed yearly, or $29 monthly, and starts at 600 credits a month — well above 120 minutes. Zybble's cheapest cover for 120 minutes is two Starter packs at $18 once. Over a few months the one-time purchase is cheaper; over a single month the subscription's cash outlay is lower.",
      },
      {
        question: "Do Vizard's unused credits roll over?",
        answer:
          "On paid plans, for two months. Free-plan credits do not roll over. Zybble's credits have no expiry at all.",
      },
    ],
  },
];

export function compareCopy(slug: string): CompareCopy | undefined {
  return COMPARE_COPY.find((copy) => copy.slug === slug);
}

/**
 * Search metadata for each comparison page.
 *
 * Separate from the copy above so the page's own heading and lede stay
 * independent of what goes in the title tag.
 */
export const COMPARE_META: Record<string, { title: string; description: string; keywords: string }> = {
  "klap-alternative": {
    title: "Klap Alternative",
    description:
      "Explore how Zybble compares with Klap in video clipping, credit usage, pricing, AI highlight detection, speaker reframing and short form video exports.",
    keywords:
      "Klap alternative, Klap competitors, Klap pricing, AI clip maker alternative",
  },
  "opusclip-alternative": {
    title: "OpusClip Alternative",
    description:
      "Compare Zybble and OpusClip across pricing, billing models, AI highlight detection, short video generation, captions and content repurposing workflows.",
    keywords:
      "OpusClip alternative, OpusClip competitors, OpusClip pricing, AI video clipping alternative",
  },
  "vizard-alternative": {
    title: "Vizard Alternative",
    description:
      "Compare Zybble and Vizard to understand their pricing, billing models, video clipping workflows, captions and export capabilities.",
    keywords:
      "Vizard alternative, Vizard competitors, Vizard pricing, AI video clipping alternative",
  },
};
