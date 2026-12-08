import { SITE } from "@/content/site";

/**
 * JSON-LD builders.
 *
 * Policy for this codebase, decided in Phase 2 after reading Google's current
 * structured data documentation:
 *
 *  - Only types that describe what a page actually *is* are emitted. Schema is
 *    not bolted onto pages to farm SERP decoration.
 *  - **No FAQPage.** Google retired the FAQ rich result on 7 May 2026 and
 *    removed Search Console reporting and Rich Results Test support shortly
 *    after. Our FAQs are real and visible; marking them up would add weight
 *    for a feature that no longer exists.
 *  - **No AggregateRating, no Review, no ratingCount, no userInteractionCount.**
 *    Zybble has no collected reviews. Inventing them would be both a Google
 *    policy violation and a lie. This also means the SoftwareApplication rich
 *    result (which requires aggregateRating or review) is out of reach, and
 *    that is the correct outcome — the markup stays accurate and becomes
 *    eligible automatically once real reviews exist.
 *  - **VideoObject is gated.** See `videoObject()` below.
 */

const abs = (path: string) => new URL(path, SITE.url).toString();

/**
 * The name every node carries.
 *
 * Google takes the site name shown above a search result from `WebSite.name`,
 * and falls back to `og:site_name`, the home page title and finally the bare
 * domain when it cannot find one. All of those say ZYBBLE — the wordmark the
 * logo sets — so the result reads the same whichever signal Google uses.
 * Sentence-case "Zybble" is left for running text, which is not a name field.
 */
const NAME = SITE.wordmark;

type JsonLd = Record<string, unknown>;

/** Stable @id so every graph node references the same organisation entity. */
export const ORG_ID = `${SITE.url}#organization`;
export const SITE_ID = `${SITE.url}#website`;

export function organizationSchema(): JsonLd {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: NAME,
    url: SITE.url,
    description: SITE.description,
    logo: {
      "@type": "ImageObject",
      url: abs("/opengraph-image"),
      width: 1200,
      height: 630,
    },
    // `sameAs` is omitted deliberately: no social profile has been verified as
    // genuinely belonging to Zybble. It is populated from SITE.social when one
    // is confirmed.
    ...(SITE.social.length > 0
      ? { sameAs: SITE.social.map((profile) => profile.href) }
      : {}),
  };
}

export function websiteSchema(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: SITE.url,
    name: NAME,
    description: SITE.description,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
    // No SearchAction: the sitelinks search box was retired by Google in
    // November 2024, and this site has no internal search endpoint to point at.
  };
}

/**
 * SoftwareApplication for the product pages.
 *
 * Prices are the real one-time credit packs. `offers` is an AggregateOffer
 * over the three packs rather than a single price, because that is what is
 * actually sold.
 */
export function softwareApplicationSchema(packs: Array<{
  name: string;
  priceUsd: number;
}>): JsonLd {
  const prices = packs.map((pack) => pack.priceUsd);

  return {
    "@type": "SoftwareApplication",
    name: NAME,
    description: SITE.description,
    url: SITE.url,
    applicationCategory: "MultimediaApplication",
    applicationSubCategory: "Video editing",
    operatingSystem: "Web browser",
    publisher: { "@id": ORG_ID },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: Math.min(...prices).toFixed(2),
      highPrice: Math.max(...prices).toFixed(2),
      offerCount: packs.length,
      offers: packs.map((pack) => ({
        "@type": "Offer",
        name: `${pack.name} credit pack`,
        price: pack.priceUsd.toFixed(2),
        priceCurrency: "USD",
        category: "One-time purchase",
      })),
    },
  };
}

export function breadcrumbSchema(
  trail: Array<{ name: string; path: string }>,
): JsonLd {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: abs(crumb.path),
    })),
  };
}

export function blogPostingSchema(post: {
  title: string;
  description: string;
  slug: string;
  published: string;
  updated: string;
  wordCount: number;
  /** Absolute path of the share image. Defaults to the site-wide card. */
  image?: string;
}): JsonLd {
  return {
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: abs(`/blog/${post.slug}`),
    mainEntityOfPage: { "@type": "WebPage", "@id": abs(`/blog/${post.slug}`) },
    datePublished: post.published,
    dateModified: post.updated,
    wordCount: post.wordCount,
    inLanguage: "en",
    // Attributed to the organisation, not a person. Google's October 2026
    // helpful-content guidance names fabricated author profiles as a
    // low-quality signal, and no individual byline has been verified.
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    image: abs(post.image ?? "/opengraph-image"),
  };
}

/**
 * VideoObject — deliberately gated.
 *
 * Two independent reasons it is not emitted today:
 *
 *  1. Rights. The sample clips are third-party footage whose licence is
 *     unverified (see docs/ASSET_REGISTER.md). Declaring them as Zybble's
 *     video content would be a claim we cannot support.
 *  2. Eligibility. Google indexes a video only when it sits on a *watch page*
 *     whose main purpose is that single video. The clips appear in a carousel
 *     on pages about the product, which is not a watch page, so the markup
 *     could not produce a video result even if rights were clear.
 *
 * The builder is kept complete and correct so that the day both conditions are
 * met, one flag change ships valid markup.
 */
export function videoObject(video: {
  name: string;
  description: string;
  thumbnailUrl: string;
  contentUrl: string;
  uploadDate: string;
  durationSeconds: number;
  rightsCleared: boolean;
  onWatchPage: boolean;
}): JsonLd | null {
  if (!video.rightsCleared || !video.onWatchPage) return null;

  const minutes = Math.floor(video.durationSeconds / 60);
  const seconds = video.durationSeconds % 60;

  return {
    "@type": "VideoObject",
    name: video.name,
    description: video.description,
    thumbnailUrl: abs(video.thumbnailUrl),
    contentUrl: abs(video.contentUrl),
    uploadDate: video.uploadDate,
    duration: `PT${minutes}M${seconds}S`,
  };
}

/** Wraps nodes in a single @graph so one script tag covers the page. */
export function graph(nodes: Array<JsonLd | null>): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": nodes.filter((node): node is JsonLd => node !== null),
  });
}
