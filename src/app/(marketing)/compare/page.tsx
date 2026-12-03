import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  COMPARISON_ROWS,
  COMPETITORS,
  COMPETITORS_VERIFIED_ON,
} from "@/content/pages/competitors";
import {
  Accordion,
  Callout,
  CardGrid,
  CtaBand,
  NumberedSteps,
  PageHero,
  Section,
  Tile,
} from "@/components/pages/kit";
import { ScalesIllustration } from "@/components/pages/illustrations";
import { ChevronRight } from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "Compare AI Video Tools",
  description:
    "Compare popular AI video clipping tools by pricing, billing models, clip generation, captions, editing capabilities and supported workflows.",
  keywords:
    "AI video tools comparison, video repurposing comparison, AI clip generator comparison, video editing software",
  path: "/compare",
});

const FAIR_TEST = [
  {
    title: "Use one source video",
    body: "A recording you know well, 30 to 60 minutes, clear speech, at least two voices. Your own judgement is the instrument, so the sample has to be one you can judge.",
  },
  {
    title: "Ask for the same thing",
    body: "The same clip count, the same length range, the same aspect ratio and the same caption style on every tool.",
  },
  {
    title: "Review once, without re-running",
    body: "Apply the stranger test to each clip and count how many pass. A tool that returns twelve clips of which two are usable is worse than one that returns five of which four are usable.",
  },
  {
    title: "Check the frame and the captions",
    body: "Is the speaker in shot for the whole clip? Is every caption word right, especially names and numbers?",
  },
  {
    title: "Note the work after the job",
    body: "What did you have to do to get from the tool's output to a posted clip: download, edit, re-run, upload, schedule?",
  },
  {
    title: "Then read the bill",
    body: "Including what happens if you stop using the tool next month. That single question separates a subscription from a one-time purchase.",
  },
];

const NOT_HAVING = [
  {
    title: "No publishing or scheduling",
    body: "Zybble does not post, queue or connect to any social account. If you want one tool to clip and publish, another product is the right choice.",
  },
  {
    title: "No free tier",
    body: "The smallest pack is $9 for 100 credits. There is no trial tier and no watermarked free plan.",
  },
  {
    title: "No team seats or workspaces",
    body: "One account, one login. There is no client portal, no review link and no roles.",
  },
  {
    title: "No in-app editor",
    body: "No timeline, no b-roll, no hook titles, no virality score. You preview and download; the editing happens elsewhere.",
  },
];

const FAQ = [
  {
    question: "Why does Zybble not publish to social platforms?",
    answer:
      "Because publishing requires access to your accounts, and a tool that holds those credentials can post the wrong thing at the wrong time. Stopping at the download means there is nothing to connect and no permissions to grant. It is a trade-off: you give up convenience for control.",
  },
  {
    question: "Are these figures fair to the other tools?",
    answer:
      "They are read from each vendor's own pricing page, with the date shown. Where a vendor's pages disagree or a detail was not visible, the page says so rather than filling the gap. No third-party summaries were used.",
  },
  {
    question: "Which tool is cheapest?",
    answer:
      "It depends on the pattern. For steady weekly use the four are within a few dollars of each other. For bursty use with quiet months, a one-time pack is far cheaper, because a subscription bills the same in a month with no processing. The cost guide works through both patterns.",
  },
  {
    question: "Does any of them work on videos without speech?",
    answer:
      "No. All four work from a transcript of the audio. Music videos, silent footage and montage edits have nothing for them to find.",
  },
];

