import type { Metadata } from "next";
import Image from "next/image";
import { pageMetadata } from "@/lib/seo";
import { CREDIT_PACKS } from "@/content/pricing";
import {
  SOLUTIONS,
  SOLUTION_FAQS,
  SOLUTION_RELATED,
} from "@/content/solutions";
import {
  breadcrumbSchema,
  graph,
  softwareApplicationSchema,
} from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { LandingView } from "@/components/seo/LandingView";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import {
  BenefitGrid,
  Callout,
  Checklist,
  Heading,
  NumberedSteps,
  RelatedLinks,
  Section,
} from "@/components/seo/Blocks";
import { GenerationSettingsPreview } from "@/components/product/ProductPreviews";
import { SampleClips } from "@/components/marketing/SampleClips";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";

const PAGE = SOLUTIONS["ai-clip-generator"];

export const metadata: Metadata = pageMetadata({
  title: PAGE.title,
  description: PAGE.description,
  path: `/${PAGE.slug}`,
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: PAGE.crumb, path: `/${PAGE.slug}` },
];

const STAGES = [
  {
    title: "Transcribe the whole recording",
    body: "Speech is converted to timed text first. Everything after this reads the transcript rather than the video, which is why audio quality has more effect on clip quality than camera quality does.",
  },
  {
    title: "Score sections for standalone sense",
    body: "The transcript is scanned for passages that work without the surrounding context: a complete answer, a story with a beginning and an end, a claim followed by its justification. Passages that depend on something said twenty minutes earlier score badly, correctly.",
  },
  {
    title: "Cut on sentence boundaries",
    body: "Each candidate becomes a clip with its in and out points placed at natural speech boundaries rather than at a fixed duration, so a clip does not open mid-word or end on a trailing clause.",
  },
  {
    title: "Reframe and caption",
    body: "The clip is reframed to the aspect ratio you chose, tracking the active speaker, and captions are rendered from the transcript the selection was made on — so the words on screen match the words that were scored.",
  },
];

const SIGNALS = [
  {
    title: "Self-contained meaning",
    body: "The strongest signal by far. If a passage needs a setup line that is not inside it, it will not work as a clip no matter how good the content is.",
  },
  {
    title: "A question and its answer",
    body: "Interview footage clips well because the question supplies the context the viewer needs in the first few seconds, for free.",
  },
  {
    title: "A clean start and end",
    body: "Passages bounded by a pause, a topic change or a speaker change produce cuts that do not need trimming afterwards.",
  },
  {
    title: "Density of substance",
    body: "A section where something specific is said beats a section of agreeable filler, even if the filler is more energetic.",
  },
];

export default function AiClipGeneratorPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema(TRAIL),
          softwareApplicationSchema(CREDIT_PACKS),
        ])}
      />
      <LandingView
        path={`/${PAGE.slug}`}
        pageType="solution"
        topic={PAGE.primaryTopic}
      />

      <PageHero
        eyebrow="AI clip generator"
        title="An AI clip generator that explains what it is doing."
        lede="Upload a long video, choose how many clips you want, and let the model pick the moments. This page is about how that selection actually works — including the cases where it gets it wrong."
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              Start with a $9 pack
            </ButtonLink>
            <ButtonLink href="#stages" variant="secondary" size="lg">
              How selection works
            </ButtonLink>
          </>
        }
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      {/* ---- the pipeline ---- */}
      <Section id="stages">
        <Heading
          eyebrow="Under the hood"
          lead="Four stages,"
          trail="in this order."
          align="left"
          lede="None of this is magic, and knowing the order explains most of the results you will get — good and bad."
        />
        <NumberedSteps className="mt-10 max-w-[56rem]" items={STAGES} />
      </Section>

      {/* ---- settings panel, real UI ---- */}
      <Section tone="surface">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Heading
              eyebrow="Generation settings"
              lead="What you control"
              trail="before the job runs."
              align="left"
            />
            <div className="mt-6 flex flex-col gap-4">
              <div>
                <h3 className="text-lg font-semibold text-ink">
                  How many clips
                </h3>
                <p className="mt-1.5 max-w-[52ch] text-base leading-relaxed text-body">
                  Asking for more clips means the model goes further down its
                  ranked list, so the marginal clip is always weaker than the
                  first. Generating a generous set and discarding freely tends
                  to beat generating four and hoping.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink">
                  Which aspect ratio
                </h3>
                <p className="mt-1.5 max-w-[52ch] text-base leading-relaxed text-body">
                  Chosen up front because it changes the reframing, not just
                  the export. 9:16 is the default; the other supported ratios
                  are there for feed placements.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink">
                  Captions on or off
                </h3>
                <p className="mt-1.5 max-w-[52ch] text-base leading-relaxed text-body">
                  On by default, because short-form is watched on mute. You can
                  adjust the supported caption styling after generation.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink">
                  What you do not control
                </h3>
                <p className="mt-1.5 max-w-[52ch] text-base leading-relaxed text-body">
                  You cannot hand-pick timestamps. If you already know exactly
                  which ninety seconds you want, a normal editor is faster and
                  this is the wrong tool for that job.
                </p>
              </div>
            </div>
          </div>

          <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-panel border border-line px-6 py-10">
            <Image
              src="/images/backdrops/panel-b.webp"
              alt=""
              width={1200}
              height={896}
              sizes="(max-width: 1024px) 100vw, 560px"
              className="absolute inset-0 size-full object-cover"
            />
            <div className="relative">
              <GenerationSettingsPreview />
            </div>
          </div>
        </div>
      </Section>

      {/* ---- what the model looks for ---- */}
      <Section>
        <Heading
          eyebrow="Selection signals"
          lead="What makes a passage"
          trail="score well."
        />
        <BenefitGrid className="mt-10" columns={2} items={SIGNALS} />
      </Section>

      {/* ---- honest failure modes ---- */}
      <Section tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <Heading
              eyebrow="Limitations"
              lead="Where it gets"
              trail="things wrong."
              align="left"
            />
            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-body">
              Automatic selection is a judgment made by a model reading a
              transcript. It has predictable blind spots, and knowing them is
              more useful than pretending they are not there.
            </p>
            <div className="mt-6">
              <Callout tone="warning" title="It cannot see what you meant">
                The model scores what was said, not what you intended to say.
                A moment that lands because of a look, a pause or a shared
                reference with your audience will often be passed over — and
                that is exactly the kind of clip worth going back for yourself.
              </Callout>
            </div>
          </div>

          <div className="rounded-panel border border-line bg-white p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-ink">
              Footage that produces weak clips
            </h3>
            <Checklist
              className="mt-4"
              columns={1}
              items={[
                "Heavy crosstalk — the transcript degrades and so do the cut points",
                "Payoffs that depend on context from much earlier in the recording",
                "Recordings with long stretches of little or no speech",
                "Screen shares, where the important detail is unreadable once cropped to vertical",
                "Background music loud enough to interfere with transcription",
                "Very short source videos, where there is little to choose between",
              ]}
            />
            <p className="mt-5 text-base leading-relaxed text-body">
              The first three are fixable at the recording stage, which is the
              cheapest place to fix anything.
            </p>
          </div>
        </div>
      </Section>

      <SampleClips />

      <Faq items={SOLUTION_FAQS[PAGE.slug]} />

      <RelatedLinks
        title="Related reading"
        lede="The pipeline in more depth, and the formats it outputs into."
        links={SOLUTION_RELATED[PAGE.slug]}
      />

      <FinalCta
        headingLead="See what it picks"
        headingTrail="from your own footage."
        body="The only test that matters is whether its choices match yours on a recording you know well."
      />
    </>
  );
}
