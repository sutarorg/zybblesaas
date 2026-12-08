import { COMPETITORS_VERIFIED_ON } from "../pages/competitors";
import type { Article } from "./types";

const article: Article = {
  slug: "ai-video-repurposing-cost-guide",
  title: "AI Video Repurposing Cost Guide (2026): Subscriptions vs One-Time Credits",
  description:
    "What AI video repurposing costs in 2026: how per-minute and per-clip billing compare, monthly cost by volume, unused allowance, and a six-month worked example.",
  category: "Pricing",
  lede: "The headline price is almost never the cost. What matters is the unit, what happens to unused allowance, and whether the bill arrives whether or not you used the tool.",
  published: "2026-12-03",
  updated: "2026-12-03",
  readingMinutes: 11,
  body: [
    {
      type: "p",
      text: "Two billing models dominate AI video repurposing: a monthly subscription with an allowance, and one-time credit packs. They look similar on a pricing page and behave very differently over a year. This guide puts numbers on both, using list prices read from each vendor's own pricing page.",
    },
    {
      type: "p",
      text: `All figures are US list prices as published on ${COMPETITORS_VERIFIED_ON}, and several vendors vary prices by region. Check the source pages before you commit.`,
    },
    {
      type: "takeaways",
      items: [
        "Per-minute billing makes a job's cost predictable before it starts; per-clip billing makes it depend on how many clips you generate.",
        "A subscription costs the same in a month you process nothing. A one-time pack costs nothing until you buy another.",
        "Unused allowance is where the real difference hides: expiry, rollover or none.",
        "For a steady 60 to 240 minutes a month, the tools are within a few dollars of each other. The gap opens with bursts and gaps.",
        "Your time is the largest cost in every model. The cheapest tool is the one that returns the most usable clips per pass.",
      ],
    },
    {
      type: "h2",
      id: "two-models",
      text: "The two models",
    },
    {
      type: "table",
      caption: "How each model behaves",
      columns: ["", "Subscription with an allowance", "One-time credit pack"],
      rows: [
        ["When you pay", "Every month, or every year", "When you choose to buy"],
        ["What you get", "A monthly allowance of credits or clips", "A balance of credits"],
        ["Unused allowance", "Expires, or rolls over for a limited time", "Does not expire"],
        ["Cost in a quiet month", "The same as a busy one", "Zero"],
        ["Cancelling", "You must remember to cancel", "Nothing to cancel"],
        ["Price changes", "Apply at the next renewal", "Apply only to the next purchase"],
      ],
    },
    {
      type: "p",
      text: "Neither model is a trick. A subscription is straightforward for someone who processes video every week and wants predictability. A pack suits someone whose usage comes in bursts — a season of a show, a back catalogue, a client's quarterly webinar — and who does not want to pay through the gaps.",
    },
    {
      type: "h2",
      id: "units",
      text: "The unit matters more than the price",
    },
    {
      type: "ul",
      items: [
        "**Per minute of source** — Zybble, OpusClip and Vizard count the length of the video you upload. A 60-minute recording costs 60 units whether you ask for three clips or twenty. Zybble adds one rule, set out below: the clip minutes are charged instead when they add up to more than the source.",
        "**Per clip produced** — Klap counts each generated short. The length of the source does not consume the plan; the number of shorts does.",
      ],
    },
    {
      type: "p",
      text: "The same workload can cost very different amounts under the two units. Take a dense 30-minute interview that yields fifteen usable clips.",
    },
    {
      type: "table",
      caption: "The same recording under two units",
      columns: ["", "Per-minute plan", "Per-clip plan"],
      rows: [
        ["Units used", "30 minutes", "15 clips"],
        ["If you ask for 5 clips", "30 minutes", "5 clips"],
        ["If you ask for 20 clips", "30 minutes", "20 clips"],
        ["Cost of asking for more", "None", "Proportional to the count"],
      ],
    },
    {
      type: "p",
      text: "Per-minute billing rewards asking for more clips than you need and choosing the best. Per-clip billing rewards precision. If you are the kind of person who generates twenty and keeps three, the per-minute model is cheaper for you — and if you generate exactly what you will post, the per-clip model may be. The table describes the model; Zybble is the one per-minute tool here that also charges the clip minutes when they come to more than the source, so on Zybble the reward applies to a standard source whose clips add up to no more than its length.",
    },
    {
      type: "h2",
      id: "monthly-volume",
      text: "Monthly cost by volume",
    },
    {
      type: "p",
      text: "The table below assumes per-minute billing where it applies, and ten generated clips per hour of source for the per-clip column. It shows the cheapest way to cover each volume.",
    },
    {
      type: "table",
      caption: `Cheapest way to cover a monthly volume, at list prices on ${COMPETITORS_VERIFIED_ON}`,
      columns: ["Source per month", "Zybble", "OpusClip", "Vizard", "Klap (at 10 clips per hour)"],
      rows: [
        [
          "60 minutes",
          "$9 once (100 credits)",
          "Free tier (watermarked) or $15 a month",
          "Free tier (720p) or $14.50 a month billed yearly",
          "$14.50 a month billed yearly (100 clips)",
        ],
        [
          "120 minutes",
          "$18 once (2 × Starter)",
          "$15 a month (150 credits)",
          "$14.50 a month billed yearly (from 600 credits)",
          "$14.50 a month billed yearly (20 of 100 clips used)",
        ],
        [
          "240 minutes",
          "$19 once (Creator, 250 credits)",
          "$29 a month (300 credits)",
          "$14.50 a month billed yearly",
          "$14.50 a month billed yearly (40 of 100 clips used)",
        ],
        [
          "600 minutes",
          "$39 once (Studio, 600 credits)",
          "Two Pro packs at $58 a month, or Business (custom)",
          "$14.50 a month billed yearly (600 credits)",
          "$14.50 a month billed yearly (100 of 100 clips used)",
        ],
      ],
    },
    {
      type: "p",
      text: "Sources: [Zybble pricing](/pricing), [OpusClip pricing](https://www.opus.pro/pricing), [Vizard pricing](https://vizard.ai/pricing), [Klap pricing](https://klap.app/pricing). The Zybble column is a one-time cost, not a monthly one — see the six-month example below.",
    },
    {
      type: "p",
      text: "Added on 8 December 2026: 2short.ai, Descript, Riverside, Submagic and VEED now have their own pages in the [side-by-side comparison](/compare), with prices read from each vendor's own pages on that date. The four-vendor table above is unchanged.",
    },
    {
      type: "callout",
      title: "Why the Klap column barely moves",
      text: "Klap counts clips, not minutes, and its entry plan includes 100 clips a month. At ten clips per hour of source, even 600 minutes of source uses exactly 100 clips. The cost rises when you generate more clips per source, not when the source is longer.",
    },
    {
      type: "h2",
      id: "six-months",
      text: "Six months, two patterns",
    },
    {
      type: "p",
      text: "Monthly prices are hard to compare with one-time prices, so here are two realistic six-month patterns.",
    },
    {
      type: "h3",
      text: "Pattern A: steady — 60 minutes every month",
    },
    {
      type: "table",
      caption: "Six months at 60 minutes a month",
      columns: ["Model", "What you buy", "Six-month total"],
      rows: [
        ["Zybble", "Starter in month 1, Starter in month 4 (60 credits used a month, 40 spare from the first pack)", "$18"],
        ["A $15-a-month subscription", "Six months at $15", "$90"],
        ["A $14.50-a-month subscription billed yearly", "One annual payment", "$174 for the year, of which $87 falls in the six months"],
      ],
    },
    {
      type: "h3",
      text: "Pattern B: bursty — 120 minutes in months 1 and 2, nothing for four months",
    },
    {
      type: "table",
      caption: "Six months with a two-month burst",
      columns: ["Model", "What you buy", "Six-month total"],
      rows: [
        ["Zybble", "Two Starter packs in month 1 (200 credits, 160 used)", "$18"],
        ["A $15-a-month subscription", "Six months at $15, four of them idle", "$90"],
      ],
    },
    {
      type: "p",
      text: "The gap is not a few dollars; it is a factor of five, and it comes entirely from the months in which nothing is processed. If your usage is steady, the models converge. If it is bursty, the one-time model is far cheaper. The [repurposing calculator](/tools/video-repurposing-calculator) turns your own schedule into a credit estimate so you can check which pattern you are in.",
    },
    {
      type: "h2",
      id: "hidden-costs",
      text: "Costs that are not on the pricing page",
    },
    {
      type: "ul",
      items: [
        "**Unused allowance.** Credits or clips that expire are a cost. A plan with 300 units a month and 120 used has paid for 180 units it did not use.",
        "**Seats.** Some tools charge per extra user. A team of five on a $5-per-seat plan adds $25 a month.",
        "**Tiers and add-ons.** Credit tiers, paid transcripts, translation and 4K export are sometimes priced separately. Check what the tier you need includes.",
        "**Overage and re-runs.** A second pass over the same recording is a second job everywhere. If your first set is weak, the real cost is double.",
        "**Watermarks and resolution caps.** A free tier that watermarks is a demo. If you publish it, the cost is your credibility.",
        "**Your time.** Watching, choosing, writing the post and uploading. This is the largest cost in every model, and it is the one the tool is supposed to reduce.",
      ],
    },
    {
      type: "h2",
      id: "zybble-arithmetic",
      text: "How Zybble's arithmetic works",
    },
    {
      type: "p",
      text: "One credit covers one started minute of source video, rounded up, with a minimum of one credit per job. A job is charged the greater of its source minutes and the total minutes of the clips it returns, so the number of clips does not change the cost unless the clips add up to more than the source. A source above 1080p, above 60 fps or at a high bitrate bills clip minutes at a higher rate.",
    },
    {
      type: "table",
      caption: "Worked examples",
      columns: ["Source", "Credits", "Notes"],
      rows: [
        ["A 61-second video", "2", "Started minutes round up"],
        ["A 42-minute episode", "42", "The same for 3 clips or 20: twenty clips of up to 90 seconds is at most 30 minutes"],
        ["A 2-hour livestream", "120", "The same for 3 clips or 20"],
        ["A 10-minute video, 20 clips of 60 seconds", "20", "The clips add up to 20 minutes, more than the source, so the clip minutes are charged"],
        ["A 4-hour recording", "180", "Only the first 3 hours are processed and billed"],
      ],
    },
    {
      type: "p",
      text: "The three packs are $9 for 100 credits, $19 for 250 and $39 for 600 — about 9¢, 7.6¢ and 6.5¢ per credit. Credits do not expire, and there is no subscription, so the cost in a month with no processing is zero. A failed job releases the credits it held. The [pricing page](/pricing) has a planner that works out the cheapest combination for a given amount of source video.",
    },
    {
      type: "h2",
      id: "deciding",
      text: "Deciding",
    },
    {
      type: "ol",
      items: [
        "Work out your pattern: steady every month, or bursts with gaps.",
        "Work out your unit: do you generate many clips and choose, or only what you will post?",
        "Decide whether you need the tool to publish. If yes, a one-time-pack tool is the wrong model.",
        "Check what happens to unused allowance on each option you are considering.",
        "Run the same recording through your shortlist and count the usable clips. Price per unit means nothing if the first pass returns two.",
      ],
    },
    {
      type: "p",
      text: "For the feature-by-feature view, see [best AI video repurposing tools](/blog/best-ai-video-repurposing-tools). For the individual alternatives, the [comparison pages](/compare) have the same sourced figures in more detail.",
    },
  ],
  faqs: [
    {
      question: "Is a subscription or a one-time pack cheaper?",
      answer:
        "For steady monthly use, they are within a few dollars of each other. For bursty use with quiet months, a one-time pack is far cheaper, because a subscription bills the same in a month with no processing and a pack does not.",
    },
    {
      question: "What does one credit buy?",
      answer:
        "On Zybble, one started minute of source video, rounded up, with a minimum of one credit per job — or one minute of the clips the job returns, if the clips add up to more than the source. A 42-minute recording costs 42 credits whether you ask for three clips or twenty, because twenty clips of up to 90 seconds add up to at most 30 minutes.",
    },
    {
      question: "Do Zybble credits expire?",
      answer:
        "No. There is no monthly reset and no expiry window. Credits stay on the account until they are spent.",
    },
    {
      question: "Why is a per-clip plan cheaper in some cases?",
      answer:
        "Because the source length does not consume the allowance. If you generate only the clips you will post, a per-clip plan can cover a lot of source video. If you generate twenty and keep three, a per-minute plan is cheaper.",
    },
    {
      question: "Are there costs beyond the subscription?",
      answer:
        "Yes: unused allowance that expires, per-seat fees, paid add-ons such as transcripts or higher resolution, re-runs when the first pass is weak, and — the largest of all — the time you spend reviewing and posting.",
    },
  ],
  related: [
    {
      label: "Best AI video repurposing tools",
      href: "/blog/best-ai-video-repurposing-tools",
      description: "What to compare, with a neutral side-by-side table.",
    },
    {
      label: "Pricing",
      href: "/pricing",
      description: "The three one-time packs, and a planner for working out what you need.",
    },
    {
      label: "Repurposing calculator",
      href: "/tools/video-repurposing-calculator",
      description: "Turn a publishing schedule into a credit estimate.",
    },
  ],
};

export default article;
