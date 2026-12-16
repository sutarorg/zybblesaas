import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { ARTICLES, getArticle } from "@/content/articles";
import { numberWord, numberWordLower } from "@/lib/number-words";
import {
  Band,
  Note,
  PageTitle,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";
import { ChevronRight, Clock } from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "ZYBBLE Guides — Video Repurposing How-Tos",
  description:
    "Explore practical video repurposing guides to upload long recordings, find engaging highlights and create better short form videos.",
  keywords:
    "video repurposing guides, video clipping guide, AI video tutorials, content repurposing",
  path: "/guides",
});

type Step = { slug: string; why: string };

type Path = {
  id: string;
  eyebrow: string;
  title: string;
  lede: string;
  outcome: string;
  steps: Step[];
};

const PATHS: Path[] = [
  {
    id: "start-here",
    eyebrow: "Path 1",
    title: "New to repurposing",
    lede: "Four reads, in order. By the end you will know what to cut, why the tool behaves the way it does, and how to caption the result.",
    outcome: "You can run a recording and judge what comes back.",
    steps: [
      {
        slug: "how-to-turn-long-videos-into-short-clips",
        why: "The whole process, decision by decision.",
      },
      {
        slug: "how-ai-video-clipping-works",
        why: "What the automated part reads, and why it sometimes misses.",
      },
      {
        slug: "how-to-add-captions-to-short-videos",
        why: "Styles, placement and the errors to check for.",
      },
      {
        slug: "how-to-repurpose-youtube-videos",
        why: "A concrete destination: turning a long-form catalogue into Shorts.",
      },
    ],
  },
  {
    id: "by-format",
    eyebrow: "Path 2",
    title: "By recording format",
    lede: "Podcasts, interviews and webinars each have a different frame decision and a different kind of moment worth cutting.",
    outcome: "You know which settings and which moments suit the recording in front of you.",
    steps: [
      {
        slug: "how-to-make-podcast-clips",
        why: "Settings and moment types for two-speaker shows.",
      },
      {
        slug: "multiple-clips-from-one-podcast",
        why: "The batching arithmetic that turns an episode into a week.",
      },
      {
        slug: "convert-interviews-into-short-videos",
        why: "Finding answers that carry their own question, and consent.",
      },
      {
        slug: "how-to-repurpose-webinars",
        why: "Slides, small camera tiles, and why the Q&A clips best.",
      },
    ],
  },
  {
    id: "choosing-tools",
    eyebrow: "Path 3",
    title: "Choosing and paying for a tool",
    lede: "What to compare, what the two billing models really cost, and where the differences are.",
    outcome: "You can compare tools on what they charge for, not on what they promise.",
    steps: [
      {
        slug: "best-ai-video-repurposing-tools",
        why: "The seven criteria, with a neutral table.",
      },
      {
        slug: "ai-video-repurposing-cost-guide",
        why: "Subscriptions versus one-time credits, with worked examples.",
      },
    ],
  },
  {
    id: "after-the-cut",
    eyebrow: "Path 4",
    title: "After the clip exists",
    lede: "What happens once the cut is made: being found by search, building a series, reading the numbers, reaching another language, and answering a buyer's questions.",
    outcome: "You know what to do with a finished clip once you have it.",
    steps: [
      {
        slug: "short-form-video-seo",
        why: "The words people type, and where each platform reads them.",
      },
      {
        slug: "short-form-video-series",
        why: "Turning several clips from one recording into an order.",
      },
      {
        slug: "short-form-video-analytics",
        why: "The five numbers that decide the next clip.",
      },
      {
        slug: "multilingual-short-video-localization",
        why: "Subtitles, burned-in captions and dubbing, with the review step.",
      },
      {
        slug: "product-demo-and-testimonial-videos",
        why: "One clip per buyer question, with permission and disclosure.",
      },
    ],
  },
];

const REFERENCE = [
  {
    title: "Tutorials",
    body: "Step-by-step procedures you can follow with a recording open.",
    href: "/tutorials",
    label: "Open tutorials",
  },
  {
    title: "Help Center",
    body: "Short answers to specific questions, searchable by word.",
    href: "/help-center",
    label: "Open the Help Center",
  },
  {
    title: "Free tools",
    body: "Three calculators for aspect ratios, clip length and repurposing volume.",
    href: "/tools",
    label: "Open the tools",
  },
];

