import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { AspectRatioCalculator } from "@/components/site/AspectRatioCalculator";
import { ASPECT_RATIOS } from "@/content/platforms";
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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail
          items={[
            { label: "Home", href: "/" },
            { label: "Free tools", href: "/tools" },
            { label: "Video aspect ratio calculator" },
          ]}
        />
        <div className="mt-8 max-w-[52rem]">
          <Eyebrow>Free tool</Eyebrow>
          <PageTitle
            lead="What does my video become"
            trail="at this aspect ratio?"
            className="mt-5"
          />
          <Standfirst className="mt-6">
            Enter the size of your source and choose a target frame. The
            calculator shows the centre crop, the letterboxed fit, how much of
            the picture each one keeps, and whether the export size is an
            upscale.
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
          <AspectRatioCalculator />
        </div>
      </Band>

      {/* ---- The four frames ---- */}
      <Band tone="canvas">
        <Head
          kicker="The four frames"
          title="Which ratio goes where."
          lede="All four are real export sizes, not approximations."
        />
        <SpecTable
          className="mt-10 max-w-[64rem] lg:mt-14"
          caption={RATIO_TABLE.caption}
          columns={RATIO_TABLE.columns}
          rows={RATIO_TABLE.rows}
        />
        <Note
          label="One vertical export works on all three short-form platforms"
          className="mt-10 max-w-[52rem]"
        >
          <p>
            Shorts, Reels and TikTok all use 1080 × 1920. If a clip is under
            three minutes, the same file is valid on all three — the only
            per-platform work is the text you write and the cover you choose.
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
              <span className="font-normal text-body">that settle most cases.</span>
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
            Check the length too.
            <br />
            <span className="font-normal text-white/70">Then run the recording.</span>
          </>
        }
        body="The clip duration calculator converts a length into seconds and frames and checks it against each platform. After that, the only way to see the frame is to run the job."
        primary={{
          label: "Open the duration calculator",
          href: "/tools/clip-duration-calculator",
        }}
        secondary={{ label: "See the packs", href: "/pricing" }}
      />
    </>
  );
}
