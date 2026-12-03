import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { CREDIT_PACKS, pricePerCredit } from "@/content/pricing";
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
  DataTable,
  Heading,
  NumberedSteps,
  RelatedLinks,
  Section,
} from "@/components/seo/Blocks";
import { SampleClips } from "@/components/marketing/SampleClips";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";

const PAGE = SOLUTIONS["for-content-creators"];

export const metadata: Metadata = pageMetadata({
  title: PAGE.title,
  description: PAGE.description,
  path: `/${PAGE.slug}`,
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: PAGE.crumb, path: `/${PAGE.slug}` },
];

const WEEK = [
  {
    title: "You record the thing you were going to record anyway",
    body: "Nothing about your production changes. Zybble sits after the recording, not before it, and it has no opinion about your format.",
  },
  {
    title: "Upload once, while you are exporting the main cut",
    body: "The job runs in the background. There is nothing to supervise and nothing to sit through.",
  },
  {
    title: "Review the set in the time it takes to drink a coffee",
    body: "Watch each candidate muted from the top. Keep the ones that hold, discard the rest without guilt — a smaller set of good clips beats a full set of adequate ones.",
  },
  {
    title: "Download and post on your own schedule",
    body: "Zybble gives you files. Where they go, when, and with what caption is entirely yours — it does not touch your accounts.",
  },
];

const OBJECTIONS = [
  {
    title: "“AI clips all look the same”",
    body: "A fair complaint about tools that add stock B-roll, synthetic voiceover and the same bouncing caption preset to everything. Zybble cuts your footage and captions what you said. The only editorial decision it makes is where to start and stop.",
  },
  {
    title: "“It will pick the wrong moments”",
    body: "Sometimes it will. It reads a transcript, so it misses anything that lands because of a look or a shared reference with your audience. Generate more than you need and discard — the cost of a weak candidate is a few seconds of your attention.",
  },
  {
    title: "“I do not want another subscription”",
    body: "Neither did we. Credit packs are bought once, sit on the account, and never renew. In a month where you record nothing, Zybble costs nothing.",
  },
  {
    title: "“I already have an editor”",
    body: "Then this is probably not for you, and that is a reasonable outcome. Zybble is for people whose clips do not get made because there is no editor and no spare afternoon.",
  },
];

export default function ForContentCreatorsPage() {
  const starter = CREDIT_PACKS[0];
  const creator = CREDIT_PACKS[1];
  const studio = CREDIT_PACKS[2];

  return (
    <>
      <JsonLd json={graph([breadcrumbSchema(TRAIL)])} />
      <LandingView
        path={`/${PAGE.slug}`}
        pageType="solution"
        topic={PAGE.primaryTopic}
      />

      <PageHero
        eyebrow="For creators"
        title="For the recordings you never get around to clipping."
        lede="If you publish long-form regularly, you already know the clips would help. The reason they do not exist is not that you disagree — it is that the week runs out. Zybble removes the part of that job that is purely mechanical."
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              Start Creating Free
            </ButtonLink>
            <ButtonLink href="/examples" variant="secondary" size="lg">
              Watch examples
            </ButtonLink>
          </>
        }
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      {/* ---- the week ---- */}
      <Section>
        <Heading
          eyebrow="The rhythm"
          lead="Where this fits"
          trail="in a normal week."
          align="left"
          lede="Deliberately boring. A repurposing tool that requires you to change how you record has already failed."
        />
        <NumberedSteps className="mt-10 max-w-[56rem]" items={WEEK} />
      </Section>

      {/* ---- objections ---- */}
      <Section tone="surface">
        <Heading
          eyebrow="Honestly"
          lead="The four objections"
          trail="we hear most."
          lede="Two of them are right some of the time. Here they are with straight answers rather than reassurance."
        />
        <BenefitGrid className="mt-10" columns={2} items={OBJECTIONS} />
      </Section>

      {/* ---- the money, using only real numbers ---- */}
      <Section id="cost">
        <Heading
          eyebrow="What it costs"
          lead="Three packs."
          trail="No renewal, no tiers."
          lede="These are the only prices. Every pack unlocks the entire product — the difference is how many credits you get and what each one effectively costs."
        />

        <DataTable
          className="mt-10"
          caption="Zybble credit packs and effective price per credit"
          columns={["Pack", "One-time price", "Credits", "Effective per credit"]}
          rows={CREDIT_PACKS.map((pack) => [
            pack.name,
            `$${pack.priceUsd}`,
            `${pack.credits}`,
            pricePerCredit(pack),
          ])}
        />

        <div className="mx-auto mt-8 max-w-[72ch]">
          <Callout title="How to think about which pack">
            Start with {starter.name} at ${starter.priceUsd}. Run one real
            recording through it and note what the job reported — that single
            number tells you more about your own cost per episode than any
            estimate here could. If the output is worth repeating,{" "}
            {creator.name} at ${creator.priceUsd} is the pack most people move
            to, and {studio.name} at ${studio.priceUsd} exists for working
            through a back catalogue. Nothing expires at the end of the month,
            so there is no reason to buy ahead.
          </Callout>
        </div>
      </Section>

      <SampleClips />

      <Faq items={SOLUTION_FAQS[PAGE.slug]} />

      <RelatedLinks
        title="Next"
        lede="Format guides, the category landscape, and a calculator for your own numbers."
        links={SOLUTION_RELATED[PAGE.slug]}
      />

      <FinalCta
        headingLead="The recording"
        headingTrail="is already made."
        body="Everything after it is the part that keeps not happening. That is the part this is for."
      />
    </>
  );
}
