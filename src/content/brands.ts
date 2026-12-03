/**
 * Brand strip entries.
 *
 * The owner supplied these names for a "Trusted by brands" strip. Publishing a
 * third-party brand name on a marketing site is a public claim of a customer,
 * partnership or endorsement relationship, and reproducing a wordmark needs a
 * licence. Neither has been verified yet, so every entry ships gated.
 *
 * Nothing here is rendered publicly until, per entry:
 *   relationshipVerified  — the owner confirms a real, current relationship
 *   assetLicensed         — the brand's own authorised wordmark/logo file is on
 *                           disk at `assetPath` with written permission to use
 *   approvedBy            — the person who signed that off
 *   published             — the final publish switch
 *
 * `<BrandStrip />` renders the dark-violet monochrome wordmark strip the moment
 * entries pass all four checks, and renders an honest, non-claiming band in the
 * same visual slot until then. Names and spellings are preserved exactly as
 * supplied.
 */

export type BrandEntry = {
  /** Exact name and spelling as supplied by the owner. */
  name: string;
  /** How the monochrome wordmark is set once the relationship is approved. */
  displayName: string;
  relationshipVerified: boolean;
  assetLicensed: boolean;
  /** Path under /public to the brand's own authorised wordmark asset. */
  assetPath: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  published: boolean;
  note: string;
};

const PENDING = "Pending owner verification of the relationship and written permission to use the wordmark.";

export const BRANDS: BrandEntry[] = [
  {
    name: "mamaearth",
    displayName: "mamaearth",
    relationshipVerified: false,
    assetLicensed: false,
    assetPath: null,
    approvedBy: null,
    approvedAt: null,
    published: false,
    note: PENDING,
  },
  {
    name: "boat",
    displayName: "boat",
    relationshipVerified: false,
    assetLicensed: false,
    assetPath: null,
    approvedBy: null,
    approvedAt: null,
    published: false,
    note: PENDING,
  },
  {
    name: "plam",
    displayName: "plam",
    relationshipVerified: false,
    assetLicensed: false,
    assetPath: null,
    approvedBy: null,
    approvedAt: null,
    published: false,
    note: PENDING,
  },
  {
    name: "derma",
    displayName: "derma",
    relationshipVerified: false,
    assetLicensed: false,
    assetPath: null,
    approvedBy: null,
    approvedAt: null,
    published: false,
    note: PENDING,
  },
  {
    name: "beardo",
    displayName: "beardo",
    relationshipVerified: false,
    assetLicensed: false,
    assetPath: null,
    approvedBy: null,
    approvedAt: null,
    published: false,
    note: PENDING,
  },
  {
    name: "wow",
    displayName: "wow",
    relationshipVerified: false,
    assetLicensed: false,
    assetPath: null,
    approvedBy: null,
    approvedAt: null,
    published: false,
    note: PENDING,
  },
  {
    name: "the man company",
    displayName: "the man company",
    relationshipVerified: false,
    assetLicensed: false,
    assetPath: null,
    approvedBy: null,
    approvedAt: null,
    published: false,
    note: PENDING,
  },
];

export function publishableBrands(): BrandEntry[] {
  return BRANDS.filter(
    (brand) =>
      brand.relationshipVerified &&
      brand.assetLicensed &&
      brand.assetPath !== null &&
      brand.approvedBy !== null &&
      brand.published,
  );
}

/**
 * Honest stand-in for the same dark-violet band while the brand strip is gated.
 * These are statements about what Zybble is built for, not claims about who
 * uses it, so they are safe to publish today.
 */
export const BUILT_FOR = [
  "Podcasts",
  "Interviews",
  "Webinars",
  "Panel talks",
  "Course recordings",
  "Livestream replays",
];
