import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/layout/PageHero";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { ClipCarousel } from "@/components/marketing/ClipCarousel";
import { FinalCta } from "@/components/marketing/FinalCta";
import { SAMPLE_CLIPS, clipDuration } from "@/content/clips";

export const metadata: Metadata = pageMetadata({
  title: "Examples",
  description:
    "Short-form clips cut from long-form recordings with Zybble — vertical framing, burned-in captions and verified durations.",
  path: "/examples",
});

export default function ExamplesPage() {
  return (
    <>
      <PageHero
        eyebrow="Examples"
        title="See what AI can create."
        lede="One long video transformed into engaging short-form clips. Every sample below is a real file you can play in full — durations are measured, not estimated."
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              Start Creating Free
            </ButtonLink>
            <ButtonLink href="/how-it-works" variant="secondary" size="lg">
              See how it works
            </ButtonLink>
          </>
        }
      />

      <section className="section-y">
        <div className="mx-auto w-full max-w-[75rem] sm:px-8 lg:px-10">
          <ClipCarousel eagerFirstPoster />
        </div>
      </section>

      <section className="section-y pt-0">
        <Container>
          <SectionHeading
            eyebrow="Clip details"
            lead="What each sample is."
            trail="Measured, not estimated."
          />

          <div className="mt-10 overflow-hidden rounded-tile bg-white lg:mt-12">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                Format, duration and resolution of each sample clip
              </caption>
              <thead>
                <tr className="border-b border-line bg-surface">
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-sm font-semibold text-ink"
                  >
                    Clip
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-sm font-semibold text-ink"
                  >
                    Format
                  </th>
                  <th
                    scope="col"
                    className="hidden px-5 py-3.5 text-sm font-semibold text-ink sm:table-cell"
                  >
                    Duration
                  </th>
                  <th
                    scope="col"
                    className="hidden px-5 py-3.5 text-sm font-semibold text-ink sm:table-cell"
                  >
                    Frame
                  </th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_CLIPS.map((clip) => (
                  <tr key={clip.id} className="border-t border-line">
                    <th
                      scope="row"
                      className="px-5 py-4 text-base font-medium text-ink"
                    >
                      {clip.title}
                    </th>
                    <td className="px-5 py-4 text-base text-body">
                      {clip.category}
                    </td>
                    <td className="hidden px-5 py-4 text-base tabular-nums text-body sm:table-cell">
                      {clipDuration(clip.durationSeconds)}
                    </td>
                    <td className="hidden px-5 py-4 text-base tabular-nums text-body sm:table-cell">
                      {clip.width} × {clip.height}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-5 max-w-[70ch] text-sm leading-relaxed text-body">
            These samples were supplied by Zybble and are shown to illustrate
            clip format, framing and caption treatment. They are not a claim
            about any particular result, audience or performance.
          </p>
        </Container>
      </section>

      <FinalCta
        headingLead="Your recording"
        headingTrail="could be next."
        body="Upload a real episode and see which moments Zybble pulls out of it."
        secondary={{ label: "See pricing", href: "/pricing" }}
      />
    </>
  );
}
