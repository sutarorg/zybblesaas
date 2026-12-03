import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { TUTORIALS, type Tutorial } from "@/content/resources";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { FinalCta } from "@/components/marketing/FinalCta";

export const metadata: Metadata = pageMetadata({
  title: "Tutorials",
  description:
    "Short, single-task lessons on using Zybble: uploading, reading the credit cost, previewing clips, adjusting captions and exporting.",
  path: "/tutorials",
});

const LEVELS: Tutorial["level"][] = [
  "Start here",
  "Everyday",
  "Getting more out of it",
];

export default function TutorialsPage() {
  return (
    <>
      <PageHero
        eyebrow="Tutorials"
        title="One task at a time."
        lede="Short lessons, each covering a single thing you will do in Zybble. Work through the first group before your first upload; the rest make sense once you have clips to look at."
        actions={
          <ButtonLink href="/guides" variant="secondary" size="lg">
            Longer guides instead
          </ButtonLink>
        }
      />

      <section className="section-y">
        <Container>
          <div className="flex flex-col gap-12">
            {LEVELS.map((level) => {
              const items = TUTORIALS.filter(
                (tutorial) => tutorial.level === level,
              );
              if (items.length === 0) return null;

              return (
                <section key={level} aria-labelledby={`level-${level}`}>
                  <h2
                    id={`level-${level}`}
                    className="text-xs font-semibold uppercase tracking-[0.1em] text-muted"
                  >
                    {level}
                  </h2>

                  <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((tutorial) => (
                      <li key={tutorial.slug}>
                        <article
                          id={tutorial.slug}
                          className="flex h-full scroll-mt-28 flex-col rounded-card border border-line bg-white p-6"
                        >
                          <p className="text-sm text-muted">
                            {tutorial.minutes} min
                          </p>
                          <h3 className="mt-2 text-lg font-semibold text-ink">
                            {tutorial.title}
                          </h3>
                          <p className="mt-2 flex-1 text-base leading-relaxed text-body">
                            {tutorial.summary}
                          </p>
                        </article>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>

          <div className="mt-12 rounded-panel border border-line bg-surface p-6 sm:p-8">
            <h2 className="text-subsection text-ink">
              Full lesson pages are being written
            </h2>
            <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-body">
              Each tutorial above is a planned lesson with its scope fixed. The
              step-by-step pages are published as the matching part of the
              product ships, so that what you read always matches what you see
              on screen. In the meantime the{" "}
              <Link href="/help-center" className="zy-link">
                Help Center
              </Link>{" "}
              answers the same questions in short form, and the{" "}
              <Link href="/guides" className="zy-link">
                guides
              </Link>{" "}
              cover the workflow end to end.
            </p>
          </div>
        </Container>
      </section>

      <FinalCta
        headingLead="Learn it"
        headingTrail="by running one episode."
        body="Nothing here takes long. The fastest way through is to upload something real and follow along."
        secondary={{ label: "Open the Help Center", href: "/help-center" }}
      />
    </>
  );
}
