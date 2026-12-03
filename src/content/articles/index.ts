import type { Article } from "./types";
import {
  convertInterviewsIntoShortVideos,
  howToMakePodcastClips,
  howToTurnLongVideosIntoShortClips,
  multipleClipsFromOnePodcast,
} from "./workflow";
import {
  howToAddCaptionsToShortVideos,
  howToRepurposeWebinars,
  howToRepurposeYoutubeVideos,
} from "./formats";
import {
  aiVideoRepurposingCostGuide,
  bestAiVideoRepurposingTools,
  howAiVideoClippingWorks,
} from "./strategy";

/**
 * The published set, in the order the blog index presents them.
 *
 * Adding an article here publishes it: it appears on /blog, gets a route at
 * /blog/<slug>, and enters the sitemap. There is no draft state — a page is
 * either complete and indexable or it is not in this array.
 */
export const ARTICLES: Article[] = [
  howToTurnLongVideosIntoShortClips,
  howAiVideoClippingWorks,
  howToMakePodcastClips,
  multipleClipsFromOnePodcast,
  convertInterviewsIntoShortVideos,
  howToRepurposeYoutubeVideos,
  howToRepurposeWebinars,
  howToAddCaptionsToShortVideos,
  bestAiVideoRepurposingTools,
  aiVideoRepurposingCostGuide,
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

export const ARTICLE_CATEGORIES = [
  "Guide",
  "Explainer",
  "Comparison",
  "Pricing",
] as const;

export type { Article } from "./types";
export { tableOfContents, wordCount } from "./types";
