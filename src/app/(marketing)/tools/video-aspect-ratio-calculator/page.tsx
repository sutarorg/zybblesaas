import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { AspectRatioCalculator } from "@/components/pages/AspectRatioCalculator";
import { ASPECT_RATIOS } from "@/content/platforms";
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
  title: "Video Aspect Ratio Calculator",
  description:
    "Calculate video aspect ratios, compare vertical and landscape dimensions, estimate cropping and find suitable export sizes for different video platforms.",
  keywords:
    "video aspect ratio calculator, aspect ratio converter, 9:16 calculator, 16:9 video ratio, vertical video dimensions",
  path: "/tools/video-aspect-ratio-calculator",
});

const RATIO_TABLE = {
  caption: "The four export frames",
  columns: ["Ratio", "Pixels", "Normally used for"],
  rows: ASPECT_RATIOS.map((ratio) => [ratio.ratio, ratio.pixels, ratio.use]),
};

const RULES = [
  {
    title: "Crop when the subject is a person",
    body: "A speaker who stays in one place fills a vertical frame well. The edges you lose are usually background, and the subject gets larger, which is what a phone screen needs.",
  },
  {
    title: "Fit when the subject is the whole frame",
    body: "A slide deck, a screen share, a wide panel: cropping destroys the meaning. Keep 16:9 and accept bars on a phone.",
  },
  {
    title: "Watch the scale factor",
    body: "A 1280 × 720 source cropped to 9:16 is 405 × 720, and exporting at 1080 × 1920 upscales it by 2.67×. Upscaling adds no detail. A 1080p or 4K source gives a sharper clip.",
  },
  {
    title: "One job, one frame",
    body: "Zybble produces a single aspect ratio per job. If you need the same moment at 9:16 and 4:5, run the job twice — each is a full pass over the recording.",
  },
];

export default function AspectRatioCalculatorPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Free tools", path: "/tools" },
            { name: "Video aspect ratio calculator", path: "/tools/video-aspect-ratio-calculator" },
          ]),
        ])}
      />

      <PageHero
        align="center"
        crumb={[
          { label: "Home", href: "/" },
          { label: "Free tools", href: "/tools" },
          { label: "Video aspect ratio calculator" },
        ]}
        eyebrow="Free tool"
        title="What does my video become"
        accent="at this aspect ratio?"
        lede="Enter the size of your source and choose a target frame. The calculator shows the centre crop, the letterboxed fit, how much of the picture each one keeps, and whether the export size is an upscale."
      />

      <Section id="calculator" title="Calculate." lede="Everything runs in your browser; nothing is uploaded.">
        <AspectRatioCalculator />
      </Section>

      <Section
        eyebrow="The four frames"
        title="Which ratio goes where."
        lede="All four are real export sizes, not approximations."
      >
        <DataTable caption={RATIO_TABLE.caption} columns={RATIO_TABLE.columns} rows={RATIO_TABLE.rows} />
        <Callout title="One vertical export works on all three short-form platforms" className="mt-6">
          <p>
            Shorts, Reels and TikTok all use 1080 × 1920. If a clip is under
            three minutes, the same file is valid on all three — the only
            per-platform work is the text you write and the cover you choose.
          </p>
        </Callout>
      </Section>

      <Section
        eyebrow="How to choose"
        title="Four rules"
        accent="that settle most cases."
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
        title="Check the length too."
        accent="Then run the recording."
        body="The clip duration calculator converts a length into seconds and frames and checks it against each platform. After that, the only way to see the frame is to run the job."
        primary={{ label: "Open the duration calculator", href: "/tools/clip-duration-calculator" }}
        secondary={{ label: "See the packs", href: "/pricing" }}
      />
    </>
  );
}
