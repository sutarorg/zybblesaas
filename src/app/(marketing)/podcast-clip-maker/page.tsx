import type { Metadata } from "next";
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
  Callout,
  Checklist,
  Heading,
  NumberedSteps,
  ProseSplit,
  RelatedLinks,
  Section,
} from "@/components/seo/Blocks";
import { SampleClips } from "@/components/marketing/SampleClips";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";

const PAGE = SOLUTIONS["podcast-clip-maker"];

export const metadata: Metadata = pageMetadata({
  title: PAGE.title,
  description: PAGE.description,
  path: `/${PAGE.slug}`,
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: PAGE.crumb, path: `/${PAGE.slug}` },
];

const EPISODE_FLOW = [
  {
    title: "Upload the finished episode",
    body: "The published cut, with intro and outro still attached. There is no advantage to trimming first — the model uses the full conversation to tell a complete exchange from a fragment of one.",
  },
  {
    title: "Pick a clip count and let it run",
    body: "Generate more than you intend to post. The ranked list degrades as it gets longer, but discarding three weak candidates costs nothing and finding one unexpected keeper is common.",
  },
  {
    title: "Watch the first three seconds of each, muted",
    body: "That is the condition most people will meet the clip in. If it does not hold without sound and without the episode around it, it will not hold in a feed.",
  },
  {
    title: "Read the captions before exporting",
    body: "Guest names, company names and jargon are where automatic transcription fails most reliably. Fix those, then download the MP4 and the caption file if your destination accepts one.",
  },
];

export default function PodcastClipMakerPage() {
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
        eyebrow="Podcast clip maker"
        title="A podcast clip maker built for conversation, not montage."
        lede="Interview shows are the best possible source material for automatic clipping, because a question supplies the context an answer needs. Zybble is built around that — and honest about what it needs from your audio."
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              Clip one episode for $9
            </ButtonLink>
            <ButtonLink href="/examples" variant="secondary" size="lg">
              Watch sample clips
            </ButtonLink>
          </>
        }
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      {/* ---- why interview audio is the best case ---- */}
      <Section>
        <ProseSplit
          aside={
            <Callout title="The structural advantage">
              In an interview, the question is the hook. A viewer who lands on
              &ldquo;so why did you actually leave?&rdquo; has everything they
              need to understand the next forty seconds. Monologue has to build
              that context itself, which is harder for a model to find and
              harder for a clip to carry.
            </Callout>
          }
        >
          <h2 className="!mt-0">Why conversation clips better than monologue</h2>
          <p>
            Automatic clip selection works by reading a transcript for passages
            that make sense on their own. Interview and panel footage is full
            of those by construction: a question is asked, an answer is given,
            and the pair is self-contained. The format does half the work
            before the model starts.
          </p>
          <p>
            That is also why a solo monologue episode usually yields fewer
            usable clips from the same runtime. Nothing is wrong with the
            recording — there are simply fewer natural boundaries to cut on.
          </p>

          <h2>What this needs from your recording</h2>
          <p>
            Everything downstream reads the transcript, so audio quality
            matters more than camera quality. A show recorded on two decent
            microphones with people taking turns will produce noticeably better
            clips than the same conversation captured on a single room mic with
            constant interruption, regardless of how good the cameras were.
          </p>
          <p>
            Zybble needs video, not just audio. If your show is audio-only
            there is nothing to reframe or caption on screen — an audiogram
            tool is the right category for that, not a clipper.
          </p>
        </ProseSplit>
      </Section>

      {/* ---- episode workflow ---- */}
      <Section tone="surface" id="workflow">
        <Heading
          eyebrow="Episode workflow"
          lead="From published episode"
          trail="to posted clip."
          align="left"
        />
        <NumberedSteps className="mt-10 max-w-[56rem]" items={EPISODE_FLOW} />
      </Section>

      {/* ---- source material quality ---- */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="rounded-panel border border-line bg-white p-6 sm:p-8">
            <h2 className="text-subsection text-ink">
              Recordings that clip well
            </h2>
            <Checklist
              className="mt-5"
              columns={1}
              items={[
                "A separate microphone per speaker, close to the mouth",
                "A separate audio track per speaker where your setup allows it",
                "Guests who let a sentence finish before replying",
                "Names and technical terms said clearly the first time",
                "A beat of silence between topics",
                "Video of everyone speaking, not just the host",
              ]}
            />
          </div>

          <div className="rounded-panel border border-line bg-surface p-6 sm:p-8">
            <h2 className="text-subsection text-ink">
              Recordings that fight back
            </h2>
            <Checklist
              className="mt-5"
              columns={1}
              items={[
                "One room microphone shared between three people",
                "Constant friendly interruption and talking over each other",
                "Background music playing under the conversation",
                "Running jokes that only make sense to regular listeners",
                "Long screen-share segments with nothing to reframe around",
                "Audio-only shows with a static cover image",
              ]}
            />
            <p className="mt-5 text-base leading-relaxed text-body">
              None of these make clipping impossible. They just mean more of
              the generated set gets discarded.
            </p>
          </div>
        </div>
      </Section>

      <SampleClips />

      <Faq items={SOLUTION_FAQS[PAGE.slug]} />

      <RelatedLinks
        title="For podcasters"
        lede="Guides written for interview and conversation formats."
        links={SOLUTION_RELATED[PAGE.slug]}
      />

      <FinalCta
        headingLead="Start with"
        headingTrail="last week's episode."
        body="One you already know well is the fastest way to judge whether the moments it picks are the ones you would have picked."
      />
    </>
  );
}