export default function ComparePage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Compare", path: "/compare" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Compare" },
        ]}
        eyebrow="Compare"
        title="Four tools."
        accent="One table. No adjectives."
        lede="The products in this category do the same core job and differ in how they charge, what they include and what they leave to you. This page puts the differences in one place, using figures from each vendor's own pricing page."
        actions={[
          { label: "See the table", href: "#table" },
          { label: "Read the cost guide", href: "/blog/ai-video-repurposing-cost-guide" },
        ]}
        aside={<ScalesIllustration />}
      />

      <Section
        id="table"
        eyebrow="Side by side"
        title="The facts that decide the choice."
        lede={`US list prices as published by each vendor on ${COMPETITORS_VERIFIED_ON}.`}
      >
        <div className="overflow-x-auto rounded-tile bg-white">
          <table className="w-full min-w-[52rem] border-collapse text-left">
            <caption className="sr-only">
              Comparison of Zybble, OpusClip, Klap and Vizard
            </caption>
            <thead>
              <tr className="border-b border-line bg-surface">
                <th scope="col" className="px-5 py-4 text-sm font-semibold text-ink">
                  What to compare
                </th>
                <th scope="col" className="px-5 py-4 text-sm font-semibold text-violet">
                  Zybble
                </th>
                {COMPETITORS.map((competitor) => (
                  <th key={competitor.slug} scope="col" className="px-5 py-4 text-sm font-semibold text-ink">
                    {competitor.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label} className="border-t border-line">
                  <th scope="row" className="px-5 py-4 align-top text-sm font-medium text-ink">
                    {row.label}
                  </th>
                  <td className="bg-violet-tint/40 px-5 py-4 align-top text-sm leading-relaxed text-ink">
                    {row.zybble}
                  </td>
                  <td className="px-5 py-4 align-top text-sm leading-relaxed text-body">
                    {row.opusclip}
                  </td>
                  <td className="px-5 py-4 align-top text-sm leading-relaxed text-body">
                    {row.klap}
                  </td>
                  <td className="px-5 py-4 align-top text-sm leading-relaxed text-body">
                    {row.vizard}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="Where the numbers come from" className="mt-6">
          <p>
            Each vendor’s own pricing page:{" "}
            <a href="https://www.opus.pro/pricing" className="zy-link" rel="noreferrer" target="_blank">
              OpusClip
            </a>
            ,{" "}
            <a href="https://klap.app/pricing" className="zy-link" rel="noreferrer" target="_blank">
              Klap
            </a>{" "}
            and{" "}
            <a href="https://vizard.ai/pricing" className="zy-link" rel="noreferrer" target="_blank">
              Vizard
            </a>
            . “Not stated in the plan cards” means the plan cards do not mention
            it; it is not a claim that the feature is absent. Prices change
            without notice and several vendors vary prices by region.
          </p>
        </Callout>
      </Section>

      <Section
        eyebrow="Individual comparisons"
        title="Each alternative,"
        accent="on its own page."
        lede="The same figures, with the cases where the other tool is the better choice."
      >
        <CardGrid columns={3}>
          {COMPETITORS.map((competitor) => (
            <Link
              key={competitor.slug}
              href={`/compare/${competitor.slug}`}
              className="group flex h-full flex-col rounded-tile bg-surface p-6 transition-colors duration-150 hover:bg-surface-2 sm:p-7"
            >
              <h3 className="flex items-center gap-1.5 text-xl font-semibold text-ink group-hover:text-violet">
                {competitor.name} alternative
                <ChevronRight className="size-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
              </h3>
              <p className="mt-2.5 flex-1 text-base leading-relaxed text-body">
                {competitor.positioning}
              </p>
              <p className="mt-5 rounded-card bg-white px-4 py-3 text-sm leading-relaxed text-muted">
                {competitor.billingModel}
              </p>
            </Link>
          ))}
        </CardGrid>
      </Section>

      <Section
        eyebrow="Honesty"
        title="What Zybble does not have."
        lede="A comparison that only argues one way is an advertisement. These four are real gaps."
      >
        <CardGrid columns={2}>
          {NOT_HAVING.map((item) => (
            <Tile key={item.title}>
              <h3 className="text-xl text-ink">{item.title}</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">{item.body}</p>
            </Tile>
          ))}
        </CardGrid>
      </Section>

      <Section
        eyebrow="Method"
        title="How to run"
        accent="a fair comparison."
        lede="Comparing tools on their own sample clips tells you almost nothing. Run the same test on each one."
      >
        <NumberedSteps items={FAIR_TEST} />
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions about the comparison.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <CtaBand
        title="The fairest test"
        accent="is your own recording."
        body="Run one video you know well through Zybble and count the clips you would have chosen. One credit per started minute of source, and the credits do not expire."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read the cost guide", href: "/blog/ai-video-repurposing-cost-guide" }}
      />
    </>
  );
}
