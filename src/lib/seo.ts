import type { Metadata } from "next";
import { SITE } from "@/content/site";

type PageSeo = {
  title: string;
  description: string;
  /** Route path, e.g. "/pricing". Resolved against metadataBase. */
  path: string;
  /** Legal and utility pages opt out of being the social share target. */
  ogType?: "website" | "article";
  /**
   * The root layout's title template does not apply to a page in the same
   * route segment, so "/" must spell out the brand itself.
   */
  absoluteTitle?: string;
};

/**
 * Builds a complete, self-referencing metadata object for a public page.
 * Every public route uses this so no page can quietly ship without a unique
 * title, a description or a canonical.
 */
export function pageMetadata({
  title,
  description,
  path,
  ogType = "website",
  absoluteTitle,
}: PageSeo): Metadata {
  const url = path === "/" ? "/" : path;

  // Metadata objects are merged shallowly, so declaring `openGraph` on a page
  // replaces the parent's — including the root `opengraph-image` convention.
  // The card has to be re-declared here or only "/" would ship an og:image.
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${SITE.name} — ${SITE.shortDescription}`,
  };

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: ogType,
      title: `${title} | ${SITE.name}`,
      description,
      url,
      siteName: SITE.name,
      locale: SITE.locale,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE.name}`,
      description,
      images: [image.url],
    },
  };
}
