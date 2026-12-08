import type { Article } from "./types";
import howToTurnLongVideosIntoShortClips from "./how-to-turn-long-videos-into-short-clips";
import howAiVideoClippingWorks from "./how-ai-video-clipping-works";
import howToMakePodcastClips from "./how-to-make-podcast-clips";
import multipleClipsFromOnePodcast from "./multiple-clips-from-one-podcast";
import convertInterviewsIntoShortVideos from "./convert-interviews-into-short-videos";
import howToRepurposeYoutubeVideos from "./how-to-repurpose-youtube-videos";
import howToRepurposeWebinars from "./how-to-repurpose-webinars";
import howToAddCaptionsToShortVideos from "./how-to-add-captions-to-short-videos";
import shortFormVideoSeo from "./short-form-video-seo";
import shortFormVideoSeries from "./short-form-video-series";
import shortFormVideoAnalytics from "./short-form-video-analytics";
import multilingualShortVideoLocalization from "./multilingual-short-video-localization";
import productDemoAndTestimonialVideos from "./product-demo-and-testimonial-videos";
import bestAiVideoRepurposingTools from "./best-ai-video-repurposing-tools";
import aiVideoRepurposingCostGuide from "./ai-video-repurposing-cost-guide";

/**
 * The article registry.
 *
 * Order is editorial: the general guide first, the explainer second, then the
 * format-specific guides, then the topic guides (search, series, analytics,
 * languages, product clips), then the comparison and the cost guide.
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
  shortFormVideoSeo,
  shortFormVideoSeries,
  shortFormVideoAnalytics,
  multilingualShortVideoLocalization,
  productDemoAndTestimonialVideos,
  bestAiVideoRepurposingTools,
  aiVideoRepurposingCostGuide,
];

export const ARTICLE_SLUGS: string[] = ARTICLES.map((article) => article.slug);

export const ARTICLE_CATEGORIES = ["Guide", "Explainer", "Comparison", "Pricing"] as const;

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

export type { Article } from "./types";
export { articleSections, articleWordCount } from "./types";
