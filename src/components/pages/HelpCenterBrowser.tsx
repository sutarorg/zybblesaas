"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { HelpArticle } from "@/content/pages/help-center";
import { ChevronRight, Close, Search } from "@/components/ui/Icons";

/**
 * The Help Center browser.
 *
 * Search runs over the question, the summary and the body, so a phrase from
 * an answer finds the article. Category chips narrow the list; the article
 * opens in place rather than on a new page, because most people are looking
 * for one answer and then leaving.
 */
export function HelpCenterBrowser({
  articles,
  categories,
}: {
  articles: HelpArticle[];
  categories: readonly string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(articles[0]?.id ?? null);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return articles.filter((article) => {
      if (category && article.category !== category) return false;
      if (!needle) return true;
      const haystack = [article.question, article.summary, ...article.body]
        .join(" ")
        .toLowerCase();
      return needle.split(/\s+/).every((word) => haystack.includes(word));
    });
  }, [articles, category, query]);

  const grouped = useMemo(() => {
    return categories
      .map((name) => ({
        name,
        items: results.filter((article) => article.category === name),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, results]);

  return (
    <div>
      <div className="rounded-tile bg-surface p-5 sm:p-6">
        <label htmlFor="help-search" className="sr-only">
          Search the Help Center
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
          />
          <input
            id="help-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search: credits, watermark, captions, refund…"
            className="h-12 w-full rounded-control bg-white pr-11 pl-12 text-base text-ink placeholder:text-muted focus:ring-2 focus:ring-violet/40 focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-pill text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
            >
              <Close className="size-4" />
            </button>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={category === null}
            onClick={() => setCategory(null)}
            className={cn(
              "rounded-control px-3.5 py-2 text-sm font-medium transition-colors duration-150",
              category === null
                ? "bg-violet text-white"
                : "bg-white text-body hover:bg-surface-2 hover:text-ink",
            )}
          >
            All topics
          </button>
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(category === name ? null : name)}
              className={cn(
                "rounded-control px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                category === name
                  ? "bg-violet text-white"
                  : "bg-white text-body hover:bg-surface-2 hover:text-ink",
              )}
            >
              {name}
            </button>
          ))}
        </div>

        <p className="mt-4 text-sm text-muted" aria-live="polite">
          {results.length} {results.length === 1 ? "article" : "articles"}
          {category ? ` in ${category}` : ""}
          {query ? ` matching “${query.trim()}”` : ""}
        </p>
      </div>

      {grouped.length === 0 ? (
        <div className="mt-6 rounded-tile bg-surface p-8 text-center">
          <p className="text-lg font-medium text-ink">Nothing matches that search</p>
          <p className="mx-auto mt-2 max-w-[36rem] text-base leading-relaxed text-body">
            Try a shorter phrase, or clear the topic filter. If the answer is
            not here, the{" "}
            <Link href="/contact" className="zy-link">
              contact page
            </Link>{" "}
            is the next stop.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory(null);
            }}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-control border border-line bg-white px-4 text-base font-semibold text-ink transition-colors duration-150 hover:bg-surface"
          >
            Show every article
          </button>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-10">
          {grouped.map((group) => (
            <section key={group.name} aria-labelledby={`help-${group.name}`}>
              <h3 id={`help-${group.name}`} className="text-subsection text-ink">
                {group.name}
              </h3>
              <ul className="mt-4 flex flex-col gap-3">
                {group.items.map((article) => {
                  const open = article.id === openId;
                  return (
                    <li key={article.id}>
                      <div className="rounded-tile bg-surface">
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-controls={`help-panel-${article.id}`}
                          onClick={() => setOpenId(open ? null : article.id)}
                          className="flex w-full items-start justify-between gap-4 px-6 py-5 text-left"
                        >
                          <span>
                            <span className="block text-lg font-medium text-ink">
                              {article.question}
                            </span>
                            <span className="mt-1 block text-base leading-relaxed text-body">
                              {article.summary}
                            </span>
                          </span>
                          <ChevronRight
                            aria-hidden="true"
                            className={cn(
                              "mt-1 size-5 shrink-0 text-muted transition-transform duration-200",
                              open && "rotate-90 text-violet",
                            )}
                          />
                        </button>
                        {open ? (
                          <div
                            id={`help-panel-${article.id}`}
                            className="px-6 pb-6"
                          >
                            <div className="max-w-measure rounded-card bg-white p-5">
                              {article.body.map((paragraph) => (
                                <p
                                  key={paragraph}
                                  className="text-base leading-relaxed text-body [&+p]:mt-3"
                                >
                                  {paragraph}
                                </p>
                              ))}
                              {article.links && article.links.length > 0 ? (
                                <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-4">
                                  {article.links.map((link) => (
                                    <Link key={link.href} href={link.href} className="zy-link inline-flex min-h-6 items-center text-sm">
                                      {link.label}
                                    </Link>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
