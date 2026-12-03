import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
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
  BenefitGrid,
  Callout,
  Checklist,
  DataTable,
  Heading,
  RelatedLinks,
  Section,
} from "@/components/seo/Blocks";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";

const PAGE = SOLUTIONS["webinar-to-clips"];

export const metadata: Metadata = pageMetadata({
  title: PAGE.title,
  description: PAGE.description,
  path: `/${PAGE.slug}`,
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: PAGE.crumb, path: `/${PAGE.slug}` },
];

const USE_CASES = [
  {
    title: "Demand generation",
    body: "Clips of the strongest two minutes do the job the event promotion could not: they show the substance instead of describing it. Post them where the registration list came from, and point at the replay.",
  },
  {
    title: "Sales enablement",
    body: "A ninety-second clip of your own expert answering a specific objection is more credible than a slide, and it is reusable in every deal where that objection comes up. Reps attach the MP4 to a follow-up email.",
  },
  {
    title: "Post-event nurture",
    body: "Registrants who did not attend get a clip rather than a sixty-minute replay link they will never open. The clip earns the click on the replay.",
  },
  {
    title: "Evergreen proof",
    body: "The Q&A section usually contains the most specific, least rehearsed material in the whole event. Those answers stay useful long after the campaign ends.",
  },
];

export default function WebinarToClipsPage() {
  return (
    <>
      <JsonLd json={graph([breadcrumbSchema(TRAIL)])} />
      <LandingView
        path={`/${PAGE.slug}`}
        pageType="solution"
        topic={PAGE.primaryTopic}
      />

      <PageHero
        eyebrow="Webinar to clips"
        title="Get more out of a webinar than one gated replay."
        lede="A sixty-minute recording that lives behind a form is a single asset. The same recording cut into eight clips is a month of posts, a sales library and a reason for the people who missed it to come back."
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              See credit packs
            </ButtonLink>
            <ButtonLink
              href="/tools/video-repurposing-calculator"
              variant="secondary"
              size="lg"
            >
              Estimate your output
            </ButtonLink>
          </>
        }
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      {/* ---- the problem, stated plainly ---- */}
      <Section>
        <div className="mx-auto max-w-[68rem]">
          <Heading
            eyebrow="The pattern"
            lead="Most webinar recordings"
            trail="are used exactly once."
            lede="The team spends six weeks promoting an event, runs it well, sends the replay the next morning, and then the file sits in a folder. Everything of value in it is still there — it is just locked inside sixty minutes that nobody has."
          />
        </div>

        <div className="mt-10">
          <BenefitGrid columns={2} items={USE_CASES} />
        </div>
      </Section>

      {/* ---- the 30-day plan ---- */}
      <Section tone="surface" id="plan">
        <Heading
          eyebrow="A practical plan"
          lead="Thirty days"
          trail="from one recording."
          align="left"
          lede="This is a schedule, not a promise about results. It works because it spreads one upload across four weeks rather than spending it in a single email."
        />

        <DataTable
          className="mt-10 bg-white"
          caption="A thirty-day plan for using one webinar recording"
          columns={["When", "What you do", "What it produces"]}
          rows={[
            [
              "Day 0–1",
              "Upload the recording and generate a generous set of clips",
              "A candidate library to work from all month",
            ],
            [
              "Day 1",
              "Send the replay to registrants, with the single best clip embedded",
              "Higher replay open rate than a bare link",
            ],
            [
              "Week 1",
              "Publish two clips on the channels the registrations came from",
              "Reach beyond the list that already signed up",
            ],
            [
              "Week 2",
              "Hand the objection-handling clips to sales",
              "A reusable answer library, not a one-off",
            ],
            [
              "Week 3",
              "Publish two Q&A clips — usually the most specific material",
              "The least rehearsed and most credible moments",
            ],
            [
              "Week 4",
              "Re-post the strongest performer and point at the next event",
              "A bridge from this campaign to the next",
            ],
          ]}
        />
      </Section>

      {/* ---- what clips and what doesn't ---- */}
      <Section>
        <Heading
          eyebrow="Source material"
          lead="Webinars have one problem"
          trail="podcasts do not."
        />
        <p className="mx-auto mt-4 max-w-[62ch] text-center text-lg leading-relaxed text-body">
          The slide deck. Reframing a screen share to vertical makes the text
          unreadable, so the parts that clip well are the parts where someone
          is talking rather than presenting.
        </p>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div className="rounded-panel border border-line bg-white p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-ink">Clips well</h3>
            <Checklist
              className="mt-4"
              columns={1}
              items={[
                "The live Q&A at the end, almost always the best material",
                "Talking-head sections where the presenter is on camera",
                "The opening framing of the problem, before the deck appears",
                "Moments where a guest or customer speaks",
                "Short verbal frameworks — the three-point answer",
              ]}
            />
          </div>

          <div className="rounded-panel border border-line bg-surface p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-ink">Clips badly</h3>
            <Checklist
              className="mt-4"
              columns={1}
              items={[
                "Anything where a slide carries the meaning",
                "Live demos of a user interface",
                "Charts and dense tables, which are illegible when cropped",
                "Housekeeping, intros and 'we will send the slides afterwards'",
                "Polls and interactive segments with dead air",
              ]}
            />
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-[72ch]">
          <Callout title="Record with clipping in mind">
            If you know in advance that the recording will be clipped, the
            single highest-return change is to put the presenter on camera for
            the opening framing and the Q&amp;A, rather than running the whole
            hour full-screen on the deck. That one decision roughly determines
            how much of the recording is usable afterwards.
          </Callout>
        </div>
      </Section>

      <Faq items={SOLUTION_FAQS[PAGE.slug]} />

      <RelatedLinks
        title="For marketing teams"
        lede="The wider plan, the economics, and the agency version of this workflow."
        links={SOLUTION_RELATED[PAGE.slug]}
      />

      <FinalCta
        headingLead="You already ran"
        headingTrail="the hard part."
        body="The recording exists. Getting a month of posts out of it is the cheap step."
        secondary={{ label: "Estimate your output", href: "/tools/video-repurposing-calculator" }}
      />
    </>
  );
}
