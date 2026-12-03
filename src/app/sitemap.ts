import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";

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

const COMPARISON_SLUGS = [
  "opusclip-alternative",
  "klap-alternative",
  "vizard-alternative",
];

const TOOL_SLUGS = [
  "clip-duration-calculator",
  "video-aspect-ratio-calculator",
  "video-repurposing-calculator",
];

const ARTICLE_SLUGS = [
  "how-to-turn-long-videos-into-short-clips",
  "how-ai-video-clipping-works",
  "how-to-make-podcast-clips",
  "multiple-clips-from-one-podcast",
  "convert-interviews-into-short-videos",
  "how-to-repurpose-youtube-videos",
  "how-to-repurpose-webinars",
  "how-to-add-captions-to-short-videos",
  "best-ai-video-repurposing-tools",
  "ai-video-repurposing-cost-guide",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const defaultModified = new Date("2026-12-03T00:00:00+00:00");

  const comparison: Entry[] = [
    { path: "/compare", priority: 0.8, changeFrequency: "monthly" },
    ...COMPARISON_SLUGS.map((slug) => ({
      path: `/compare/${slug}`,
      priority: 0.8,
      changeFrequency: "monthly" as const,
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
    { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
    ...ARTICLE_SLUGS.map((slug) => ({
      path: `/blog/${slug}`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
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
