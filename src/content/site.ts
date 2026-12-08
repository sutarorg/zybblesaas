/**
 * Single source of truth for site-wide constants.
 *
 * Phase 1 is frontend only. Anything that will later be owned by a backend
 * (Phase 2–6) is marked so it can be swapped without hunting through JSX.
 */

export const SITE = {
  name: "Zybble",
  /**
   * The name as the logo sets it: capitals.
   *
   * This is the site's name for search engines. The `WebSite` structured
   * data, `og:site_name`, `applicationName` and the title template all use
   * it, so a search result reads "ZYBBLE" instead of falling back to the
   * bare domain. `name` stays in sentence case for running text, which is
   * how the About page explains the two.
   */
  wordmark: "ZYBBLE",
  /** Used for <title> templates and OG site name. */
  shortDescription: "Turn long videos into short clips with AI.",
  description:
    "Zybble turns podcasts, interviews and long-form videos into short-form clips. Upload once, generate multiple clips and download content ready to share.",
  /**
   * Canonical production origin. Override with NEXT_PUBLIC_SITE_URL in the
   * deployment environment; the fallback keeps local builds deterministic.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://zybble.com",
  locale: "en_US",
  /**
   * Social profiles are intentionally empty: no account has been verified as
   * genuinely belonging to Zybble. The footer renders social links only when
   * real, owner-confirmed handles are added here.
   */
  social: [] as Array<{ label: string; href: string; icon: "x" | "youtube" | "linkedin" }>,
  /**
   * The address a visitor can write to directly. It is the same inbox the
   * contact form delivers to (see `CONTACT.inbox` below), so a message sent
   * either way reaches the same place.
   */
  supportEmail: "zybblesupport@gmail.com",
} as const;

/**
 * Contact delivery.
 *
 * The public form posts straight to Web3Forms, which emails each submission to
 * the inbox its access key is registered to. The key is public by design: it
 * authorises delivery to that one inbox and nothing else, so it belongs in the
 * page rather than behind a route that would only add a hop.
 */
export const CONTACT = {
  endpoint: "https://api.web3forms.com/submit",
  accessKey: "05b0c5ca-dd84-41c9-9611-304238cb58de",
  /**
   * The inbox submissions are delivered to, and the fallback address shown
   * when the form cannot reach Web3Forms. Keep it equal to
   * `SITE.supportEmail` above.
   */
  inbox: "zybblesupport@gmail.com",
} as const;

/**
 * Buying credits.
 *
 * There is no purchase gate here any more. A pack's call to action is
 * `components/marketing/PackAction.tsx`: it sends a signed-out visitor to
 * the sign-up page and starts a Dodo Payments checkout for a signed-in one.
 * `/api/checkout` still answers 503 `not_configured` until the payment
 * product ids are set in the environment, and the button says so rather than
 * leading anywhere else.
 */

/**
 * Capability gate.
 *
 * The marketing site may only advertise a capability that is actually
 * implemented. Phase 1 ships the frontend, so every processing capability is
 * described with the same hedged wording used in the owner-approved pricing
 * feature list ("supported", "where available"). Flip these to `true` as the
 * ClipSDK integration lands in later phases and the copy tightens with them.
 */
export const CAPABILITIES = {
  aiHighlightDetection: { implemented: false, verifiedBy: null as string | null },
  multiClipGeneration: { implemented: false, verifiedBy: null as string | null },
  automaticCaptions: { implemented: false, verifiedBy: null as string | null },
  captionCustomisation: { implemented: false, verifiedBy: null as string | null },
  videoReframing: { implemented: false, verifiedBy: null as string | null },
  aspectRatios: { implemented: false, verifiedBy: null as string | null },
  mp4Download: { implemented: false, verifiedBy: null as string | null },
  srtVttExport: { implemented: false, verifiedBy: null as string | null },
} as const;
