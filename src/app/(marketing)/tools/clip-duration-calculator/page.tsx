import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { ClipDurationCalculator } from "@/components/pages/ClipDurationCalculator";
import {
  Callout,
  CardGrid,
  CtaBand,
  DataTable,
  PageHero,
  Section,
  Tile,
} from "@/components/pages/kit";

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

      <PageHero
        align="center"
        crumb={[
          { label: "Home", href: "/" },
          { label: "Free tools", href: "/tools" },
          { label: "Clip duration calculator" },
        ]}
        eyebrow="Free tool"
        title="How long is this clip,"
        accent="in every unit that matters?"
        lede="Enter a length and a frame rate. The calculator converts it into seconds, frames, timecode and ISO 8601, estimates how many words fit, and checks it against each platform and against Zybble's own range."
      />

      <Section id="calculator" title="Calculate." lede="Everything runs in your browser; nothing is uploaded.">
        <ClipDurationCalculator />
      </Section>

      <Section
        eyebrow="Reference"
        title="What different lengths"
        accent="are good for."
        lede="The word counts are estimates for planning, not measurements of a particular speaker."
      >
        <DataTable caption={LENGTH_TABLE.caption} columns={LENGTH_TABLE.columns} rows={LENGTH_TABLE.rows} />
        <Callout title="Why 90 seconds is the ceiling" className="mt-6">
          <p>
            Every short-form platform accepts a clip under three minutes, and a
            cap of 90 seconds keeps a clip inside that with room for a pause at
            the end. It also keeps the cut tight: a passage that needs more than
            90 seconds is usually two clips.
          </p>
        </Callout>
      </Section>

      <Section
        eyebrow="How to choose"
        title="Four rules"
        accent="about length."
        lede="The calculator gives you the numbers; these decide which number you want."
      >
        <CardGrid columns={2}>
          {RULES.map((rule, index) => (
            <Tile key={rule.title} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-white text-base font-semibold tabular-nums text-violet">
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl text-ink">{rule.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-body">{rule.body}</p>
              </div>
            </Tile>
          ))}
        </CardGrid>
      </Section>

      <CtaBand
        eyebrow="Next"
        title="Now check the frame."
        accent="Then run the recording."
        body="The aspect ratio calculator shows what your source becomes at 9:16, 4:5 or 1:1. After that, the only way to judge a clip is to make one."
        primary={{ label: "Open the ratio calculator", href: "/tools/video-aspect-ratio-calculator" }}
        secondary={{ label: "See the packs", href: "/pricing" }}
      />
    </>
  );
}
