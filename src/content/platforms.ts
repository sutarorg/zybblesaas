/**
 * Short-form platform specifications.
 *
 * Compiled on 1 December 2026 from each platform's published guidance and
 * recent specification round-ups that cite it.
 *
 * Two honesty notes that must survive any edit of this file:
 *
 *  1. Platforms change these limits without notice, and published figures
 *     disagree at the edges — reported maximums for Instagram Reels uploads
 *     ranged from 15 to 20 minutes across sources checked on the same day.
 *     Where sources conflict, this file states the figure that is consistently
 *     reported and says plainly where the uncertainty is.
 *  2. The practically useful fact is not the maximum. It is that one
 *     1080 × 1920 export under three minutes is accepted everywhere.
 */

export const PLATFORM_SPECS_VERIFIED_ON = "1 December 2026";

export type PlatformSpec = {
  platform: string;
  resolution: string;
  ratio: string;
  maxLength: string;
  practicalNote: string;
};

export const PLATFORM_SPECS: PlatformSpec[] = [
  {
    platform: "YouTube Shorts",
    resolution: "1080 × 1920",
    ratio: "9:16",
    maxLength: "3 minutes",
    practicalNote:
      "Anything longer is published as a regular video rather than a Short. The limit rose from 60 seconds in October 2024.",
  },
  {
    platform: "Instagram Reels",
    resolution: "1080 × 1920",
    ratio: "9:16",
    maxLength: "Longer uploads accepted",
    practicalNote:
      "Instagram states that Reels over 3 minutes are not recommended to new audiences, so the effective limit for reach is 3 minutes. Reported upload ceilings vary between sources.",
  },
  {
    platform: "TikTok",
    resolution: "1080 × 1920",
    ratio: "9:16",
    maxLength: "Around 10 minutes",
    practicalNote:
      "Most accounts can post up to roughly 10 minutes, with longer web uploads available to some. Other ratios are accepted but letterboxed.",
  },
];

/** Aspect ratios Zybble's export panel offers, with what each is normally for. */
export const ASPECT_RATIOS = [
  {
    ratio: "9:16",
    value: 9 / 16,
    pixels: "1080 × 1920",
    use: "Shorts, Reels, TikTok — the default for short-form",
  },
  {
    ratio: "1:1",
    value: 1,
    pixels: "1080 × 1080",
    use: "Square feed posts, where a vertical crop would waste space",
  },
  {
    ratio: "4:5",
    value: 4 / 5,
    pixels: "1080 × 1350",
    use: "Instagram and LinkedIn feed video — taller than square, not full-screen",
  },
  {
    ratio: "16:9",
    value: 16 / 9,
    pixels: "1920 × 1080",
    use: "The original landscape frame, for embeds and long-form platforms",
  },
] as const;
