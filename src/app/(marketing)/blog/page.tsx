import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { ARTICLES } from "@/content/articles";
import { numberWord, numberWordLower } from "@/lib/number-words";
import { ArticleGrid } from "@/components/site/ArticleGrid";
import {
  Band,
  ClosingBand,
  Head,
  PageTitle,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { ArticleFigure } from "@/components/site/figures-blog";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  title: "ZYBBLE Blog — AI Video Clipping and Repurposing",
  description:
    "Explore practical advice on AI video clipping, podcast repurposing, short form content creation, automatic captions and efficient video editing workflows.",
  keywords:
    "video repurposing blog, AI video editing tips, podcast clipping guides, short form video strategies",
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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <Eyebrow>Blog</Eyebrow>
            <PageTitle
              lead="How to get better clips"
              trail="out of the recordings you already have."
              className="mt-5"
            />
            <Standfirst className="mt-6">
              {`${numberWord(ARTICLES.length)} guides and explainers, written for people who have to make the decision rather than read the brochure: which moments to cut, how to frame them, what captions to use, how people find them, and what the tools cost.`}
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink
                href="/blog/how-to-turn-long-videos-into-short-clips"
                size="lg"
                withArrow
              >
                Start with the basics
              </ButtonLink>
              <ButtonLink href="/tools" variant="secondary" size="lg">
                See the tools
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <ArticleFigure />
          </div>
        </div>
      </Band>

      {/* ---- Every article ---- */}
      <Band id="articles" tone="surface">
        <Head
          kicker="Articles"
          title="Every article."
          lede="Filter by kind, or read them in order."
        />
        <div className="mt-10 lg:mt-14">
          <ArticleGrid articles={ARTICLES} />
        </div>
      </Band>

      <ClosingBand
        kicker="Reading is the cheap part"
        title={
          <>
            One recording will teach you
            <br />
            <span className="font-normal text-white/70">
              more than {numberWordLower(ARTICLES.length)} guides.
            </span>
          </>
        }
        body="Pick an episode you know well, run it once with the default settings, and see which clips you would have chosen yourself. One credit per started minute of source."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read how it works", href: "/how-it-works" }}
      />
    </>
  );
}
