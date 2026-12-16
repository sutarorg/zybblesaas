import Link from "next/link";
import type { ReactNode } from "react";
import type { Block } from "@/content/articles/types";
import { cn } from "@/lib/cn";
import { SpecTable } from "./primitives";

/**
 * Renders article and policy blocks.
 *
 * Two inline marks are supported inside text: `[label](/path)` for an
 * internal link and `**bold**` for emphasis. Nothing else — no raw HTML, no
 * markdown library, no way for content to escape the design system.
 */

const TOKEN = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g;

function inline(text: string): ReactNode[] {
  return text.split(TOKEN).map((part, index) => {
    if (!part) return null;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      return href.startsWith("/") ? (
        <Link key={index} href={href} className="zy-link">
          {label}
        </Link>
      ) : (
        <a key={index} href={href} className="zy-link" rel="noreferrer" target="_blank">
          {label}
        </a>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

/** A callout whose title says the owner still has to decide something. */
function isOpenPoint(title: string): boolean {
  return /^to be confirmed/i.test(title);
}

export function ArticleBody({
  blocks,
  numbered = false,
}: {
  blocks: Block[];
  /** Prefix the h2 headings with their number, as a contract does. */
  numbered?: boolean;
}) {
  // The ordinal of each h2, found by position rather than by counting as we
  // go, so nothing is reassigned while the blocks are rendered.
  const headings = blocks.flatMap((block, index) =>
    block.type === "h2" ? [index] : [],
  );
  const sectionNumber = (index: number) => headings.indexOf(index) + 1;

  return (
    <div className="text-[1.0625rem] leading-[1.75] text-body">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={index}
                id={block.id}
                className="mt-12 scroll-mt-28 text-2xl leading-snug font-semibold tracking-[-0.015em] text-ink first:mt-0 sm:text-[1.75rem]"
              >
                {numbered ? (
                  <span className="mr-3 font-mono text-base font-medium text-muted">
                    {sectionNumber(index)}.
                  </span>
                ) : null}
                {block.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={index} className="mt-8 text-lg font-semibold text-ink">
                {block.text}
              </h3>
            );
          case "p":
            return (
              <p key={index} className="mt-4 max-w-[40rem] first:mt-0">
                {inline(block.text)}
              </p>
            );
          case "ul":
            return (
              <ul key={index} className="mt-4 flex max-w-[40rem] flex-col gap-3">
                {block.items.map((item) => (
                  <li key={item} className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="mt-[0.85em] h-[2px] w-3 shrink-0 bg-violet"
                    />
                    <span>{inline(item)}</span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={index} className="mt-4 flex max-w-[40rem] flex-col gap-3">
                {block.items.map((item, itemIndex) => (
                  <li key={item} className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="mt-[0.1em] shrink-0 font-mono text-sm text-muted"
                    >
                      {itemIndex + 1}.
                    </span>
                    <span>{inline(item)}</span>
                  </li>
                ))}
              </ol>
            );
          case "table":
            return (
              <SpecTable
                key={index}
                className="mt-8"
                caption={block.caption}
                columns={block.columns}
                rows={block.rows.map((row) => row.map(inline))}
              />
            );
          case "callout":
            return (
              <aside
                key={index}
                className={cn(
                  "mt-8 max-w-[40rem] border-l-2 pl-5",
                  isOpenPoint(block.title) ? "border-warning" : "border-ink",
                )}
              >
                <p className="text-base font-semibold text-ink">{block.title}</p>
                <p className="mt-2 text-base leading-relaxed">{inline(block.text)}</p>
              </aside>
            );
          case "takeaways":
            return (
              <aside
                key={index}
                className="mt-8 max-w-[40rem] rounded-card bg-violet-tint p-6"
                aria-label="Key takeaways"
              >
                <p className="text-sm font-semibold text-violet">Key takeaways</p>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {block.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-base leading-relaxed text-ink">
                      <span
                        aria-hidden="true"
                        className="mt-[0.7em] size-1.5 shrink-0 rounded-pill bg-violet"
                      />
                      <span>{inline(item)}</span>
                    </li>
                  ))}
                </ul>
              </aside>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
