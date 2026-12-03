import type { Metadata } from "next";
import { SITE } from "@/content/site";

type PageSeo = {
  /**
   * The exact `<title>`. Used as given: the root layout's `%s | Zybble`
   * template does not apply, and nothing is appended here either.
   */
  title: string;
  description: string;
  /** Route path, e.g. "/pricing". Resolved against metadataBase. */
  path: string;
  /** Legal and utility pages opt out of being the social share target. */
  ogType?: "website" | "article";
  /** Comma-separated meta keywords, rendered verbatim. */
  keywords?: string;
};

/**
 * Builds a complete, self-referencing metadata object for a public page.
 * Every public route uses this so no page can quietly ship without a unique
 * title, a description or a canonical.
 *
 * The title is absolute on purpose. The brand is not appended to it, and the
 * same string is used for the document title, `og:title` and `twitter:title`
 * so the three cannot drift apart.
 */
export function pageMetadata({
  title,
  description,
  path,
  ogType = "website",
  keywords,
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
    title: { absolute: title },
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: url },
    openGraph: {
      type: ogType,
      title,
      description,
      url,
      siteName: SITE.name,
      locale: SITE.locale,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}
