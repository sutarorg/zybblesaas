import type { ReactNode } from "react";
import Link from "next/link";
import type { Block } from "@/content/articles/types";
import { SITE } from "@/content/site";
import { ArticleBody } from "./ArticleBody";
import { TableOfContents } from "./TableOfContents";
import { Band, PageTitle, Standfirst, Trail } from "./primitives";
import { Eyebrow } from "@/components/ui/Section";

/**
 * Layout for the policy pages.
 *
 * A policy is a reference document, not a landing page: the reader arrives
 * with a specific question, so the contents are always one tap away, the
 * headings are linkable, and the text sits in a reading column of its own.
 */
export function LegalDocument({
  eyebrow,
  title,
  lede,
  updated,
  blocks,
  aside,
  intro,
  numbered = false,
  related,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  updated: string;
  blocks: Block[];
  /** A summary shown under the title and above the document. */
  intro?: ReactNode;
  /** Extra content under the contents list. */
  aside?: ReactNode;
  /** Number the sections, as a contract does. */
  numbered?: boolean;
  /** The other documents that apply, linked at the end. */
  related?: Array<{ label: string; href: string }>;
}) {
  const sections = blocks
    .filter((block): block is Extract<Block, { type: "h2" }> => block.type === "h2")
    .map((block) => ({ id: block.id, text: block.text }));

  return (
    <>
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: title }]} />
        <div className="mt-8 max-w-[58rem]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <PageTitle lead={title} className="mt-5" />
          <Standfirst className="mt-6">{lede}</Standfirst>
          <p className="mt-5 text-sm text-muted">Last updated {updated}</p>
        </div>
        {intro ? <div className="mt-10 lg:mt-14">{intro}</div> : null}
      </Band>

      <Band tone="canvas" pad="tight" className="pt-2 sm:pt-4">
        <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,42rem)] lg:items-start lg:gap-16 xl:justify-center">
          <div className="lg:sticky lg:top-28">
            <TableOfContents items={sections} label="Contents" numbered={numbered} />
            {aside ? <div className="mt-8">{aside}</div> : null}
          </div>

          <div className="min-w-0">
            <ArticleBody blocks={blocks} numbered={numbered} />

            <div className="mt-14 max-w-[40rem] border-t border-line pt-8">
              <h2 className="text-lg font-semibold text-ink">
                Questions about this document
              </h2>
              <p className="mt-2 text-base leading-relaxed text-body">
                Write to{" "}
                <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
                  {SITE.supportEmail}
                </a>{" "}
                or use the{" "}
                <Link href="/contact" className="zy-link">
                  contact page
                </Link>
                .
              </p>
              {related && related.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                  {related.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="zy-link text-base">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>
      </Band>
    </>
  );
}
