import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";
import { ARTICLES } from "@/content/articles";
import { COMPETITORS } from "@/content/competitors";
import { TOOLS } from "@/content/tools";

/**
 * Every public route, generated from the same content modules the pages
 * render from — so a new article or comparison page cannot be published
 * without appearing here.
 *
 * Private application routes (Phase 2+ of the product build: /app/*, auth,
 * billing) must never be added. Nothing in this file touches them.
 *
 * Keep in sync with docs/ROUTE_MANIFEST.md.
 */

type Entry = {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  lastModified?: string;
};

const CORE: Entry[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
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

/** Phase 2 search-intent landing pages. */
const SOLUTIONS: Entry[] = [
  { path: "/ai-video-repurposing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/ai-clip-generator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/long-video-to-shorts", priority: 0.9, changeFrequency: "monthly" },
  { path: "/podcast-clip-maker", priority: 0.9, changeFrequency: "monthly" },
  { path: "/webinar-to-clips", priority: 0.8, changeFrequency: "monthly" },
  { path: "/for-content-creators", priority: 0.8, changeFrequency: "monthly" },
  { path: "/for-agencies", priority: 0.8, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const defaultModified = new Date("2026-12-01T00:00:00+00:00");

  const comparison: Entry[] = [
    { path: "/compare", priority: 0.8, changeFrequency: "monthly" },
    ...COMPETITORS.map((competitor) => ({
      path: `/compare/${competitor.slug}-alternative`,
      priority: 0.8,
      changeFrequency: "monthly" as const,
    })),
  ];

  const tools: Entry[] = [
    { path: "/tools", priority: 0.6, changeFrequency: "monthly" },
    ...TOOLS.map((tool) => ({
      path: `/tools/${tool.slug}`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
  ];

  const blog: Entry[] = [
    { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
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
