import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CREDIT_PACKS } from "@/content/pricing";
import { graph, softwareApplicationSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { homeFaqItems } from "@/content/faq";
import { Hero } from "@/components/marketing/Hero";
import { SampleClips } from "@/components/marketing/SampleClips";
import { WorkflowSteps } from "@/components/marketing/WorkflowSteps";
import { FeatureStorySection } from "@/components/marketing/FeatureStory";
import { Testimonials } from "@/components/marketing/Testimonials";
import { Pricing } from "@/components/marketing/Pricing";
import { ExportFormats } from "@/components/marketing/ExportFormats";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";

export const metadata: Metadata = pageMetadata({
  // The category phrase on its own, with no brand prefix. The site name is
  // still given to search engines through `WebSite.name` in the structured
  // data and through `og:site_name`, so it does not have to be repeated here.
  title: "AI Video Repurposing Tool for Short Clips",
  description:
    "Turn podcasts, interviews, webinars and long videos into short clips with AI highlight detection, speaker focused framing and automatic captions.",
  keywords:
    "AI video repurposing, video repurposing tool, AI video clips, short video generator, long video to short clips, podcast clips",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd json={graph([softwareApplicationSchema(CREDIT_PACKS)])} />
      <Hero />
      <WorkflowSteps />
      <SampleClips />
      <FeatureStorySection />
      <Testimonials />
      <Pricing showExplainer={false} />
      <ExportFormats />
      <Faq items={homeFaqItems()} />
      <FinalCta />
    </>
  );
}
