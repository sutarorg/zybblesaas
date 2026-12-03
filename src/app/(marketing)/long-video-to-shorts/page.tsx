import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import {
  PLATFORM_SPECS,
  PLATFORM_SPECS_VERIFIED_ON,
  ASPECT_RATIOS,
} from "@/content/platforms";
import {
  SOLUTIONS,
  SOLUTION_FAQS,
  SOLUTION_RELATED,
} from "@/content/solutions";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { LandingView } from "@/components/seo/LandingView";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import {
  Callout,
  DataTable,
  Heading,
  RelatedLinks,
  Section,
} from "@/components/seo/Blocks";
import { SampleClips } from "@/components/marketing/SampleClips";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";

const PAGE = SOLUTIONS["long-video-to-shorts"];

export const metadata: Metadata = pageMetadata({
  title: PAGE.title,
  description: PAGE.description,
  path: `/${PAGE.slug}`,
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: PAGE.crumb, path: `/${PAGE.slug}` },
];

export default function LongVideoToShortsPage() {
  return (
    <>
      <JsonLd json={graph([breadcrumbSchema(TRAIL)])} />
      <LandingView
        path={`/${PAGE.slug}`}
        pageType="solution"
        topic={PAGE.primaryTopic}
      />

      <PageHero
        eyebrow="Long video to Shorts"
        title="Turn one long video into several vertical shorts."
        lede="A 16:9 recording and a 9:16 short are different shapes, different lengths and different viewing contexts. This page covers what actually changes in the conversion, and what the platforms accept."
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              Start Creating Free
            </ButtonLink>
            <ButtonLink
              href="/tools/video-aspect-ratio-calculator"
              variant="secondary"
              size="lg"
            >
              Aspect ratio calculator
            </ButtonLink>
          </>
        }
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      {/* ---- what changes in the conversion ---- */}
      <Section>
        <Heading
          eyebrow="The conversion"
          lead="Four things change"
          trail="between the source and the short."
          lede="Understanding each one explains most of the difference between a clip that works and a clip that looks like a crop of something else."
        />

        <DataTable
          className="mt-10"
          caption="What changes when a long landscape video becomes a short vertical clip"
          columns={["What changes", "In the source", "In the short"]}
          rows={[
            [
              "Shape",
              "16:9 landscape, 1920 × 1080",
              "9:16 vertical, 1080 × 1920 — about two thirds of the frame width is discarded",
            ],
            [
              "Length",
              "Twenty minutes to two hours",
              "Usually 15–90 seconds, bounded by a complete thought rather than a target",
            ],
            [
              "Context",
              "The viewer has watched what came before",
              "None. The clip has to make sense from a cold start",
            ],
            [
              "Sound",
              "Headphones or deliberate viewing",
              "Frequently muted, which is why captions are not optional",
            ],
          ]}
        />

        <div className="mt-8 max-w-[70ch]">
          <Callout title="Why the crop is the hard part">
            Discarding two thirds of the frame width means something has to
            decide what stays. Zybble reframes around the active speaker, so
            the person talking stays in shot. The footage that survives this
            least well is anything where the important thing is at the edge of
            frame — a whiteboard, a shared screen, a wide two-shot with people
            at opposite sides.
          </Callout>
        </div>
      </Section>

      {/* ---- platform specs ---- */}
      <Section tone="surface" id="specs">
        <Heading
          eyebrow="Platform specifications"
          lead="One export"
          trail="covers all three."
          lede="The platforms agree on the frame and disagree on the maximum. Keep a clip under three minutes at 1080 × 1920 and you do not need separate versions."
        />

        <DataTable
          className="mt-10 bg-white"
          caption="Published short-form video specifications for YouTube Shorts, Instagram Reels and TikTok"
          columns={["Platform", "Resolution", "Ratio", "Maximum length"]}
          rows={PLATFORM_SPECS.map((spec) => [
            spec.platform,
            spec.resolution,
            spec.ratio,
            spec.maxLength,
          ])}
        />

        <ul className="mt-6 flex flex-col gap-3">
          {PLATFORM_SPECS.map((spec) => (
            <li key={spec.platform} className="max-w-[78ch] text-base leading-relaxed text-body">
              <strong className="font-semibold text-ink">
                {spec.platform}:
              </strong>{" "}
              {spec.practicalNote}
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-[78ch] text-sm leading-relaxed text-body">
          Specifications verified {PLATFORM_SPECS_VERIFIED_ON}. Platforms change
          these without notice and published figures disagree at the edges —
          reported upload ceilings for Instagram Reels varied between sources
          checked on the same day. Check the platform&apos;s own help page before
          committing to a format for a campaign.
        </p>
      </Section>

      {/* ---- aspect ratios ---- */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
          <div>
            <Heading
              eyebrow="Aspect ratios"
              lead="Which shape"
              trail="for which placement."
              align="left"
            />
            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-body">
              Vertical is the default because every discovery surface is a
              full-screen vertical feed. The other supported ratios exist for
              in-feed placements, where a 9:16 clip would be shown small.
            </p>
            <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-body">
              If you need to work out the matching height for a width, or
              convert dimensions between ratios, the{" "}
              <Link
                href="/tools/video-aspect-ratio-calculator"
                className="zy-link"
              >
                aspect ratio calculator
              </Link>{" "}
              does the arithmetic.
            </p>
          </div>

          <DataTable
            caption="Aspect ratios supported for export and their typical use"
            columns={["Ratio", "Pixels", "Typical use"]}
            rows={ASPECT_RATIOS.map((ratio) => [
              ratio.ratio,
              ratio.pixels,
              ratio.use,
            ])}
          />
        </div>
      </Section>

      <SampleClips />

      <Faq items={SOLUTION_FAQS[PAGE.slug]} />

      <RelatedLinks
        title="Related"
        lede="Tools and guides for the format side of repurposing."
        links={SOLUTION_RELATED[PAGE.slug]}
      />

      <FinalCta
        headingLead="Take one long video"
        headingTrail="and see the shorts."
        body="The conversion is easier to judge on your own footage than on anyone else's examples."
      />
    </>
  );
}
