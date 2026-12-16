"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { HelpArticle } from "@/content/pages/help-center";
import { Close, Plus, Search } from "@/components/ui/Icons";

/**
 * The Help Center browser.
 *
 * Search runs over the question, the summary and the body, so a phrase from
 * an answer finds the article. A topic narrows the list; an article opens in
 * place rather than on a new page, because most people are looking for one
 * answer and then leaving.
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

  const countFor = (name: string | null) =>
    name === null
      ? articles.length
      : articles.filter((article) => article.category === name).length;

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-14">
      {/* topics */}
      <nav aria-label="Help Center topics" className="lg:sticky lg:top-28">
        <p className="text-sm font-semibold text-ink">Topics</p>
        <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          <li>
            <TopicButton
              selected={category === null}
              label="All topics"
              count={countFor(null)}
              onClick={() => setCategory(null)}
            />
          </li>
          {categories.map((name) => (
            <li key={name}>
              <TopicButton
                selected={category === name}
                label={name}
                count={countFor(name)}
                onClick={() => setCategory(category === name ? null : name)}
              />
            </li>
          ))}
        </ul>
      </nav>

      <div>
        {/* search */}
        <div className="relative">
          <label htmlFor="help-search" className="sr-only">
            Search the Help Center
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted"
          />
          <input
            id="help-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search: credits, watermark, captions, refund…"
            className="h-14 w-full rounded-control bg-surface pr-12 pl-14 text-lg text-ink placeholder:text-muted focus:ring-2 focus:ring-violet/40 focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex size-9 -translate-y-1/2 items-center justify-center rounded-pill text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
            >
              <Close className="size-4" />
            </button>
          ) : null}
        </div>

        <p className="mt-4 text-sm text-muted" aria-live="polite">
          {results.length} {results.length === 1 ? "article" : "articles"}
          {category ? ` in ${category}` : ""}
          {query ? ` matching “${query.trim()}”` : ""}
        </p>

        {grouped.length === 0 ? (
          <div className="mt-8 border-t border-line pt-8">
            <p className="text-lg font-medium text-ink">Nothing matches that search</p>
            <p className="mt-2 max-w-[36rem] text-base leading-relaxed text-body">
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
              className="mt-5 inline-flex h-11 items-center justify-center rounded-control border border-line bg-white px-4 text-base font-semibold text-ink transition-colors duration-150 hover:bg-surface"
            >
              Show every article
            </button>
          </div>
        ) : (
          <div className="mt-8 flex flex-col gap-10">
            {grouped.map((group) => (
              <section key={group.name} aria-labelledby={`help-${group.name}`}>
                <h3
                  id={`help-${group.name}`}
                  className="text-xl font-semibold text-ink"
                >
                  {group.name}
                </h3>
                <div className="mt-3 border-b border-line">
                  {group.items.map((article) => {
                    const open = article.id === openId;
                    return (
                      <div key={article.id} className="border-t border-line">
                        <h4>
                          <button
                            type="button"
                            aria-expanded={open}
                            aria-controls={`help-panel-${article.id}`}
                            onClick={() => setOpenId(open ? null : article.id)}
                            className="group flex w-full items-start justify-between gap-6 py-5 text-left"
                          >
                            <span className="min-w-0">
                              <span className="block text-lg font-medium text-ink">
                                {article.question}
                              </span>
                              <span className="mt-1 block max-w-measure text-base leading-relaxed text-body">
                                {article.summary}
                              </span>
                            </span>
                            <span
                              aria-hidden="true"
                              className={cn(
                                "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-pill bg-surface text-muted transition-transform duration-200",
                                open && "rotate-45 bg-violet-light text-violet",
                              )}
                            >
                              <Plus className="size-4" />
                            </span>
                          </button>
                        </h4>
                        {open ? (
                          <div id={`help-panel-${article.id}`} className="pb-6">
                            <div className="max-w-measure border-l-2 border-violet pl-5">
                              {article.body.map((paragraph) => (
                                <p
                                  key={paragraph}
                                  className="text-base leading-relaxed text-body [&+p]:mt-3"
                                >
                                  {paragraph}
                                </p>
                              ))}
                              {article.links && article.links.length > 0 ? (
                                <div className="mt-4 flex flex-wrap gap-4">
                                  {article.links.map((link) => (
                                    <Link
                                      key={link.href}
                                      href={link.href}
                                      className="zy-link inline-flex min-h-6 items-center text-sm"
                                    >
                                      {link.label}
                                    </Link>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TopicButton({
  selected,
  label,
  count,
  onClick,
}: {
  selected: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex min-h-11 w-full items-center justify-between gap-3 rounded-control px-3.5 py-2 text-left text-sm font-medium transition-colors duration-150 lg:px-3",
        selected
          ? "bg-violet text-white"
          : "bg-surface text-body hover:bg-surface-2 hover:text-ink",
      )}
    >
      <span>{label}</span>
      <span className={cn("tabular-nums", selected ? "text-white/75" : "text-muted")}>
        {count}
      </span>
    </button>
  );
}
