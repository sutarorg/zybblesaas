import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { ARTICLES } from "@/content/articles";
import { ArticleGrid } from "@/components/pages/ArticleGrid";
import { CtaBand, PageHero, Section } from "@/components/pages/kit";
import { CompassIllustration } from "@/components/pages/illustrations";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description:
    "Guides and explainers on turning long videos into short clips: choosing moments, framing, captions, podcast and webinar workflows, tool comparisons and costs.",
  path: "/blog",
});

export default function BlogIndexPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Blog" },
        ]}
        eyebrow="Blog"
        title="How to get better clips"
        accent="out of the recordings you already have."
        lede="Ten guides and explainers, written for people who have to make the decision rather than read the brochure: which moments to cut, how to frame them, what captions to use, and what the tools cost."
        actions={[
          { label: "Start with the basics", href: "/blog/how-to-turn-long-videos-into-short-clips" },
          { label: "See the tools", href: "/tools" },
        ]}
        aside={<CompassIllustration />}
      />

      <Section id="articles" title="Every article." lede="Filter by kind, or read them in order.">
        <ArticleGrid articles={ARTICLES} />
      </Section>

      <CtaBand
        eyebrow="Reading is the cheap part"
        title="One recording will teach you"
        accent="more than ten guides."
        body="Pick an episode you know well, run it once with the default settings, and see which clips you would have chosen yourself. One credit per started minute of source."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read how it works", href: "/how-it-works" }}
      />
    </>
  );
}
