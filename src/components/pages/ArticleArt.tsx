import type { ComponentType } from "react";
import {
  CaptionsIllustration,
  CreditsIllustration,
  DevicesIllustration,
  InterviewIllustration,
  PipelineIllustration,
  PodcastIllustration,
  ScalesIllustration,
  TimelineCutIllustration,
  WaveformIllustration,
  WebinarIllustration,
} from "./illustrations";

/**
 * The drawing for each article.
 *
 * Chosen by subject rather than by category, so the ten posts do not share
 * four pictures. Category is still what the index filters on.
 */
const ART: Record<string, ComponentType<{ className?: string }>> = {
  "how-to-turn-long-videos-into-short-clips": TimelineCutIllustration,
  "how-ai-video-clipping-works": PipelineIllustration,
  "how-to-make-podcast-clips": PodcastIllustration,
  "multiple-clips-from-one-podcast": WaveformIllustration,
  "convert-interviews-into-short-videos": InterviewIllustration,
  "how-to-repurpose-youtube-videos": DevicesIllustration,
  "how-to-repurpose-webinars": WebinarIllustration,
  "how-to-add-captions-to-short-videos": CaptionsIllustration,
  "best-ai-video-repurposing-tools": ScalesIllustration,
  "ai-video-repurposing-cost-guide": CreditsIllustration,
};

export function ArticleArt({ slug, className }: { slug: string; className?: string }) {
  const Art = ART[slug] ?? TimelineCutIllustration;
  return <Art className={className} />;
}
