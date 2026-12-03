import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { GUIDES } from "@/content/resources";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { FinalCta } from "@/components/marketing/FinalCta";

export const metadata: Metadata = pageMetadata({
  title: "Guides",
  description:
    "Practical walkthroughs of the Zybble workflow: your first clip, recording better source audio, choosing what to keep and planning a credit budget.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <>
      <PageHero
        eyebrow="Guides"
        title="Walkthroughs of the Zybble workflow."
        lede="Four guides covering the whole loop, from the recording you make to the clip you post. Each one is a checklist you can work through in order."
        actions={
          <ButtonLink href="/tutorials" variant="secondary" size="lg">
            Short tutorials instead
          </ButtonLink>
        }
      />

      <section className="section-y">
        <Container>
          <ol className="flex flex-col gap-5">
            {GUIDES.map((guide, index) => (
              <li
                key={guide.slug}
                id={guide.slug}
                className="scroll-mt-28 rounded-panel border border-line bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-pill bg-violet-light px-2.5 py-1 text-xs font-medium text-violet">
                    Guide {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm text-muted">
                    About {guide.readingMinutes} minutes
                  </span>
                </div>

                <h2 className="text-subsection mt-3 text-ink">{guide.title}</h2>
                <p className="mt-2 max-w-[64ch] text-base leading-relaxed text-body">
                  {guide.summary}
                </p>

                <ol className="mt-5 flex flex-col gap-2.5">
                  {guide.steps.map((step, stepIndex) => (
                    <li key={step} className="flex gap-3">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-surface-2 text-xs font-medium tabular-nums text-ink">
                        {stepIndex + 1}
                      </span>
                      <span className="max-w-[62ch] text-base leading-relaxed text-body">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <FinalCta
        headingLead="Work through it"
        headingTrail="on a real episode."
        body="Guides are more useful with something running alongside them. Start with one recording and one small credit pack."
        secondary={{ label: "Open the Help Center", href: "/help-center" }}
      />
    </>
  );
}
