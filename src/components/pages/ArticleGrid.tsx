"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Article } from "@/content/articles";
import { ArticleArt } from "./ArticleArt";
import { Clock } from "@/components/ui/Icons";

const CATEGORIES = ["All", "Guide", "Explainer", "Comparison", "Pricing"] as const;

/**
 * The blog index.
 *
 * One featured article at full width, then the rest as cards. The category
 * filter is a row of chips rather than a sidebar, because there are four
 * categories and ten articles — a sidebar would give the filter more weight
 * than the writing.
 */
export function ArticleGrid({ articles }: { articles: Article[] }) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const visible = useMemo(
    () =>
      category === "All"
        ? articles
        : articles.filter((article) => article.category === category),
    [articles, category],
  );

  const [featured, ...rest] = visible;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {CATEGORIES.map((name) => {
          const selected = name === category;
          const count =
            name === "All"
              ? articles.length
              : articles.filter((article) => article.category === name).length;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              onClick={() => setCategory(name)}
              className={cn(
                "rounded-control px-4 py-2 text-base font-medium transition-colors duration-150",
                selected
                  ? "bg-violet text-white"
                  : "bg-surface text-body hover:bg-surface-2 hover:text-ink",
              )}
            >
              {name}{" "}
              <span className={cn("tabular-nums", selected ? "text-white/75" : "text-muted")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {featured ? (
        <Link
          href={`/blog/${featured.slug}`}
          className="group mt-8 grid gap-6 rounded-tile bg-surface p-6 transition-colors duration-150 hover:bg-surface-2 sm:p-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-10"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-pill bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-violet">
              {featured.category}
            </span>
            <h2 className="text-subsection mt-4 text-ink group-hover:text-violet">
              {featured.title}
            </h2>
            <p className="mt-3 max-w-[46rem] text-base leading-relaxed text-body">
              {featured.lede}
            </p>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted">
              <Clock className="size-4" aria-hidden="true" />
              {featured.readingMinutes} min read
            </p>
          </div>
          <div className="rounded-card bg-white p-5">
            <ArticleArt slug={featured.slug} />
          </div>
        </Link>
      ) : null}

      {rest.length > 0 ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {rest.map((article) => (
            <Link
              key={article.slug}
              href={`/blog/${article.slug}`}
              className="group flex h-full flex-col rounded-tile bg-surface p-6 transition-colors duration-150 hover:bg-surface-2"
            >
              <div className="rounded-card bg-white p-4">
                <ArticleArt slug={article.slug} className="max-h-40" />
              </div>
              <span className="mt-5 text-xs font-semibold uppercase tracking-[0.06em] text-violet">
                {article.category}
              </span>
              <h3 className="mt-2 text-xl font-semibold leading-snug text-ink group-hover:text-violet">
                {article.title}
              </h3>
              <p className="mt-2.5 flex-1 text-base leading-relaxed text-body">
                {article.lede}
              </p>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted">
                <Clock className="size-4" aria-hidden="true" />
                {article.readingMinutes} min read
              </p>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
