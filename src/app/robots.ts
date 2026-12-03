import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";

/**
 * Everything public is crawlable. The disallow list covers the routes the
 * application will occupy in later phases — adding them now means an
 * authenticated area can never be accidentally exposed to crawling the day
 * it ships.
 *
 * Note that robots.txt prevents crawling, not indexing. Any private route
 * that must stay out of the index also needs a `noindex` header or meta tag,
 * which is set per route when those routes are built.
 *
 * The authentication pages (/login, /signup, /forgot-password,
 * /reset-password, /verify-email) are deliberately NOT disallowed. They carry
 * `noindex` from `(auth)/layout.tsx`, and a crawler has to be able to fetch a
 * page to see that directive — blocking them in robots.txt would hide it and
 * could still leave bare URLs in the index.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          // The administration panel. Every route under it also carries
          // `noindex` from `(admin)/layout.tsx`; this stops the crawl budget
          // being spent on pages that always redirect to login. It is the
          // one area of the site where a bare URL in a search index would be
          // a disclosure rather than a nuisance.
          "/admin/",
          // The authenticated customer dashboard. Every route under it also
          // carries `noindex` from `(dashboard)/layout.tsx`; this stops the
          // crawl budget being spent on pages that always redirect to login.
          "/dashboard/",
          "/app/",
          "/api/",
          "/account/",
          "/billing/",
          "/checkout/",
          // Transactional callback. Nothing useful to crawl and the URL
          // carries link tokens.
          "/auth/",
        ],
      },
    ],
    sitemap: new URL("/sitemap.xml", SITE.url).toString(),
    host: SITE.url,
  };
}
