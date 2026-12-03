/**
 * Single source of truth for site-wide constants.
 *
 * Phase 1 is frontend only. Anything that will later be owned by a backend
 * (Phase 2–6) is marked so it can be swapped without hunting through JSX.
 */

export const SITE = {
  name: "Zybble",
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
  /** Confirmed in Phase 6 — the contact form posts here once wired. */
  supportEmail: "support@zybble.com",
} as const;

/**
 * Contact delivery.
 *
 * Phase 1 is frontend only, so `endpointReady` is false and the form tells the
 * visitor plainly that delivery is not connected rather than faking a success
 * response. Phase 6 flips this to true and supplies the real endpoint; the
 * submitting / success / error states in ContactForm then run for real.
 */
export const CONTACT = {
  endpointReady: false,
  endpoint: "/api/contact",
} as const;

/**
 * Purchase gate.
 *
 * `/api/checkout` exists and is correct, but it answers 503 `not_configured`
 * until the payment product ids are set. Until then a pack button must not
 * lead to a checkout that cannot start, and it must not loop between the
 * pricing page and the credits page either. So it goes to the contact form
 * with the pack named, where a person can send a payment link.
 *
 * Flip `checkoutReady` when the product ids are set: every pack button on the
 * site then points at the account's credits page, which is where the purchase
 * is made.
 */
export const PAYMENTS = {
  checkoutReady: false,
  /** Where a pack button goes once checkout is live. */
  checkoutHref: "/dashboard/credits",
  /** Where it goes until then. */
  fallbackHref: "/contact?intent=purchase",
} as const;

/** Destination of a "Buy N credits" button. */
export function packHref(packId: string): string {
  return PAYMENTS.checkoutReady
    ? PAYMENTS.checkoutHref
    : `${PAYMENTS.fallbackHref}&pack=${packId}`;
}

/** Destination of a generic "Buy credits" call to action. */
export const buyCreditsHref = PAYMENTS.checkoutReady
  ? PAYMENTS.checkoutHref
  : PAYMENTS.fallbackHref;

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
