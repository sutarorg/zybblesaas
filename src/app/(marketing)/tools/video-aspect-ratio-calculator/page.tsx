import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTool } from "@/content/tools";
import { ASPECT_RATIOS } from "@/content/platforms";
import { ToolPageLayout } from "@/components/tools/ToolPageLayout";
import { AspectRatioCalculator } from "@/components/tools/AspectRatioCalculator";
import { DataTable } from "@/components/seo/Blocks";

const TOOL = getTool("video-aspect-ratio-calculator")!;

export const metadata: Metadata = pageMetadata({
  title: TOOL.title,
  description: TOOL.description,
  path: `/tools/${TOOL.slug}`,
});

export default function AspectRatioCalculatorPage() {
  return (
    <ToolPageLayout
      tool={TOOL}
      notes={
        <>
          <h2 className="text-subsection text-ink">
            The ratios, and what each is for
          </h2>
          <DataTable
            className="mt-6"
            caption="Aspect ratios, their standard pixel dimensions and typical use"
            columns={["Ratio", "Standard size", "Typical use"]}
            rows={ASPECT_RATIOS.map((ratio) => [
              ratio.ratio,
              ratio.pixels,
              ratio.use,
            ])}
          />
          <div className="mt-8 max-w-[70ch]">
            <h3 className="text-lg font-semibold text-ink">
              Crop to fill, or fit with bars?
            </h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              Cropping discards part of the frame but fills the screen. Fitting
              keeps the whole frame but adds bars. On a full-screen vertical
              feed, bars waste the space the platform gave you and the content
              appears smaller, so cropping is almost always the right choice
              for short-form — which is why the calculator defaults to it.
            </p>
            <p className="mt-3 text-base leading-relaxed text-body">
              The exception is footage where the meaning lives at the edge of
              the frame: a shared screen, a whiteboard, a wide two-shot. Those
              often cannot survive a crop at all and are better left in their
              original ratio.
            </p>
          </div>
        </>
      }
      related={[
        {
          label: "Long video to Shorts",
          href: "/long-video-to-shorts",
          description: "Platform specifications and what changes in the crop.",
        },
        {
          label: "Clip duration calculator",
          href: "/tools/clip-duration-calculator",
          description: "Check a cut against each platform's length limit.",
        },
        {
          label: "How to turn long videos into short clips",
          href: "/blog/how-to-turn-long-videos-into-short-clips",
          description: "The full method, including reframing.",
        },
      ]}
    >
      <AspectRatioCalculator />
    </ToolPageLayout>
  );
}
