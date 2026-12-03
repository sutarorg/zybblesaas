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
  DataTable,
  Heading,
  ProseSplit,
  RelatedLinks,
  Section,
} from "@/components/seo/Blocks";
import { WorkflowSteps } from "@/components/marketing/WorkflowSteps";
import { SampleClips } from "@/components/marketing/SampleClips";
import { Pricing } from "@/components/marketing/Pricing";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";

const PAGE = SOLUTIONS["ai-video-repurposing"];

export const metadata: Metadata = pageMetadata({
  title: PAGE.title,
  description: PAGE.description,
  path: `/${PAGE.slug}`,
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: PAGE.crumb, path: `/${PAGE.slug}` },
];

export default function AiVideoRepurposingPage() {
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
        eyebrow="AI video repurposing"
        title="Repurposing software that cuts the recording, not the corners."
        lede="Zybble takes one long speech-led video and returns several short vertical clips with captions. It is a narrow tool: it finds the moments, cuts them, captions them and hands you the files. Everything after that is yours."
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              See credit packs
            </ButtonLink>
            <ButtonLink href="#workflow" variant="secondary" size="lg">
              See the workflow
            </ButtonLink>
          </>
        }
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      {/* ---- what repurposing is, and what the hard part really is ---- */}
      <Section>
        <ProseSplit
          aside={
            <Callout title="The part software can help with">
              Cutting a clip takes a couple of minutes. Deciding which two
              minutes of a ninety-minute recording to cut takes an hour of
              watching. Automation is worth paying for on the second problem,
              not the first.
            </Callout>
          }
        >
          <h2 className="!mt-0">
            Repurposing is a search problem before it is an editing problem
          </h2>
          <p>
            Anyone who records long-form video ends up in the same position: a
            library of material that is genuinely good, and no realistic path
            to turning it into the short-form posts that would actually be
            seen. The blocker is rarely the editing software. It is that
            finding the five moments worth posting means watching the whole
            thing again with a notepad.
          </p>
          <p>
            That is the step Zybble automates. It transcribes the audio, reads
            the transcript for sections that hold together on their own, and
            proposes those as clips. You review what comes back and keep the
            ones worth publishing. The model handles the listening; you keep
            the editorial judgment, which is the part it is worst at.
          </p>

          <h2>What goes in and what comes out</h2>
          <p>
            The input is a complete recording — a podcast episode, an
            interview, a webinar, a panel, a course session, a livestream
            replay. Upload the whole thing rather than a pre-trimmed excerpt;
            the surrounding context is what the scoring uses to tell a complete
            thought from a fragment.
          </p>
          <p>
            The output is short vertical MP4 clips with captions generated from
            the speech, plus SRT and VTT caption files where the clip supports
            them. Nothing is published on your behalf and no social account is
            ever connected. If you want scheduling, you keep using whatever you
            already use for that.
          </p>
        </ProseSplit>
      </Section>

      {/* ---- the workflow, demonstrated with real product UI ---- */}
      <div id="workflow">
        <WorkflowSteps />
      </div>

      {/* ---- real clips ---- */}
      <SampleClips />

      {/* ---- manual vs automated, honestly ---- */}
      <Section tone="surface">
        <Heading
          eyebrow="Where the time goes"
          lead="Doing it by hand,"
          trail="and doing it with Zybble."
          lede="The steps that disappear are the mechanical ones. The step that stays is the one that decides whether any of this works."
        />
        <DataTable
          className="mt-10 bg-white"
          caption="Comparison of the manual repurposing workflow and the Zybble workflow"
          columns={["Step", "By hand", "With Zybble"]}
          rows={[
            [
              "Find the moments",
              "Re-watch the recording, note timestamps",
              "Transcribed and scored automatically",
            ],
            [
              "Set the cut points",
              "Scrub to each in and out point",
              "Proposed per clip, from the transcript",
            ],
            [
              "Reframe to vertical",
              "Keyframe a crop around the speaker",
              "Reframed to the supported ratios",
            ],
            [
              "Caption",
              "Transcribe, time and style by hand",
              "Generated from the audio, styling adjustable",
            ],
            [
              "Export each clip",
              "Render one at a time",
              "Download MP4, plus SRT or VTT where available",
            ],
            [
              "Decide what to publish",
              "You",
              "Still you — the model proposes, you choose",
            ],
          ]}
        />
      </Section>

      {/* ---- credit pricing explained in context ---- */}
      <Pricing />

      <Faq items={SOLUTION_FAQS[PAGE.slug]} />

      <RelatedLinks
        title="Go deeper"
        lede="The specific parts of the workflow, and the numbers behind the pricing."
        links={SOLUTION_RELATED[PAGE.slug]}
      />

      <FinalCta
        headingLead="One recording"
        headingTrail="is enough to judge it."
        body="Buy the smallest pack, run a real episode through it, and see whether the moments it picks are the ones you would have picked."
      />
    </>
  );
}
