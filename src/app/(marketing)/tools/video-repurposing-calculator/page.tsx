import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { getTool } from "@/content/tools";
import { ToolPageLayout } from "@/components/tools/ToolPageLayout";
import { RepurposingCalculator } from "@/components/tools/RepurposingCalculator";
import { Callout } from "@/components/seo/Blocks";

const TOOL = getTool("video-repurposing-calculator")!;

export const metadata: Metadata = pageMetadata({
  title: TOOL.title,
  description: TOOL.description,
  path: `/tools/${TOOL.slug}`,
});

export default function RepurposingCalculatorPage() {
  return (
    <ToolPageLayout
      tool={TOOL}
      notes={
        <>
          <Callout tone="warning" title="These are estimates, not predictions">
            Every number this produces is arithmetic on the figures you typed.
            It cannot tell you how many usable clips a specific recording will
            yield, because that depends on the recording — a dense interview
            gives up far more than a sparse monologue of the same length. It
            also does not estimate credit cost: Zybble calculates that per job
            from the source length and the number of clips, and shows it in
            the app before processing starts. Putting a number here would mean
            inventing one.
          </Callout>

          <div className="mt-8 max-w-[70ch]">
            <h2 className="text-subsection text-ink">
              How to get inputs worth trusting
            </h2>
            <p className="mt-3 text-base leading-relaxed text-body">
              The output is only as good as the four numbers you put in, and
              the two people usually get wrong are the last two.
            </p>

            <h3 className="mt-6 text-lg font-semibold text-ink">
              Clips per recording
            </h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              Count only the clips you would genuinely publish under your own
              name, not everything a tool returns. If you generate twelve and
              post three, the number here is three. This is the single biggest
              source of inflated projections.
            </p>

            <h3 className="mt-6 text-lg font-semibold text-ink">
              Minutes to cut one clip by hand
            </h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              Include everything: finding the moment in the recording, setting
              the in and out points, reframing to vertical, generating and
              correcting captions, and exporting. Most people underestimate
              this because they only count the editing, and the finding is the
              expensive part.
            </p>
            <p className="mt-3 text-base leading-relaxed text-body">
              The honest way to get this number is to time yourself on one
              clip, start to finish, with the clock running during the
              re-watching too.
            </p>

            <h3 className="mt-6 text-lg font-semibold text-ink">
              What to do with the result
            </h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              If the manual hours per month are small, keep doing it by hand —
              that is a genuine answer and no tool is worth setting up for it.
              If they are large enough that the clips are not actually getting
              made, the{" "}
              <Link href="/blog/ai-video-repurposing-cost-guide" className="zy-link">
                cost guide
              </Link>{" "}
              explains how to work out your real cost per clip across the
              different billing models in the category.
            </p>
          </div>
        </>
      }
      related={[
        {
          label: "AI video repurposing cost guide",
          href: "/blog/ai-video-repurposing-cost-guide",
          description: "Turn these volumes into a cost per usable clip.",
        },
        {
          label: "For agencies",
          href: "/for-agencies",
          description: "Running these numbers across a client roster.",
        },
        {
          label: "Pricing",
          href: "/pricing",
          description: "Zybble's three one-time credit packs.",
        },
      ]}
    >
      <RepurposingCalculator />
    </ToolPageLayout>
  );
}
