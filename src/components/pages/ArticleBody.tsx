import Link from "next/link";
import type { ReactNode } from "react";
import type { Block } from "@/content/articles/types";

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

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-6">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={index}
                id={block.id}
                className="mt-6 scroll-mt-28 text-subsection text-ink first:mt-0"
              >
                {block.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={index} className="mt-2 text-xl font-semibold text-ink">
                {block.text}
              </h3>
            );
          case "p":
            return (
              <p key={index} className="max-w-[68ch] text-lg leading-[1.7] text-body">
                {inline(block.text)}
              </p>
            );
          case "ul":
            return (
              <ul key={index} className="flex max-w-[68ch] flex-col gap-2.5">
                {block.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-lg leading-[1.65] text-body">
                    <span aria-hidden="true" className="mt-[0.7em] size-1.5 shrink-0 rounded-pill bg-violet" />
                    <span>{inline(item)}</span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={index} className="flex max-w-[68ch] flex-col gap-3">
                {block.items.map((item, itemIndex) => (
                  <li key={item} className="flex items-start gap-3 text-lg leading-[1.65] text-body">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill bg-surface-2 text-xs font-semibold tabular-nums text-body"
                    >
                      {itemIndex + 1}
                    </span>
                    <span>{inline(item)}</span>
                  </li>
                ))}
              </ol>
            );
          case "table":
            return (
              <div key={index} className="overflow-x-auto rounded-tile bg-white">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">{block.caption}</caption>
                  <thead>
                    <tr className="border-b border-line bg-surface">
                      {block.columns.map((column) => (
                        <th
                          key={column}
                          scope="col"
                          className="px-5 py-3.5 text-sm font-semibold text-ink"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex} className="border-t border-line">
                        {row.map((cell, cellIndex) => (
                          <td
                            key={cellIndex}
                            className={
                              cellIndex === 0
                                ? "px-5 py-4 align-top text-base font-medium text-ink"
                                : "px-5 py-4 align-top text-base leading-relaxed text-body"
                            }
                          >
                            {inline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "callout":
            return (
              <aside key={index} className="max-w-[68ch] rounded-tile bg-surface p-6">
                <p className="text-lg font-semibold text-ink">{block.title}</p>
                <p className="mt-2 text-base leading-relaxed text-body">{inline(block.text)}</p>
              </aside>
            );
          case "takeaways":
            return (
              <aside
                key={index}
                className="max-w-[68ch] rounded-tile bg-violet-tint p-6"
                aria-label="Key takeaways"
              >
                <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
                  Key takeaways
                </p>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {block.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-base leading-relaxed text-ink">
                      <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-pill bg-violet" />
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
