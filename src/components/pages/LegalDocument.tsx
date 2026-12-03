import type { ReactNode } from "react";
import type { Block } from "@/content/articles/types";
import { ArticleBody } from "./ArticleBody";
import { TableOfContents } from "./TableOfContents";
import { Container, Eyebrow } from "@/components/ui/Section";
import { Crumb } from "./kit";
import { Alert } from "@/components/ui/Icons";

/**
 * Layout for the policy pages.
 *
 * A policy is a reference document, not a landing page: the reader arrives
 * with a specific question, so the contents are always visible, the headings
 * are linkable, and the draft status is stated at the top rather than buried.
 */
export function LegalDocument({
  eyebrow,
  title,
  lede,
  updated,
  draftNote,
  blocks,
  aside,
  art,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  updated: string;
  draftNote: string;
  blocks: Block[];
  /** Extra content under the contents list. */
  aside?: ReactNode;
  /** Drawing beside the title. */
  art?: ReactNode;
}) {
  const sections = blocks
    .filter((block): block is Extract<Block, { type: "h2" }> => block.type === "h2")
    .map((block) => ({ id: block.id, text: block.text }));

  return (
    <>
      <section className="pt-8 pb-6 lg:pt-14 lg:pb-8">
        <Container>
          <Crumb trail={[{ label: "Home", href: "/" }, { label: title }]} />
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14">
            <div>
              <Eyebrow>{eyebrow}</Eyebrow>
              <h1 className="text-section mt-5 text-ink">{title}</h1>
              <p className="text-lede mt-6 text-body">{lede}</p>
              <p className="mt-5 text-sm text-muted">Last updated {updated}</p>
            </div>
            {art ? <div className="rounded-tile bg-surface p-5 sm:p-7">{art}</div> : null}
          </div>

          <div className="mt-8 flex max-w-[52rem] gap-3 rounded-tile bg-warning-soft p-5">
            <Alert className="mt-0.5 size-5 shrink-0 text-warning-ink" aria-hidden="true" />
            <p className="text-base leading-relaxed text-body">
              <strong className="font-semibold text-ink">Draft. </strong>
              {draftNote}
            </p>
          </div>
        </Container>
      </section>

      <section className="pb-16 lg:pb-24">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <TableOfContents items={sections} label="Contents" />
              {aside ? <div className="mt-4">{aside}</div> : null}
            </div>
            <div className="min-w-0">
              <ArticleBody blocks={blocks} />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
