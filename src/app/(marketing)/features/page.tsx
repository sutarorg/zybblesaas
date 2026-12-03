import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/layout/PageHero";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { FEATURE_BLOCKS, FeatureRow } from "@/components/marketing/FeatureStory";
import { FinalCta } from "@/components/marketing/FinalCta";
import {
  Captions,
  Clip,
  Crop,
  Download,
  Sparkle,
  Upload,
} from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "Features",
  description:
    "Highlight detection, multiple clip generation, automatic captions, supported reframing and MP4 exports — everything Zybble does with one long video.",
  path: "/features",
});

const CAPABILITIES = [
  {
    icon: Sparkle,
    title: "AI highlight detection",
    body: "Zybble reads the whole recording and scores the sections that work on their own, instead of making you scrub a timeline looking for them.",
  },
  {
    icon: Clip,
    title: "Multiple clip generation",
    body: "One upload produces several short clips. You decide how many to generate and which ones are worth keeping.",
  },
  {
    icon: Captions,
    title: "Automatic captions",
    body: "Captions are generated from the speech in your video, so a clip is readable with the sound off.",
  },
  {
    icon: Crop,
    title: "Supported reframing",
    body: "Clips are reframed to the supported aspect ratios for short-form placements, with the speaker kept in frame.",
  },
  {
    icon: Upload,
    title: "Straightforward uploads",
    body: "Drop in a podcast, interview, webinar or talk. The upload screen states the file types and limits that apply to your account.",
  },
  {
    icon: Download,
    title: "Exports you own",
    body: "Download MP4s, plus SRT and VTT caption files where the clip supports them. Nothing is posted on your behalf.",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <PageHero
        eyebrow="Features"
        title="Everything Zybble does with one long video."
        lede="Zybble is a focused repurposing tool, not an all-in-one editor. It finds the moments worth cutting, captions them, reframes them and gives you the files. That is the whole job, and every credit pack includes all of it."
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              See pricing
            </ButtonLink>
            <ButtonLink href="/examples" variant="secondary" size="lg">
              Watch examples
            </ButtonLink>
          </>
        }
      />

      <section className="section-y">
        <Container>
          <SectionHeading
            eyebrow="Capabilities"
            lead="The short list."
            trail="No tier hides any of it."
          />

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
            {CAPABILITIES.map((capability) => (
              <li
                key={capability.title}
                className="rounded-tile bg-surface p-6 lg:p-8"
              >
                <span className="flex size-10 items-center justify-center rounded-control bg-violet-light text-violet">
                  <capability.icon className="size-[1.125rem]" />
                </span>
                <h3 className="mt-5 text-[1.3125rem] font-semibold tracking-[-0.024em] text-ink">
                  {capability.title}
                </h3>
                <p className="mt-2 text-[1.125rem] leading-[1.6] text-body">
                  {capability.body}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="section-y pt-0">
        <Container>
          <div className="flex flex-col gap-10 lg:gap-16">
            {FEATURE_BLOCKS.map((block) => (
              <FeatureRow key={block.id} block={block} showPoints />
            ))}
          </div>
        </Container>
      </section>

      <section className="section-y pt-0">
        <Container>
          <div className="rounded-tile bg-surface p-6 sm:p-8 lg:p-10">
            <h2 className="text-subsection text-ink">
              What Zybble deliberately does not do
            </h2>
            <p className="mt-3 max-w-[62ch] text-[1.125rem] leading-[1.6] text-body">
              Being clear about the edges is more useful than a longer feature
              list. Zybble does not schedule or publish posts to any platform,
              does not connect to your social accounts, does not write captions
              or scripts for you from scratch, and is not a full timeline
              editor. It takes a long recording and gives you short clips.
            </p>
          </div>
        </Container>
      </section>

      <FinalCta
        headingLead="See it on"
        headingTrail="your own recording."
        body="Every feature on this page is included in every credit pack. Pick a pack and run a real episode through it."
      />
    </>
  );
}
