import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CREDIT_PACKS } from "@/content/pricing";
import { graph, softwareApplicationSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Hero } from "@/components/marketing/Hero";
import { TrustBand } from "@/components/marketing/TrustBand";
import { SampleClips } from "@/components/marketing/SampleClips";
import { WorkflowSteps } from "@/components/marketing/WorkflowSteps";
import { FeatureStorySection } from "@/components/marketing/FeatureStory";
import { Testimonials } from "@/components/marketing/Testimonials";
import { Pricing } from "@/components/marketing/Pricing";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";

export const metadata: Metadata = pageMetadata({
  title: "Turn long videos into short clips with AI",
  absoluteTitle: "Zybble — Turn long videos into short clips with AI",
  description:
    "Zybble turns podcasts, interviews and long-form videos into short-form clips. Upload once, generate multiple clips and download content ready to share.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd json={graph([softwareApplicationSchema(CREDIT_PACKS)])} />
      <Hero />
      <TrustBand />
      <SampleClips />
      <WorkflowSteps />
      <FeatureStorySection />
      <Testimonials />
      <Pricing showExplainer={false} />
      <Faq />
      <FinalCta />
    </>
  );
}
