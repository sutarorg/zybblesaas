import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { ClipDurationCalculator } from "@/components/site/ClipDurationCalculator";
import {
  Band,
  ClosingBand,
  Head,
  Note,
  PageTitle,
  SpecTable,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { Eyebrow } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  title: "Clip Duration Calculator",
  description:
    "Calculate video duration, convert seconds into minutes and frames, estimate speaking time and check clips against published platform length limits.",
  keywords:
    "video duration calculator, clip duration calculator, video length converter, video time calculator",
  path: "/tools/clip-duration-calculator",
});

const LENGTH_TABLE = {
  caption: "What different lengths are good for",
  columns: ["Length", "Frames at 30 fps", "Roughly how many words", "Usually"],
  rows: [
    ["15 seconds", "450", "35 to 43", "A single claim or a one-line answer"],
    ["30 seconds", "900", "70 to 85", "A complete thought with a reason"],
    ["45 seconds", "1,350", "105 to 128", "A short story with a turn"],
    ["60 seconds", "1,800", "140 to 170", "A story, an explanation, a Q&A answer"],
    ["90 seconds", "2,700", "210 to 255", "The longest clip Zybble produces"],
  ],
};

const RULES = [
  {
    title: "Long enough to finish the thought",
    body: "The most common fault in a short clip is not that it is too long. It is that it stops before the sentence does. If clips keep ending early, raise the longest length rather than cutting harder.",
  },
  {
    title: "Under three minutes, always",
    body: "Three minutes is the Shorts limit and the practical limit for reach on Reels. Zybble's longest clip is 90 seconds, so everything it produces is inside the limit with room to spare.",
  },
  {
    title: "A range, not a length",
    body: "A fixed 30 seconds makes every clip feel the same and truncates the best ones. A range of 20 to 60 seconds lets a short claim stay short and a story finish.",
  },
  {
    title: "Count words, not seconds",
    body: "A speaker at a normal pace manages roughly 140 to 170 words a minute. If a passage is denser than that, it will not fit — and it will not be readable in captions either.",
  },
];

export default function ClipDurationCalculatorPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Free tools", path: "/tools" },
            { name: "Clip duration calculator", path: "/tools/clip-duration-calculator" },
          ]),
        ])}
      />

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail
          items={[
            { label: "Home", href: "/" },
            { label: "Free tools", href: "/tools" },
            { label: "Clip duration calculator" },
          ]}
        />
        <div className="mt-8 max-w-[52rem]">
          <Eyebrow>Free tool</Eyebrow>
          <PageTitle
            lead="How long is this clip,"
            trail="in every unit that matters?"
            className="mt-5"
          />
          <Standfirst className="mt-6">
            Enter a length and a frame rate. The calculator converts it into
            seconds, frames, timecode and ISO 8601, estimates how many words
            fit, and checks it against each platform and against Zybble&rsquo;s
            own range.
          </Standfirst>
        </div>
      </Band>

      {/* ---- Calculator ---- */}
      <Band id="calculator" tone="surface">
        <Head
          kicker="Calculator"
          title="Calculate."
          lede="Everything runs in your browser; nothing is uploaded."
        />
        <div className="mt-10 lg:mt-14">
          <ClipDurationCalculator />
        </div>
      </Band>

      {/* ---- Reference ---- */}
      <Band tone="canvas">
        <Head
          kicker="Reference"
          title={
            <>
              What different lengths
              <br />
              <span className="font-normal text-body">are good for.</span>
            </>
          }
          lede="The word counts are estimates for planning, not measurements of a particular speaker."
        />
        <SpecTable
          className="mt-10 max-w-[64rem] lg:mt-14"
          caption={LENGTH_TABLE.caption}
          columns={LENGTH_TABLE.columns}
          rows={LENGTH_TABLE.rows}
        />
        <Note label="Why 90 seconds is the ceiling" className="mt-10 max-w-[52rem]">
          <p>
            Every short-form platform accepts a clip under three minutes, and a
            cap of 90 seconds keeps a clip inside that with room for a pause at
            the end. It also keeps the cut tight: a passage that needs more than
            90 seconds is usually two clips.
          </p>
        </Note>
      </Band>

      {/* ---- Rules ---- */}
      <Band tone="surface">
        <Head
          kicker="How to choose"
          title={
            <>
              Four rules
              <br />
              <span className="font-normal text-body">about length.</span>
            </>
          }
          lede="The calculator gives you the numbers; these decide which number you want."
        />
        <ol className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:mt-14 lg:gap-x-12 lg:gap-y-10">
          {RULES.map((rule, index) => (
            <li key={rule.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="text-2xl leading-snug font-semibold tabular-nums text-violet"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl font-semibold text-ink">{rule.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                  {rule.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            Now check the frame.
            <br />
            <span className="font-normal text-white/70">Then run the recording.</span>
          </>
        }
        body="The aspect ratio calculator shows what your source becomes at 9:16, 4:5 or 1:1. After that, the only way to judge a clip is to make one."
        primary={{
          label: "Open the ratio calculator",
          href: "/tools/video-aspect-ratio-calculator",
        }}
        secondary={{ label: "See the packs", href: "/pricing" }}
      />
    </>
  );
}
