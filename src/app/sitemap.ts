import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { ARTICLES } from "@/content/articles";
import { COMPETITORS } from "@/content/pages/competitors";

/**
 * Every public route. Keep this file, docs/ROUTE_MANIFEST.md and the
 * footer/nav in sync: a route in one and not the others is a bug.
 *
 * Private application routes (/dashboard/*, /admin/*, /api/*) must never be
 * added. Nothing in this file touches them.
 */

type Entry = {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  lastModified?: string;
};

const CORE: Entry[] = [
  // Dated because the home page's title, site name, logo and calls to action
  // changed between 8 and 10 December 2026, the calls to action last.
  // `lastModified` is the hint Google uses to decide when to recrawl, so a
  // stale result is not left standing.
  { path: "/", priority: 1, changeFrequency: "weekly", lastModified: "2026-12-10" },
  { path: "/features", priority: 0.9, changeFrequency: "monthly" },
  { path: "/how-it-works", priority: 0.9, changeFrequency: "monthly" },
  { path: "/examples", priority: 0.8, changeFrequency: "monthly" },
  { path: "/pricing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.6, changeFrequency: "yearly" },
  { path: "/guides", priority: 0.6, changeFrequency: "monthly" },
  { path: "/tutorials", priority: 0.6, changeFrequency: "monthly" },
  { path: "/help-center", priority: 0.7, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  { path: "/refund-policy", priority: 0.3, changeFrequency: "yearly" },
];

/** Search-intent landing pages. */
const SOLUTIONS: Entry[] = [
  { path: "/ai-video-repurposing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/ai-clip-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/long-video-to-shorts", priority: 0.9, changeFrequency: "monthly" },
  { path: "/podcast-clip-maker", priority: 0.9, changeFrequency: "monthly" },
  { path: "/webinar-to-clips", priority: 0.8, changeFrequency: "monthly" },
  { path: "/for-content-creators", priority: 0.8, changeFrequency: "monthly" },
  { path: "/for-agencies", priority: 0.8, changeFrequency: "monthly" },
];

/**
 * The date the comparison pages were last changed: five vendors were added on
 * 8 December 2026. The detail URLs themselves come from `COMPETITORS`, so a
 * new comparison page is in the sitemap the moment its record exists.
 */
const COMPARISON_UPDATED = "2026-12-08";

const TOOL_SLUGS = [
  "clip-duration-calculator",
  "video-aspect-ratio-calculator",
  "video-repurposing-calculator",
];

/**
 * The most recent `updated` date in the registry, as an ISO date string.
 *
 * ISO dates sort lexicographically, so the comparison needs no parsing. The
 * index is dated by the newest article rather than by a constant, so adding
 * an article is the only step needed to keep `/blog` honest.
 */
const latestArticleUpdate = ARTICLES.reduce(
  (latest, article) => (article.updated > latest ? article.updated : latest),
  ARTICLES[0]?.updated ?? "2026-12-03",
);

export default function sitemap(): MetadataRoute.Sitemap {
  const defaultModified = new Date("2026-12-03T00:00:00+00:00");

  const comparison: Entry[] = [
    {
      path: "/compare",
      priority: 0.8,
      changeFrequency: "monthly",
      lastModified: COMPARISON_UPDATED,
    },
    ...COMPETITORS.map((competitor) => ({
      path: `/compare/${competitor.slug}`,
      priority: 0.8,
      changeFrequency: "monthly" as const,
      lastModified: COMPARISON_UPDATED,
    })),
  ];

  const tools: Entry[] = [
    { path: "/tools", priority: 0.6, changeFrequency: "monthly" },
    ...TOOL_SLUGS.map((slug) => ({
      path: `/tools/${slug}`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
  ];

  const blog: Entry[] = [
    {
      path: "/blog",
      priority: 0.7,
      changeFrequency: "weekly",
      lastModified: latestArticleUpdate,
    },
    ...ARTICLES.map((article) => ({
      path: `/blog/${article.slug}`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
      lastModified: article.updated,
    })),
  ];

  return [...CORE, ...SOLUTIONS, ...comparison, ...tools, ...blog].map(
    (entry) => ({
      url: new URL(entry.path, SITE.url).toString(),
      lastModified: entry.lastModified
        ? new Date(entry.lastModified)
        : defaultModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    }),
  );
}
