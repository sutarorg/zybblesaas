import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getTool } from "@/content/tools";
import { PLATFORM_SPECS, PLATFORM_SPECS_VERIFIED_ON } from "@/content/platforms";
import { ToolPageLayout } from "@/components/tools/ToolPageLayout";
import { ClipDurationCalculator } from "@/components/tools/ClipDurationCalculator";
import { DataTable } from "@/components/seo/Blocks";

const TOOL = getTool("clip-duration-calculator")!;

export const metadata: Metadata = pageMetadata({
  title: TOOL.title,
  description: TOOL.description,
  path: `/tools/${TOOL.slug}`,
});

export default function ClipDurationCalculatorPage() {
  return (
    <ToolPageLayout
      tool={TOOL}
      notes={
        <>
          <h2 className="text-subsection text-ink">
            The limits this checks against
          </h2>
          <DataTable
            className="mt-6"
            caption="Published maximum lengths for short-form platforms"
            columns={["Platform", "Maximum length", "What happens past it"]}
            rows={PLATFORM_SPECS.map((spec) => [
              spec.platform,
              spec.maxLength,
              spec.practicalNote,
            ])}
          />
          <p className="mt-4 text-sm leading-relaxed text-body">
            Verified {PLATFORM_SPECS_VERIFIED_ON}. Platforms change these
            without notice and published figures disagree at the edges, so
            check the platform&apos;s own help page before committing to a
            format.
          </p>

          <div className="mt-8 max-w-[70ch]">
            <h3 className="text-lg font-semibold text-ink">
              Why the ISO 8601 value is here
            </h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-sm">
                PT1M30S
              </code>{" "}
              is the duration format VideoObject structured data expects. If
              you publish video on your own site and want it eligible for
              video results in search, the duration property has to be written
              that way — so the calculator produces it for you rather than
              making you work it out.
            </p>

            <h3 className="mt-6 text-lg font-semibold text-ink">
              About the word estimate
            </h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              The word count is derived from the speaking rate you enter,
              nothing else. Delivery varies enormously between a scripted
              read, a conversation and a presentation, so the default is a
              starting point rather than a claim. Time thirty seconds of your
              own speech, count the words, double it, and put that number in
              the field for a figure that actually applies to you.
            </p>
          </div>
        </>
      }
      related={[
        {
          label: "Aspect ratio calculator",
          href: "/tools/video-aspect-ratio-calculator",
          description: "Convert dimensions between vertical and landscape.",
        },
        {
          label: "Long video to Shorts",
          href: "/long-video-to-shorts",
          description: "Full platform specifications in context.",
        },
        {
          label: "AI clip generator",
          href: "/ai-clip-generator",
          description: "How clip length gets decided automatically.",
        },
      ]}
    >
      <ClipDurationCalculator />
    </ToolPageLayout>
  );
}
