import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/layout/PageHero";
import { Container, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { WorkflowSteps } from "@/components/marketing/WorkflowSteps";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";
import { FAQ_ITEMS } from "@/content/faq";

export const metadata: Metadata = pageMetadata({
  title: "How it works",
  description:
    "Upload a long recording, let Zybble find the moments worth cutting, then preview and download short clips. Three steps, explained end to end.",
  path: "/how-it-works",
});

const DETAIL = [
  {
    step: "01",
    title: "Upload the recording",
    body: "Start with the full thing — the whole episode, the whole interview, the whole webinar. Zybble needs the complete audio to judge which moments stand on their own, so there is no benefit to trimming first.",
    notes: [
      "Speech-led video gives the strongest results",
      "The upload screen states the file types and size limits for your account",
      "The credit cost of the job is shown before you confirm it",
    ],
  },
  {
    step: "02",
    title: "Let it find the moments",
    body: "Zybble transcribes the audio, scores the recording for sections that hold attention without surrounding context, cuts those into short clips, reframes them to the supported ratios and captions them from the speech.",
    notes: [
      "You choose how many clips to generate",
      "A dense hour-long conversation yields more than a short monologue",
      "Credits consumed by a generation that fails on our side are returned",
    ],
  },
  {
    step: "03",
    title: "Review, adjust, download",
    body: "Watch each clip in full before you commit to it. Adjust the supported caption styling and the basic options, then download the MP4 and any caption files the clip supports. Posting is up to you.",
    notes: [
      "Preview every clip at full size",
      "Supported caption customization and aspect ratios",
      "MP4 downloads, plus SRT and VTT where available",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="One upload in. Short clips out."
        lede="There are three steps and no hidden fourth one. This page walks through what happens at each stage, what you control, and what Zybble decides for you."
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

      <WorkflowSteps eagerFirstImage />

      <section className="section-y">
        <Container>
          <SectionHeading
            eyebrow="In detail"
            lead="What actually happens"
            trail="at each step."
          />

          <ol className="mx-auto mt-10 flex max-w-[52rem] flex-col gap-4 lg:mt-12 lg:gap-5">
            {DETAIL.map((item) => (
              <li
                key={item.step}
                className="rounded-tile bg-surface p-6 sm:p-8 lg:p-10"
              >
                <div className="flex items-baseline gap-4">
                  <span className="text-[1.3125rem] font-semibold tabular-nums text-violet">
                    {item.step}
                  </span>
                  <h3 className="text-subsection text-ink">{item.title}</h3>
                </div>
                <p className="mt-3 text-[1.125rem] leading-[1.6] text-body">
                  {item.body}
                </p>
                <ul className="mt-4 flex flex-col gap-2">
                  {item.notes.map((note) => (
                    <li
                      key={note}
                      className="flex gap-2.5 text-[1.0625rem] leading-[1.6] text-body"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.55rem] size-1.5 shrink-0 rounded-pill bg-violet"
                      />
                      {note}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Faq
        items={FAQ_ITEMS.filter((item) =>
          [
            "supported-videos",
            "clip-generation",
            "credit-calculation",
            "failed-generations",
            "downloads",
          ].includes(item.id),
        )}
      />

      <FinalCta
        headingLead="Ready to run"
        headingTrail="your first recording?"
        body="Buy a credit pack once, upload an episode, and see what comes back before you commit to anything else."
      />
    </>
  );
}
