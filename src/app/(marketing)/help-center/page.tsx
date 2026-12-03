import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { HELP_TOPICS } from "@/content/resources";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Plus } from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "Help Center",
  description:
    "Answers on uploads, credits, generations, captions, exports and your account — written as straight answers, not deflections.",
  path: "/help-center",
});

export default function HelpCenterPage() {
  return (
    <>
      <PageHero
        eyebrow="Help Center"
        title="Straight answers about using Zybble."
        lede="Five topics covering everything the product does. If your question isn't answered here, send it to us — a person reads every message and the answer usually ends up on this page."
        actions={
          <ButtonLink href="/contact" size="lg" withArrow>
            Contact support
          </ButtonLink>
        }
      />

      <section className="section-y">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
            <nav
              aria-label="Help topics"
              className="lg:sticky lg:top-28 lg:self-start"
            >
              <h2 className="text-sm font-semibold text-ink">Topics</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {HELP_TOPICS.map((topic) => (
                  <li key={topic.id}>
                    <a
                      href={`#${topic.id}`}
                      className="text-base text-body transition-colors duration-150 hover:text-ink"
                    >
                      {topic.title}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-8 rounded-card border border-line bg-surface p-5">
                <h2 className="text-base font-semibold text-ink">
                  Still stuck?
                </h2>
                <p className="mt-1.5 text-base leading-relaxed text-body">
                  Send the project name and what you expected to happen.
                </p>
                <Link href="/contact" className="zy-link mt-3 inline-block text-base">
                  Contact support
                </Link>
              </div>
            </nav>

            <div className="flex flex-col gap-12">
              {HELP_TOPICS.map((topic) => (
                <section
                  key={topic.id}
                  id={topic.id}
                  aria-labelledby={`${topic.id}-heading`}
                  className="scroll-mt-28"
                >
                  <h2
                    id={`${topic.id}-heading`}
                    className="text-subsection text-ink"
                  >
                    {topic.title}
                  </h2>
                  <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-body">
                    {topic.intro}
                  </p>

                  <ul className="mt-5 flex flex-col gap-2.5">
                    {topic.entries.map((entry) => (
                      <li key={entry.id}>
                        <details
                          id={entry.id}
                          className="group scroll-mt-28 rounded-card border border-line bg-surface transition-colors duration-200 open:bg-white hover:border-line-strong"
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-md font-medium text-ink [&::-webkit-details-marker]:hidden">
                            {entry.question}
                            <span
                              aria-hidden="true"
                              className="flex size-6 shrink-0 items-center justify-center rounded-pill text-body transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-45 group-open:text-violet"
                            >
                              <Plus className="size-4" />
                            </span>
                          </summary>
                          <div className="px-5 pb-5">
                            <p className="max-w-[62ch] text-base leading-relaxed text-body">
                              {entry.answer}
                            </p>
                          </div>
                        </details>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
