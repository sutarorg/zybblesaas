import type { ReactNode } from "react";
import type { Block } from "@/content/articles/types";
import { ArticleBody } from "./ArticleBody";
import { TableOfContents } from "./TableOfContents";
import { Container, Eyebrow } from "@/components/ui/Section";
import { Crumb } from "./kit";

/**
 * Layout for the policy pages.
 *
 * A policy is a reference document, not a landing page: the reader arrives
 * with a specific question, so the contents are always visible and the
 * headings are linkable.
 */
export function LegalDocument({
  eyebrow,
  title,
  lede,
  updated,
  blocks,
  aside,
  art,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  updated: string;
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
        </Container>
      </section>

      <section className="pb-16 lg:pb-24">
        <Container>
          {/* Same reading column as an article: 40rem, centred from `xl`. */}
          <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[16rem_minmax(0,40rem)] xl:justify-center xl:gap-16">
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
