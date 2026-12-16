import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  COMPARISON_ROWS,
  COMPARISON_TOOL_COUNT_LABEL,
  COMPETITORS,
  ZYBBLE_KEY,
  ZYBBLE_VERIFIED_ON,
} from "@/content/pages/competitors";
import {
  Band,
  ClosingBand,
  FaqList,
  Head,
  Note,
  PageTitle,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import { ScrollTable } from "@/components/site/ScrollTable";
import { ColumnsFigure } from "@/components/site/figures-compare";
import { ButtonLink } from "@/components/ui/Button";
import { ChevronRight, Close } from "@/components/ui/Icons";
import { Eyebrow } from "@/components/ui/Section";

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
      "They are read from each vendor's own pricing page, with the date shown, and where a detail comes from the vendor's help centre the comparison page for that vendor links to it. Where a vendor's pages disagree or a detail was not visible, the page says so rather than filling the gap. No third-party summaries were used.",
  },
  {
    question: "Which tool is cheapest?",
    answer:
      "It depends on the pattern. The entry subscriptions here run from $9.90 to $24 a month, and a one-time pack starts at $9. For bursty use with quiet months, a one-time pack is far cheaper, because a subscription bills the same in a month with no processing. The cost guide works through both patterns.",
  },
  {
    question: "Does any of them work on videos without speech?",
    answer:
      "No. Every product here works from words — a transcript of the audio, or captions that are already on the video. Music videos, silent footage and montage edits have nothing for them to find.",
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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Compare" }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <Eyebrow>Compare</Eyebrow>
            <PageTitle
              lead={`${COMPARISON_TOOL_COUNT_LABEL} tools.`}
              trail="One table. No adjectives."
              className="mt-5"
            />
            <Standfirst className="mt-6">
              The products in this category do the same core job and differ in
              how they charge, what they include and what they leave to you.
              This page puts the differences in one place, using figures from
              each vendor&rsquo;s own pricing page.
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="#table" size="lg" withArrow>
                See the table
              </ButtonLink>
              <ButtonLink
                href="/blog/ai-video-repurposing-cost-guide"
                variant="secondary"
                size="lg"
              >
                Read the cost guide
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <ColumnsFigure />
          </div>
        </div>
      </Band>

      {/* ---- The table ---- */}
      <Band id="table" tone="surface">
        <Head
          kicker="Side by side"
          title="The facts that decide the choice."
          lede="US list prices as published by each vendor, read on the date under its name. Zybble’s column is checked against the product itself."
        />
        {/*
          Ten columns do not fit a laptop, so the table scrolls sideways inside
          its own box and the first column stays put.
        */}
        <p className="mt-8 mb-3 text-sm text-muted sm:hidden">
          Swipe the table sideways to see all {COMPETITORS.length + 1} tools.
        </p>
        <ScrollTable label="Comparison table" className="mt-8 sm:mt-10">
          <table className="w-full min-w-[104rem] border-collapse text-left">
            <caption className="sr-only">
              Comparison of Zybble, {COMPETITORS.map((competitor) => competitor.name).join(", ")}
            </caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-10 w-[8.5rem] min-w-[8.5rem] border-b border-r border-line bg-white px-4 py-4 align-bottom text-xs font-semibold tracking-[0.1em] text-muted uppercase sm:w-[11rem] sm:min-w-[11rem] sm:px-5"
                >
                  What to compare
                </th>
                <th
                  scope="col"
                  className="min-w-[10.5rem] border-b border-line bg-violet-tint px-5 py-4 align-bottom text-base font-semibold text-violet"
                >
                  Zybble
                  <span className="mt-1 block text-xs font-normal tracking-normal text-muted">
                    Checked {ZYBBLE_VERIFIED_ON}
                  </span>
                </th>
                {COMPETITORS.map((competitor) => (
                  <th
                    key={competitor.slug}
                    scope="col"
                    className="min-w-[10.5rem] border-b border-line bg-white px-5 py-4 align-bottom text-base font-semibold text-ink"
                  >
                    {competitor.name}
                    <span className="mt-1 block text-xs font-normal text-muted">
                      Read {competitor.verifiedOn}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 border-b border-r border-line bg-white px-4 py-4 align-top text-sm font-semibold text-ink sm:px-5"
                  >
                    {row.label}
                  </th>
                  <td className="border-b border-line bg-violet-tint/60 px-5 py-4 align-top text-sm leading-relaxed text-ink">
                    {row.cells[ZYBBLE_KEY]}
                  </td>
                  {COMPETITORS.map((competitor) => (
                    <td
                      key={competitor.slug}
                      className="border-b border-line bg-white px-5 py-4 align-top text-sm leading-relaxed text-body"
                    >
                      {row.cells[competitor.slug]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollTable>
        <Note label="Where the numbers come from" className="mt-8 max-w-[52rem]">
          <p>
            Each vendor&rsquo;s own pricing page:{" "}
            {COMPETITORS.map((competitor, index) => (
              <span key={competitor.slug}>
                {index > 0
                  ? index === COMPETITORS.length - 1
                    ? " and "
                    : ", "
                  : ""}
                <a
                  href={competitor.pricingUrl}
                  className="zy-link"
                  rel="noreferrer"
                  target="_blank"
                >
                  {competitor.name}
                </a>
              </span>
            ))}
            . Where a detail comes from a vendor&rsquo;s help centre, that
            vendor&rsquo;s comparison page links to it. &ldquo;Not stated&rdquo;
            means the vendor&rsquo;s pages do not mention it; it is not a claim
            that the feature is absent. Prices change without notice and several
            vendors vary prices by region.
          </p>
        </Note>
      </Band>

      {/* ---- Individual comparisons ---- */}
      <Band tone="canvas">
        <Head
          kicker="Individual comparisons"
          title="Each alternative, on its own page."
          lede="The same figures, with the cases where the other tool is the better choice."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {COMPETITORS.map((competitor) => (
            <li key={competitor.slug}>
              <Link
                href={`/compare/${competitor.slug}`}
                className="group flex h-full flex-col rounded-tile bg-surface p-6 transition-colors duration-150 hover:bg-surface-2"
              >
                <h3 className="flex items-center gap-1.5 text-lg font-semibold text-ink transition-colors duration-150 group-hover:text-violet">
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
            </li>
          ))}
        </ul>
      </Band>

      {/* ---- Honesty ---- */}
      <Band tone="surface">
        <Head
          kicker="Honesty"
          title="What Zybble does not have."
          lede="A comparison that only argues one way is an advertisement. These gaps are real."
        />
        <ul className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:mt-14 lg:gap-x-12 lg:gap-y-10">
          {NOT_HAVING.map((item) => (
            <li key={item.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill bg-surface-2 text-muted"
              >
                <Close className="size-3.5" />
              </span>
              <div>
                <h3 className="text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Band>

      {/* ---- Method ---- */}
      <Band tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>Method</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              How to run a fair comparison.
            </h2>
            <p className="text-copy mt-4 text-body">
              Comparing tools on their own sample clips tells you almost
              nothing. Run the same test on each one.
            </p>
          </div>
          <Steps
            items={FAIR_TEST.map((item) => (
              <>
                <h3 className="text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                  {item.body}
                </p>
              </>
            ))}
          />
        </div>
      </Band>

      <Band tone="canvas" pad="tight">
        <FaqList
          id="faq"
          title="Questions about the comparison."
          items={FAQ.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            The fairest test
            <br />
            <span className="font-normal text-white/70">is your own recording.</span>
          </>
        }
        body="Run one video you know well through Zybble and count the clips you would have chosen. One credit per started minute of source, or of the clips if they add up to more, and the credits do not expire."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read the cost guide", href: "/blog/ai-video-repurposing-cost-guide" }}
      />
    </>
  );
}