export default function GuidesPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
          ]),
        ])}
      />

      {/* ---- Opening, with the four routes ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Guides" }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow>Guides</Eyebrow>
            <PageTitle
              lead={`${numberWord(ARTICLES.length)} articles.`}
              trail={`${numberWord(PATHS.length)} ways through them.`}
              className="mt-5"
            />
            <Standfirst className="mt-6">
              A blog is a pile; a guide is a route. These{" "}
              {numberWordLower(PATHS.length)} paths take you through the same{" "}
              {numberWordLower(ARTICLES.length)} articles in the order that makes
              sense for what you are trying to do.
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="#start-here" size="lg" withArrow>
                Start with path 1
              </ButtonLink>
              <ButtonLink href="/blog" variant="secondary" size="lg">
                See every article
              </ButtonLink>
            </div>
          </div>

          <nav aria-label="Reading paths">
            <ol className="divide-y divide-line border-y border-line">
              {PATHS.map((path, index) => (
                <li key={path.id}>
                  <a
                    href={`#${path.id}`}
                    className="group flex items-baseline justify-between gap-4 py-4"
                  >
                    <span className="text-lg text-body transition-colors duration-150 group-hover:text-ink">
                      <span className="mr-3 text-sm tabular-nums text-muted">
                        {index + 1}
                      </span>
                      {path.title}
                    </span>
                    <span className="shrink-0 text-sm tabular-nums text-muted">
                      {path.steps.length} reads
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </Band>

      {/* ---- The paths ---- */}
      {PATHS.map((path, pathIndex) => (
        <Band
          key={path.id}
          id={path.id}
          tone={pathIndex % 2 === 0 ? "surface" : "canvas"}
        >
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-16">
            <div className="lg:sticky lg:top-28">
              <Eyebrow>{path.eyebrow}</Eyebrow>
              <h2 className="text-feature mt-4 text-ink">{path.title}</h2>
              <p className="text-copy mt-4 text-body">{path.lede}</p>
              <p className="mt-6 border-l-2 border-violet pl-4 text-base leading-relaxed text-body">
                <strong className="font-semibold text-ink">By the end. </strong>
                {path.outcome}
              </p>
            </div>

            <ol className="border-b border-line">
              {path.steps.map((step, index) => {
                const article = getArticle(step.slug);
                if (!article) return null;
                return (
                  <li key={step.slug} className="border-t border-line">
                    <Link
                      href={`/blog/${article.slug}`}
                      className="group grid gap-2 py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6"
                    >
                      <span
                        aria-hidden="true"
                        className="text-sm font-semibold tabular-nums text-violet"
                      >
                        {pathIndex + 1}.{index + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-start gap-1.5 text-xl font-semibold text-ink transition-colors duration-150 group-hover:text-violet">
                          {article.title}
                          <ChevronRight className="mt-1.5 size-4 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
                        </span>
                        <span className="mt-2 block max-w-measure text-base leading-relaxed text-body">
                          {step.why}
                        </span>
                        <span className="mt-3 flex items-center gap-2 text-sm text-muted">
                          <Clock className="size-3.5" aria-hidden="true" />
                          {article.readingMinutes} min read · {article.category}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </Band>
      ))}

      {/* ---- Reference ---- */}
      <Band tone="canvas">
        <Eyebrow>Reference</Eyebrow>
        <h2 className="text-feature mt-4 text-ink">Not reading today?</h2>
        <p className="text-copy mt-4 max-w-[46rem] text-body">
          These three answer a question without an article in between.
        </p>
        <dl className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-3 lg:gap-12">
          {REFERENCE.map((item) => (
            <div key={item.title}>
              <dt className="text-xl font-semibold text-ink">{item.title}</dt>
              <dd className="mt-2 text-base leading-relaxed text-body">{item.body}</dd>
              <dd className="mt-3">
                <Link href={item.href} className="zy-link inline-flex min-h-6 items-center text-base">
                  {item.label}
                </Link>
              </dd>
            </div>
          ))}
        </dl>
        <Note label="How the paths were chosen" className="mt-12 max-w-[52rem]">
          <p>
            Each path is a reading order, not a prerequisite list. Path 1
            assumes nothing. Path 2 assumes you have a recording in mind. Path 3
            is for the point where the tool works and you are deciding what to
            pay for it. Path 4 is for after the cut: getting the clip found,
            measured, translated or onto a product page. If you are in a hurry,
            read the first article of the path that matches your situation and
            stop there.
          </p>
        </Note>
      </Band>

      <Band tone="ink">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow tone="onDark">Or just try it</Eyebrow>
            <h2 className="text-section mt-5 text-white">
              Reading is optional. One recording is the real tutorial.
            </h2>
            <p className="text-copy mt-5 max-w-[38rem] text-white/75">
              Upload something you know well, leave the settings alone, and
              compare the clips to the ones you would have chosen. Ten minutes,
              and it teaches more than {numberWordLower(ARTICLES.length)}{" "}
              articles.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <ButtonLink href="/pricing" variant="onDark" size="lg" withArrow>
              See the packs
            </ButtonLink>
            <Link
              href="/tutorials"
              className="inline-flex min-h-11 items-center font-semibold text-white transition-colors duration-150 hover:text-white/80"
            >
              Open the tutorials
            </Link>
          </div>
        </div>
      </Band>
    </>
  );
}
