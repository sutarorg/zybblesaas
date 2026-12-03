/**
 * Pricing.
 *
 * Deliberate structure, per the owner's requirement:
 *  - three one-time credit packs, no subscription, no billing-period toggle
 *  - every pack lists the IDENTICAL feature set — packs differ only in credit
 *    quantity and the resulting effective price per credit
 *  - no "unlimited" claim anywhere
 */

export type CreditPack = {
  id: string;
  name: string;
  priceUsd: number;
  credits: number;
  /** Short, factual line — never a scarcity or urgency message. */
  summary: string;
  highlighted: boolean;
  badge?: string;
};

export const CREDIT_PACKS: CreditPack[] = [
  {
    id: "starter",
    name: "Starter",
    priceUsd: 9,
    credits: 100,
    summary: "A first batch of credits for trying Zybble on a real recording.",
    highlighted: false,
  },
  {
    id: "creator",
    name: "Creator",
    priceUsd: 19,
    credits: 250,
    summary: "The pack most people choose for a regular publishing rhythm.",
    highlighted: true,
    badge: "Most popular",
  },
  {
    id: "studio",
    name: "Studio",
    priceUsd: 39,
    credits: 600,
    summary: "A larger balance for back catalogues and heavier weeks.",
    highlighted: false,
  },
];

/**
 * ONE list, shared by every pack. Do not fork this per tier — the whole point
 * of the pricing model is that there are no feature tiers.
 *
 * Wording is hedged exactly where the underlying capability is not yet
 * confirmed by the implemented product (see CAPABILITIES in content/site.ts).
 * The lines are grouped so a card stays scannable: seven lines, each one a
 * single idea, with nothing dropped.
 */
export const INCLUDED_IN_EVERY_PACK: string[] = [
  "AI video generation and highlight detection",
  "Multiple clip generation",
  "Automatic captions, with supported customization",
  "Supported reframing and aspect ratios",
  "Clip preview and basic customization",
  "MP4 downloads, plus SRT and VTT exports where available",
  "Access to the complete product",
];

export function pricePerCredit(pack: CreditPack): string {
  const cents = (pack.priceUsd / pack.credits) * 100;
  return `${cents.toFixed(1)}¢`;
}

/**
 * How credits are consumed. Written as a plain explanation rather than a
 * marketing claim; the exact per-minute rate is confirmed when the processing
 * backend lands, so no invented number is published here.
 */
export const CREDIT_EXPLAINER = {
  heading: "How credits work",
  points: [
    {
      title: "Credits are spent on processing, not on features",
      body: "Every pack unlocks the entire product. Credits are the unit Zybble deducts when it processes a video and produces clips — nothing is held back behind a higher tier.",
    },
    {
      title: "Longer source videos use more credits",
      body: "Cost scales with the length of the video you upload, so a short interview costs less than a two-hour recording. Asking for more clips from the same recording does not cost more — processing is billed on the source, not on the output.",
    },
    {
      title: "You see the cost before you confirm",
      body: "The credit cost of a job is shown in the app before processing starts, so a generation never spends more than you agreed to.",
    },
    {
      title: "Buy again whenever you need to",
      body: "There is no monthly subscription and no automatic renewal. When a balance runs low you buy another pack — or you don't, and nothing is charged.",
    },
  ],
};
