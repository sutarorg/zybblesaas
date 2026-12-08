import type { Metadata } from "next";
import { SITE } from "@/content/site";

type PageSeo = {
  /**
   * The exact `<title>`. Used as given: the root layout's `%s | ZYBBLE`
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
  /**
   * ISO dates for `article:published_time` and `article:modified_time`.
   * Only rendered when `ogType` is `"article"`.
   */
  publishedTime?: string;
  modifiedTime?: string;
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
  publishedTime,
  modifiedTime,
}: PageSeo): Metadata {
  const url = path === "/" ? "/" : path;

  // Metadata objects are merged shallowly, so declaring `openGraph` on a page
  // replaces the parent's — including the root `opengraph-image` convention.
  // The card has to be re-declared here or only "/" would ship an og:image.
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${SITE.wordmark} — ${SITE.shortDescription}`,
  };

  const shared = {
    title,
    description,
    url,
    // The site's name for search engines and social cards. `og:site_name` is
    // one of the signals Google reads for the site name shown above a result.
    siteName: SITE.wordmark,
    locale: SITE.locale,
    images: [image],
  };

  // The dates belong to the article type only; putting them on a website
  // card would be a claim the page cannot support.
  const openGraph: Metadata["openGraph"] =
    ogType === "article"
      ? { ...shared, type: "article", publishedTime, modifiedTime }
      : { ...shared, type: "website" };

  return {
    title: { absolute: title },
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: url },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}
