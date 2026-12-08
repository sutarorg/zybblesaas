/**
 * Editorial copy for the comparison pages.
 *
 * The facts live in `competitors.ts`; this file holds the prose that
 * interprets them. Each page names the cases where the other tool is the
 * better choice, because a comparison that only argues one way is an
 * advertisement.
 *
 * Inline links are only rendered inside `deepDive` blocks, which go through
 * `ArticleBody`; the lede, the lists and the FAQ answers are plain text.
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
      "You generate many clips and choose the best. Zybble charges the greater of the source minutes and the clip minutes, so twenty clips from a one-hour standard source cost the same as three.",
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
      "The two products make opposite bets about what to charge for. Klap counts outputs, so a long source that yields a few clips is cheap and a short source that yields many is expensive. Zybble counts minutes — the source, or the clips if they add up to more — so the estimate is shown before the job starts, and asking for more clips from a standard source costs nothing extra unless the clips add up to more than the source. Everything below was read from the vendor's pricing page on the date shown.",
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
      "You generate more clips than you post. Zybble charges the greater of the source minutes and the clip minutes, so twenty clips from a one-hour standard source cost the same as three.",
      "You want to see the estimate before the job starts. A 42-minute standard recording is estimated at 42 credits, and the credits held for the job are released down to what it used.",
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
          ["Ten 6-minute videos, 10 clips each", "60 credits if the clips fit each video; 150 estimated", "100 clips"],
        ],
      },
      {
        type: "p",
        text: "The last row is the one that matters. The same 60 minutes of source uses the whole of Klap's entry allowance, because it produced a hundred shorts — while Zybble charges the source minutes, as long as the clips add up to no more than each video. The estimate shown before a job is the greater of the source minutes and the most the clips could add up to, so those ten jobs are estimated at 15 credits each; the unused part of each hold is released when the job settles. If your habit is to generate generously and choose, per-minute billing is the better fit. If you generate exactly what you will post, per-clip billing can be cheaper for you.",
      },
      {
        type: "callout",
        title: "What happens to a failed job",
        text: "Klap's pricing page states that failed jobs return clips to the allowance. Zybble releases the whole credit reservation when a job fails. Both tools avoid charging for a job that failed; the mechanism differs because the unit differs.",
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
      "You generate many clips and choose. The unit is the same — minutes — and a job is charged the greater of its source minutes and its clip minutes, so for a standard source the cost does not rise with the clip count unless the clips add up to more than the source.",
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
  {
    slug: "2short-ai-alternative",
    title: "2short.ai Alternative: How Zybble Compares",
    description:
      "A factual comparison of Zybble and 2short.ai: one-time credit packs versus a monthly allowance of analysis hours, caption requirements, languages, and when 2short.ai is better.",
    lede: "2short.ai sells a monthly allowance of AI video analysis hours, starting from a free plan, and works from a YouTube link. Zybble sells one-time packs that do not expire and works from an uploaded file or a link to a video you own. This page puts the two side by side with figures from 2short.ai's own pricing page.",
    intro:
      "Both products take a long video and return short clips with captions. The differences are in what the allowance counts, whether the source needs captions already, and what happens to the hours you do not use. Everything below was read from the vendor's pages on the date shown; check the source before you decide.",
    shortVersion: [
      "2short.ai: a monthly subscription from $9.90 with 5 to 50 hours of AI video analysis, a free plan the page describes as 30 minutes a month (15 in its closing banner), face tracking, animated subtitles and brand presets on every plan.",
      "Zybble: one-time packs from $9, credits that do not expire, no free tier, and no publishing or scheduling. It takes an uploaded file or a link to a video you own. Captions are burned in and SRT and VTT files come with every clip.",
      "Choose 2short.ai if your videos are already on YouTube with captions and you want a free plan to start. Choose Zybble if you want a one-time purchase, caption files, or a source that is not a captioned YouTube video.",
    ],
    whenAlternative: [
      "You want to start free. 2short.ai's Starter plan is free and includes full access to every feature; Zybble has no free tier.",
      "Your videos are already on YouTube with captions. 2short.ai's FAQ describes pasting a YouTube link, and says it can only process videos with captions.",
      "You want a predictable monthly allowance in hours. 2short.ai's plans are 5, 15 or 50 hours of AI video analysis a month, and Lite adds imports from Google Drive and public URLs.",
      "You want brand presets with logos and overlays, or advanced cropping tools, on every plan including the free one.",
      "You process video every month and would use the allowance. A subscription is predictable at that volume, and the price difference is small.",
    ],
    whenZybble: [
      "You do not want a recurring bill. A Zybble pack is bought once, and nothing renews.",
      "You want unused credits to stay. Zybble's credits do not expire; whether 2short.ai's unused hours carry over is not stated on its pricing page.",
      "Your source is not a captioned YouTube video — a Zoom recording, a webinar export, a camera file. Zybble takes MP4, MOV, WebM and MKV up to 5 GB, or a YouTube, TikTok or Twitch link to a video you own, and transcribes the speech.",
      "You want caption files with every clip. Zybble returns SRT and VTT alongside the MP4; caption file export is not stated on 2short.ai's pricing page.",
      "You would rather not give a third party access to your social accounts. Zybble never connects to them.",
    ],
    deepDiveTitle: "What an hour of analysis buys, and what the page does not say",
    deepDive: [
      {
        type: "p",
        text: "2short.ai's plans differ in one number: hours of AI video analyzing per month. Lite is 5 hours for $9.90, Pro is 15 hours for $19.90 and Premium is 50 hours for $49.90. The free Starter plan is listed as 30 minutes a month, although the closing banner on the same page says 15 minutes.",
      },
      {
        type: "p",
        text: "The pricing page does not say how those hours are measured. It does not say whether a ten-minute video that yields twenty clips uses ten minutes of analysis or more, and it does not say whether unused hours carry over. Those are the two questions to ask before choosing a plan, because they decide what a quiet month costs. The [cost guide](/blog/ai-video-repurposing-cost-guide) works through a one-time pack against a subscription for both steady and bursty use.",
      },
      {
        type: "table",
        caption: "What each product states, and what it leaves open",
        columns: ["", "2short.ai", "Zybble"],
        rows: [
          ["What the allowance counts", "Hours of AI video analyzing", "Started minutes of source video"],
          ["Unused allowance", "Not stated on the pricing page", "Credits do not expire"],
          ["Free tier", "30 minutes a month (15 in the banner)", "None"],
          ["Where the source comes from", "A YouTube link; Google Drive and public URLs from Lite", "An uploaded MP4, MOV, WebM or MKV, or a YouTube, TikTok or Twitch link to a video you own"],
          ["Exports", "Unlimited and 1080p in the feature list; Lite lists 60 minutes of fast server-side exports", "1080p in four aspect ratios"],
          ["Caption files", "Not stated on the pricing page", "SRT and VTT with every clip"],
        ],
      },
      {
        type: "p",
        text: "Both products take a link, so the difference is what happens next. 2short.ai says it can only process videos with captions, and its allowance is counted in hours of analysis. Zybble transcribes the speech itself and counts started minutes of source. A linked video cannot be measured before the job starts, so Zybble holds the three-hour maximum — 185 credits — and releases the difference when the job settles.",
      },
      {
        type: "callout",
        title: "The export allowance on Lite",
        text: "The feature list describes exports as unlimited, 1080p and watermark-free. The Lite plan lists 60 minutes of fast server-side exports per month, and the page does not say what happens beyond that. If you are choosing Lite and you export a lot, check that before you pay.",
      },
    ],
    faqs: [
      {
        question: "Does Zybble do everything 2short.ai does?",
        answer:
          "No. Zybble does not offer a free plan, brand presets with logos and overlays, or the advanced cropping tools 2short.ai lists. It does the clipping, framing, captioning and export, and it charges once rather than monthly.",
      },
      {
        question: "Does my video need captions before I upload it?",
        answer:
          "2short.ai says it can only process videos with captions, and notes that YouTube auto-generates captions for most videos. Zybble transcribes the speech in the recording: you choose one of nine languages or let it detect the language.",
      },
      {
        question: "Which is cheaper for an hour of video a month?",
        answer:
          "On 2short.ai, Lite is $9.90 a month for 5 hours of analysis. Zybble's Starter pack is $9 once for 100 credits, and an hour of source is 60 credits, so one pack covers about an hour and a half. Over a year the one-time pack is far cheaper; over a single month the cash outlay is about the same.",
      },
      {
        question: "Are the prices on this page current?",
        answer:
          "They were read from the vendor's pricing page on the date shown on this page. Vendors change prices without notice, so check the source before deciding.",
      },
    ],
  },
  {
    slug: "descript-alternative",
    title: "Descript Alternative: How Zybble Compares",
    description:
      "A factual comparison of Zybble and Descript: one-time credit packs versus per-person media hours and AI credits, what Create clips costs, exports, and when Descript is better.",
    lede: "Descript is a text-based editor with an AI co-editor, priced per person with two monthly allowances: media hours and AI credits. Zybble is a clip generator that sells one-time packs and stops at the download. This page compares the two with figures from Descript's own pricing and help pages.",
    intro:
      "The two products overlap in one place — turning a long recording into short clips — and differ everywhere else. Descript is where you edit; Zybble is where you get clips. The practical questions are what Create clips costs in AI credits, what happens to unused allowances, and whether you need an editor at all. Everything below was read from the vendor's pages on the date shown.",
    shortVersion: [
      "Descript: a subscription from $16 per person per month billed annually, with media hours and AI credits that reset each cycle, a free plan with a watermark, and Create clips as one tool inside an editor.",
      "Zybble: one-time packs from $9, credits that do not expire, no free tier and no editor. Clips come back as MP4, a poster image, SRT and VTT.",
      "Choose Descript if you want to edit the recording itself, record guests, or work in a team. Choose Zybble if you only need the clips and would rather not pay every month for an editor you do not use.",
    ],
    whenAlternative: [
      "You want to edit the video, not just clip it. Descript is a text-based editor with a timeline, a transcript you can edit, and timeline export to Premiere, Final Cut and other software on Creator and Business.",
      "You record interviews or podcasts remotely. Descript records up to 10 participants per room; Zybble does not record.",
      "You work in a team. Descript's allowances are per editor, with live collaboration on every plan and up to 3 or 5 seats on Creator and Business.",
      "You need translation or dubbing. Descript translates captions into 61 languages and dubs audio into 30; Zybble does not translate.",
      "You want a free plan to learn the product. Descript's free plan gives 1 media hour a month and 100 one-time AI credits, with a watermark.",
    ],
    whenZybble: [
      "You only need the clips. Zybble does the highlight detection, framing, captions and export, and returns files; there is no editor to learn.",
      "You do not want a recurring bill, or two allowances that reset. Zybble's credits do not expire; Descript's media minutes and AI credits do not roll over.",
      "You want to see the estimate before the job runs. Zybble's unit is the started minute of source video, or the total minutes of the clips if they come to more, and a failed job releases the whole reservation.",
      "You want caption files with every clip. Zybble returns SRT and VTT alongside the MP4; caption file export is not stated on Descript's pricing page.",
      "You would rather not give a third party access to your social accounts. Zybble never connects to them.",
    ],
    deepDiveTitle: "What Create clips costs, and what the pricing page does not say",
    deepDive: [
      {
        type: "p",
        text: "Create clips is one of Descript's Repurpose tools. The help centre says it uses AI credits on current plans, and the pricing table lists it under Underlord: limited on Free, included on the paid plans. It makes 1 to 20 clips of 10 seconds to 5 minutes from a composition you already have, in portrait or square layouts. [How AI video clipping works](/blog/how-ai-video-clipping-works) explains what a tool is looking for when it picks a moment, whichever product you use.",
      },
      {
        type: "p",
        text: "What Descript does not publish is the price. The help centre says the credit cost of AI features depends on the length of the media and the model used, and that Underlord's cost is not fixed. No credit cost for one Create clips run is published. With 400 AI credits a month on Hobbyist and 800 on Creator, and no published rate, the only way to know what a month of clipping costs is to run it and read the usage.",
      },
      {
        type: "table",
        caption: "The two allowances, side by side",
        columns: ["", "Descript", "Zybble"],
        rows: [
          ["What the allowance counts", "Media minutes for what you upload or record; AI credits for what the AI does", "Started minutes of source video, or of the clips if they add up to more"],
          ["Unused allowance", "Resets each cycle; does not roll over", "Credits do not expire"],
          ["More allowance", "Top-ups on Creator and Business, expiring 12 months after purchase", "Buy another pack"],
          ["Cost in a month with no processing", "The monthly price", "Zero"],
        ],
      },
      {
        type: "callout",
        title: "The top-up clock",
        text: "Top-ups are the one part of Descript's allowance that does not reset monthly: they expire 12 months after purchase and are non-refundable. The help centre lists 350 AI credits for $35, 1,000 for $80 and 4,000 for $200, and 5 media hours for $25, 20 for $80 and 50 for $150.",
      },
    ],
    faqs: [
      {
        question: "Is Descript or Zybble cheaper for clipping a weekly podcast?",
        answer:
          "The units are different, so the honest answer is that it depends on how many AI credits Create clips uses, which Descript does not publish. Zybble's cost is the source length, or the clip minutes if they come to more: four 45-minute standard episodes are about 180 credits, which one Creator pack ($19) covers. Descript's Hobbyist plan is $16 per person per month billed annually, or $24 monthly, and includes 10 media hours and 400 AI credits. If you already pay for Descript to edit, Create clips is included in what you have; if you do not, Zybble is the smaller purchase.",
      },
      {
        question: "Can I use Descript's free plan for clips?",
        answer:
          "The free plan includes the AI tools in a limited form, 1 media hour a month and 100 AI credits that are granted once, not monthly. Exports are 720p with a watermark. Zybble has no free tier; the smallest pack is $9 for 100 credits.",
      },
      {
        question: "Does Zybble export to editing software?",
        answer:
          "No. Zybble returns MP4 files, a poster image and caption files for you to finish elsewhere. Descript's Creator and Business plans export timelines to Premiere, Final Cut Pro, Pro Tools, Logic, Audition, Reaper and Samplitude.",
      },
      {
        question: "Are the prices on this page current?",
        answer:
          "They were read from the vendor's pricing and help pages on the date shown on this page. Vendors change prices without notice, so check the source before deciding.",
      },
    ],
  },
  {
    slug: "riverside-alternative",
    title: "Riverside Alternative: How Zybble Compares",
    description:
      "A factual comparison of Zybble and Riverside: one-time credit packs versus a recording subscription, how Magic Clips works, track-download limits, and when Riverside is better.",
    lede: "Riverside is a recording studio in the browser that also makes clips: Magic Clips is included on every plan and uses no AI credits. Zybble does not record; it takes a finished video and returns clips for a one-time price. This page compares the two with figures from Riverside's own pricing and help pages.",
    intro:
      "The two products meet at the same output — short clips from a long recording — from opposite directions. Riverside starts with the recording and adds clips, hosting and publishing. Zybble starts with a file you already have and stops at the download. Everything below was read from the vendor's pages on the date shown, including a notice on the pricing page that it was served from a staging environment.",
    shortVersion: [
      "Riverside: a subscription from $24 a month billed annually, with unlimited recording, 15 to 25 hours of separate track downloads a month, Magic Clips on every plan, podcast hosting and publishing, and scheduling from Grow.",
      "Zybble: one-time packs from $9, credits that do not expire, no free tier, and no recording, hosting or publishing. Clips come back as MP4, a poster image, SRT and VTT.",
      "Choose Riverside if you record the interviews yourself and want the tool to host and publish. Choose Zybble if you already have the recording and only need the clips.",
    ],
    whenAlternative: [
      "You record the conversation. Riverside records up to 4K video and 48 kHz audio in separate tracks, with up to 10 people in a session; Zybble does not record.",
      "You want the clips published. Riverside hosts podcasts, publishes to YouTube, Spotify, Apple, Instagram and LinkedIn, and schedules social posts from Grow.",
      "You need 4K clips. Riverside lists clip export up to 4K; Zybble exports at 1080p.",
      "You run webinars. The Webinar plan hosts up to 100 registrants with Q&A, polls, lead capture and a HubSpot integration.",
      "You want a trial first. Riverside offers a 14-day free trial on Pro, Grow and Webinar; Zybble has no trial.",
    ],
    whenZybble: [
      "You already have the recording — a Zoom export, a webinar file, a camera card — and only need the clips.",
      "You do not want a recurring bill. Zybble's credits do not expire; Riverside's separate-track download hours are a monthly allowance.",
      "You want caption files with every clip. Zybble returns SRT and VTT alongside the MP4; Riverside's share panel offers a transcript download, and SRT and VTT are not stated.",
      "You want to see the estimate before the job runs. Zybble's unit is the started minute of source video, or the total minutes of the clips if they come to more.",
      "You would rather not give a third party access to your social accounts. Zybble never connects to them.",
    ],
    deepDiveTitle: "How Magic Clips decides, and what it does not promise",
    deepDive: [
      {
        type: "p",
        text: "Magic Clips is included on every Riverside plan and, according to the pricing FAQ, does not use AI credits. Riverside generates one set automatically for every recording or upload longer than 3 minutes that has a transcript. The help centre says the feature is experimental: it typically identifies 2 clips for every 5 minutes of recorded conversation, each generally 30 to 90 seconds, and results may vary. [How to make podcast clips](/blog/how-to-make-podcast-clips) covers what makes a clip work, whichever tool cuts it.",
      },
      {
        type: "p",
        text: "Each clip gets a score between 99 and 70. The score ranks a clip against the others in the same batch, not against an absolute standard, and hovering over it shows what influenced the rating. Scoring appears only on clips generated after October 2025.",
      },
      {
        type: "table",
        caption: "One hour of conversation under each product",
        columns: ["", "Riverside Magic Clips", "Zybble"],
        rows: [
          ["What you start with", "A recording made or uploaded in a Riverside studio", "An uploaded video file, up to 5 GB"],
          ["How many clips", "Typically about 24 for an hour, by the vendor's 2 per 5 minutes", "1 to 20, chosen by you"],
          ["Clip length", "Generally 30 to 90 seconds", "10 to 90 seconds, chosen by you"],
          ["What the price follows", "The plan; Magic Clips uses no AI credits", "The length of the source, or of the clips if they add up to more"],
          ["After the clips", "Edit, publish, schedule, host", "Download"],
        ],
      },
      {
        type: "callout",
        title: "Two places where Riverside's own pages disagree",
        text: "The plan cards show Pro at $35 a month and Grow at $45, while the FAQ on the same page says Pro drops from $29 to $24 and Grow from $39 to $34 with annual billing. And one section of the Magic Clips article says Pro and Business users can generate additional clip sets, while the same article later lists Pro, Grow and Webinar with up to 2 additional sets. Both are worth checking on the vendor's site before you buy.",
      },
    ],
    faqs: [
      {
        question: "Does Zybble do everything Riverside does?",
        answer:
          "No. Zybble does not record, host, publish, schedule or stream, and it has no seats. It takes a finished video and returns clips. Riverside does all of those, and its clips come from recordings inside a studio.",
      },
      {
        question: "Do Magic Clips use AI credits?",
        answer:
          "The pricing FAQ says Magic Clips, Magic Audio and the AI Co-Creator do not require AI credits. Credits apply to select features such as AI Translation, AI B-Roll, Animated Clips and VideoDub. Each plan starts with 400 to 12,000 credits.",
      },
      {
        question: "Which is cheaper if I already have the recording?",
        answer:
          "Riverside's Pro plan is $24 a month billed $288 annually, or $35 monthly. Zybble's Starter pack is $9 once for 100 credits, which covers 100 started minutes of source. If the recording already exists and you only need clips, the one-time pack is the smaller purchase; if you also need to record, host and publish, the subscription is doing several jobs.",
      },
      {
        question: "Are the prices on this page current?",
        answer:
          "They were read from the vendor's pricing and help pages on the date shown on this page. The pricing page carried a notice that it was being viewed in a staging environment, so check the live page before deciding.",
      },
    ],
  },
  {
    slug: "submagic-alternative",
    title: "Submagic Alternative: How Zybble Compares",
    description:
      "A factual comparison of Zybble and Submagic: one-time credit packs versus a per-member credit balance, what Magic Clips costs in credits, publishing, and when Submagic is better.",
    lede: "Submagic is a short-form editor priced per member, where a monthly credit balance pays for uploads, Magic Clips and AI edits. Zybble sells one-time packs that do not expire and returns clips to download. This page compares the two with figures from Submagic's own pricing and help pages.",
    intro:
      "Both products turn a long video into captioned vertical clips. Submagic's credits are spent per action — an upload, a Magic Clips run, an AI edit — and the plan allowances are what the balance covers if you spend it on one thing. Zybble's cost follows the length of the source, or the total length of the clips when that is more. Everything below was read from the vendor's pages on the date shown.",
    shortVersion: [
      "Submagic: a subscription from $12 a month per member billed annually, with 45 to 300 credits a month, Magic Clips on every plan for sources up to 3 hours, an editor with b-roll and zooms, and publishing from Pro.",
      "Zybble: one-time packs from $9, credits that do not expire, no free tier, no editor and no publishing. Clips come back as MP4, a poster image, SRT and VTT.",
      "Choose Submagic if you want an editor, caption styles and publishing in one place. Choose Zybble if you want the clips as files, a one-time price, and no monthly balance to manage.",
    ],
    whenAlternative: [
      "You want an editor. Submagic's clips open as projects you can trim, re-caption, and add b-roll, music, zooms and sound effects to; Zybble has no editor.",
      "You want the tool to publish. Submagic's Pro plan adds publishing and analytics for social accounts, and Business adds three accounts per platform.",
      "You need 4K. Submagic's Business plan exports in 4K at 60 fps; Zybble exports at 1080p.",
      "You work in a team. Submagic is priced per member and its custom plan adds SSO; Zybble has no seats.",
      "You want a free plan to try the product. Submagic's help centre describes a free plan with 15 credits, enough for five captioned uploads, with a watermark.",
    ],
    whenZybble: [
      "You do not want a recurring bill or a monthly balance to manage. Zybble's credits do not expire.",
      "You want to see the estimate before the job runs. Zybble's unit is the started minute of source video, or the total minutes of the clips if they come to more — not a credit price per action. A video imported by link cannot be measured first, so the job holds the three-hour maximum until it settles.",
      "You want caption files with every clip. Zybble returns SRT and VTT alongside the MP4; caption file export is not stated on Submagic's pricing page.",
      "You generate many clips and choose the best. Zybble returns 1 to 20 clips from one recording, and for a standard source the cost follows the source length unless the clips add up to more.",
      "You would rather not give a third party access to your social accounts. Zybble never connects to them.",
    ],
    deepDiveTitle: "What a credit buys, and the one figure the vendor's pages disagree on",
    deepDive: [
      {
        type: "p",
        text: "Submagic's help centre lists what every action costs. An upload is 3 credits, and AI captions are free. AI Auto Edit is 6 credits in place of the 3 upload credits. An Iris edit is 8, which covers the cuts, captions, zooms, b-roll, music, sound effects and motion graphics, with the first 20 chat messages included. Everything else — zooms, silence removal, b-roll, clean audio, a hook title, eye contact — costs 1 to 3 credits on top. Credits are taken when you upload, not when you export.",
      },
      {
        type: "p",
        text: "Magic Clips is the one figure the pages do not agree on. The help centre's feature table says 8 credits \"per clip\", with a worked example for \"one Magic Clip\". The Magic Clips page says each long video run through Magic Clips uses 8 credits, whatever its length up to 3 hours. The plan allowances point the same way: 5, 15 and 37 long videos a month from 45, 120 and 300 credits is 8 credits per long video.",
      },
      {
        type: "table",
        caption: "What one month of Submagic credits covers, by plan",
        columns: ["Plan", "Credits", "Uploads with captions (3 each)", "Magic Clips runs (8 each)"],
        rows: [
          ["Starter — $12 a month billed yearly", "45", "15", "5"],
          ["Pro — $23 a month billed yearly", "120", "40", "15"],
          ["Business — $41 a month billed yearly", "300", "100", "37"],
        ],
      },
      {
        type: "p",
        text: "The two right-hand columns cannot be added together: they are what the balance buys if it is spent on that activity alone. Turn on zooms and clean audio on every upload and the number of uploads falls. [How to add captions to short videos](/blog/how-to-add-captions-to-short-videos) covers what to check on a caption file before you post.",
      },
      {
        type: "callout",
        title: "The free plan's 15 credits",
        text: "Submagic's cost article says the free plan's 15 credits are granted once at sign-up. The free-trial article and the Magic Clips page say 15 credits a month, and the free-trial article says they reset monthly and do not roll over. All three articles are dated 15 November 2026. The Magic Clips page also says a free account can run Magic Clips once, but exporting the clips needs a paid plan.",
      },
    ],
    faqs: [
      {
        question: "Is Submagic or Zybble cheaper for a weekly podcast?",
        answer:
          "For four 45-minute episodes a month, Zybble uses about 180 credits, which one Creator pack ($19) covers. Submagic's Pro plan is $23 a month per member billed annually, or $39 monthly, with 120 credits — enough for 15 Magic Clips runs or 40 captioned uploads, not both. Over a few months the one-time pack is cheaper; in a single month with publishing and an editor included, the subscription may be worth the difference.",
      },
      {
        question: "Can I try Submagic without paying?",
        answer:
          "Submagic's help centre describes a free plan with 15 credits, enough for five uploads with captions, with a watermark on exports and no credit card needed. Zybble has no trial; the smallest pack is $9 for 100 credits.",
      },
      {
        question: "How long can my video be?",
        answer:
          "Submagic's Magic Clips takes sources up to 3 hours on every plan; the captioning workflow is capped at 2, 5 or 30 minutes by plan. Zybble accepts files up to 48 hours and up to 5 GB, or a YouTube, TikTok or Twitch link to a video you own, and processes the first three hours.",
      },
      {
        question: "Are the prices on this page current?",
        answer:
          "They were read from the vendor's pricing and help pages on the date shown on this page. Vendors change prices without notice, so check the source before deciding.",
      },
    ],
  },
  {
    slug: "veed-alternative",
    title: "VEED Alternative: How Zybble Compares",
    description:
      "A factual comparison of Zybble and VEED: one-time credit packs versus a per-seat subscription with AI credits, how the Clips tool works, exports, and when VEED is better.",
    lede: "VEED is an all-in-one browser editor priced per seat, with AI credits and subtitle and Clips hours that refresh each cycle. Zybble sells one-time packs that do not expire and returns clips to download. This page compares the two with figures from VEED's own pricing and help pages.",
    intro:
      "Both products turn a long video into short captioned clips. VEED's Clips tool sits inside an editor and is metered in hours and credits; Zybble is a clip generator with a one-time price. The pricing page showed yearly rates only, so monthly prices are not on this page. Everything below was read from the vendor's pages on the date shown.",
    shortVersion: [
      "VEED: a subscription from $12 per user per month billed yearly, with 6,000 AI credits a year, 10 hours of subtitles and 20 hours of Clips a month on Creator, a free plan, and an editor with brand kits, voice clones and an AI editing agent.",
      "Zybble: one-time packs from $9, credits that do not expire, no free tier, no editor and no seats. Clips come back as MP4, a poster image, SRT and VTT.",
      "Choose VEED if you want an editor, a free plan, or several people working in one workspace. Choose Zybble if you only need the clips and would rather not pay per seat every month.",
    ],
    whenAlternative: [
      "You want an editor. VEED has a browser editor with stock footage and music, brand kits, voice clones, one-click AI fixes and an AI editing agent; Zybble has no editor.",
      "You need 4K. VEED's Pro plan lists 4K Ultra HD exports; Zybble exports at 1080p.",
      "You work in a team. VEED charges per editor seat and has workspaces; Zybble has one account and no seats.",
      "You want a free plan. VEED has one, and the Clips tool can be tried once per account on it.",
      "You want AI generation. VEED's credits pay for talking videos, video assets and agent usage; Zybble's credits pay for processing a source into clips.",
    ],
    whenZybble: [
      "You only need the clips. Zybble does the highlight detection, framing, captions and export, and returns files.",
      "You do not want a recurring bill, or allowances that reset. Zybble's credits do not expire; VEED's AI credits, subtitle and Clips hours and translation minutes do not carry over.",
      "You want to see the estimate before the job runs. Zybble's unit is the started minute of source video, or the total minutes of the clips if they come to more. A video imported by link cannot be measured first, so the job holds the three-hour maximum until it settles.",
      "You want caption files with every clip. Zybble returns SRT and VTT alongside the MP4; caption file export is not stated on VEED's pricing page.",
      "You would rather not give a third party access to your social accounts. Zybble never connects to them.",
    ],
    deepDiveTitle: "Three meters on one plan, and where the pages disagree",
    deepDive: [
      {
        type: "p",
        text: "VEED's Creator plan is measured three ways at once. AI credits — 6,000 a year — pay for AI generations: the editing agent, talking videos and video assets. Subtitles and Clips from long videos are counted in hours: 10 hours of subtitles and 20 hours of Clips a month on Creator, unlimited on Pro. Translations are counted in minutes. None of it carries over. The [cost guide](/blog/ai-video-repurposing-cost-guide) sets a one-time pack against a subscription that bills every month, including the months you do not use it.",
      },
      {
        type: "p",
        text: "The pages do not agree on the Clips allowance. The Creator card says 20 hours of Clips a month. The Clips help article says Creator, Pro, Studio and Enterprise have unlimited access, and that the free plan can try it once. The FAQ on the pricing page says all paid plans include unlimited subtitle generation, subject to a fair use limit of 50 hours per month. Three statements, one allowance: check which applies before you rely on it.",
      },
      {
        type: "table",
        caption: "The Creator plan's meters next to a one-time pack",
        columns: ["", "VEED Creator", "Zybble Starter"],
        rows: [
          ["Price", "$12 per user per month, billed yearly", "$9 once"],
          ["AI generations", "6,000 credits a year", "Not included"],
          ["Subtitles and Clips", "10h subtitles and 20h Clips a month", "Included; the cost follows the source length, or the clip length if that is more"],
          ["Unused allowance", "Does not carry over", "Credits do not expire"],
          ["Seats", "Per editor", "One account"],
          ["Caption files", "Not stated on the pricing page", "SRT and VTT with every clip"],
        ],
      },
      {
        type: "callout",
        title: "What the Clips tool will not take",
        text: "VEED's Clips tool needs between 1 minute and 3 hours of speech in the file. It cannot be used on videos already in the account library or on exported versions of a project, and it cannot import a YouTube link — the file has to be uploaded. Clips are designed for clips of a minute or shorter; for longer ones VEED suggests trimming in the editor. Zybble takes an uploaded MP4, MOV, WebM or MKV, or a YouTube, TikTok or Twitch link to a video you own, or a direct link to a video file. A linked video cannot be measured before the job starts, so Zybble holds the three-hour maximum — 185 credits — and releases the difference when the job settles.",
      },
    ],
    faqs: [
      {
        question: "What does VEED cost per month?",
        answer:
          "The pricing page as read showed yearly billing only: Creator at $12 and Pro at $22 per user per month, billed yearly. The monthly rates sit behind the page's Monthly toggle and were not visible in the text that could be read, and the annual totals are not stated. Check the live page for both.",
      },
      {
        question: "Is VEED or Zybble cheaper for clipping a weekly show?",
        answer:
          "For four 45-minute standard episodes a month, Zybble uses about 180 credits, which one Creator pack ($19) covers. VEED's Creator plan is $12 per user per month billed yearly — $144 a year for one seat — and includes 20 hours of Clips a month, which is more than four episodes. Over a year VEED's subscription costs several times the one-time pack; in exchange you get an editor, AI credits and a free plan to start.",
      },
      {
        question: "Can I try VEED's Clips for free?",
        answer:
          "The help article says the free plan can try Clips once per account, and that paid plans have unlimited access. Zybble has no trial; the smallest pack is $9 for 100 credits.",
      },
      {
        question: "Are the prices on this page current?",
        answer:
          "They were read from the vendor's pricing and help pages on the date shown on this page. Vendors change prices without notice, so check the source before deciding.",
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
  "2short-ai-alternative": {
    title: "2short.ai Alternative",
    description:
      "Compare Zybble and 2short.ai on pricing, monthly analysis hours versus one-time credit packs, caption requirements, languages and clip exports.",
    keywords:
      "2short.ai alternative, 2short alternative, 2short.ai pricing, AI YouTube shorts generator alternative",
  },
  "descript-alternative": {
    title: "Descript Alternative",
    description:
      "Compare Zybble and Descript on pricing, per-person media hours and AI credits versus one-time packs, what Create clips costs, exports and seats.",
    keywords:
      "Descript alternative, Descript competitors, Descript pricing, Descript Create clips alternative",
  },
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
  "riverside-alternative": {
    title: "Riverside Alternative",
    description:
      "Compare Zybble and Riverside on pricing, recording and Magic Clips versus one-time credit packs, track download limits, publishing and exports.",
    keywords:
      "Riverside alternative, Riverside competitors, Riverside pricing, Riverside Magic Clips alternative",
  },
  "submagic-alternative": {
    title: "Submagic Alternative",
    description:
      "Compare Zybble and Submagic on pricing, per-member credits versus one-time packs, what Magic Clips costs, caption styles, publishing and exports.",
    keywords:
      "Submagic alternative, Submagic competitors, Submagic pricing, Submagic Magic Clips alternative",
  },
  "veed-alternative": {
    title: "VEED Alternative",
    description:
      "Compare Zybble and VEED on pricing, per-seat subscriptions and AI credits versus one-time packs, the Clips tool, export resolution and captions.",
    keywords:
      "VEED alternative, VEED competitors, VEED pricing, VEED Clips alternative",
  },
  "vizard-alternative": {
    title: "Vizard Alternative",
    description:
      "Compare Zybble and Vizard to understand their pricing, billing models, video clipping workflows, captions and export capabilities.",
    keywords:
      "Vizard alternative, Vizard competitors, Vizard pricing, AI video clipping alternative",
  },
};
