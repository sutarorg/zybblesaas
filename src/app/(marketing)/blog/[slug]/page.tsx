import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { blogPostingSchema, breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ARTICLE_SLUGS,
  articleSections,
  articleWordCount,
  getArticle,
} from "@/content/articles";
import { ARTICLE_META } from "@/content/articles/meta";
import { ArticleBody } from "@/components/site/ArticleBody";
import { ArticleArt } from "@/components/site/ArticleArt";
import { TableOfContents } from "@/components/site/TableOfContents";
import {
  ArrowLink,
  Band,
  ClosingBand,
  FaqList,
  NextLinks,
  Trail,
} from "@/components/site/primitives";
import { Clock } from "@/components/ui/Icons";
import { Eyebrow } from "@/components/ui/Section";

type Params = { slug: string };

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function generateStaticParams(): Params[] {
  return ARTICLE_SLUGS.map((slug) => ({ slug }));
}

/**
 * The registry is the whole set: a slug that `generateStaticParams` did not
 * build is not an article, and is answered with a 404 before the page runs.
 *
 * Without this the route falls back to rendering an unknown slug, and with
 * Partial Prefetching that fallback is answered from an empty prerendered
 * shell which commits a 200 before `notFound()` can run: the first request
 * to an unknown slug is a soft 404, and only the second returns 404.
 * `dynamicParams = false` is rejected under `cacheComponents`, and
 * `instant = false` does not change the first response, so this is the
 * config that does. It is `unstable_` in Next 16.4.
 */
export const unstable_paramMatching = { slug: "not-found" } as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  const meta = ARTICLE_META[article.slug];
  return pageMetadata({
    title: meta?.title ?? article.title,
    description: meta?.description ?? article.description,
    keywords: meta?.keywords,
    path: `/blog/${article.slug}`,
    ogType: "article",
    publishedTime: article.published,
    modifiedTime: article.updated,
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const sections = articleSections(article);
  const wordCount = articleWordCount(article);

  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: article.title, path: `/blog/${article.slug}` },
          ]),
          blogPostingSchema({
            title: article.title,
            description: article.description,
            slug: article.slug,
            published: article.published,
            updated: article.updated,
            wordCount,
          }),
        ])}
      />

      <article>
        {/* ---- Opening ---- */}
        <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
          {/* Same trail as the BreadcrumbList below: Home, Blog, this article. */}
          <Trail
            items={[
              { label: "Home", href: "/" },
              { label: "Blog", href: "/blog" },
              { label: article.title },
            ]}
          />
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-14">
            <div>
              <Eyebrow>{article.category}</Eyebrow>
              <h1 className="mt-5 text-[clamp(1.875rem,1.25rem+2.4vw,3.25rem)] leading-[1.06] font-semibold tracking-[-0.034em] text-ink">
                {article.title}
              </h1>
              <p className="text-lede mt-6 max-w-[42rem] text-body">{article.lede}</p>
              {/* The separators are hidden once the row wraps, so a line
                  never starts with a stray dot. */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
                <span className="flex items-center gap-2">
                  <Clock className="size-4" aria-hidden="true" />
                  {article.readingMinutes} min read
                </span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span>Updated {formatDate(article.updated)}</span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span>{wordCount.toLocaleString("en-GB")} words</span>
              </div>
            </div>
            <div className="rounded-tile bg-surface p-5 sm:p-7">
              <ArticleArt slug={article.slug} />
            </div>
          </div>
        </Band>

        {/*
          The reading column is 42rem — about 75 characters at article size —
          with the contents rail beside it. From `xl` the pair is centred in
          the container rather than left against it, so the space a measure
          that narrow leaves over is shared by both sides.
        */}
        <Band tone="canvas" pad="tight" className="pt-2 sm:pt-4">
          <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,42rem)] lg:items-start lg:gap-16 xl:justify-center">
            <div className="lg:sticky lg:top-28">
              <TableOfContents items={sections} />
              <div className="mt-8 hidden lg:block">
                <p className="text-sm font-semibold text-ink">
                  Try it on your own recording
                </p>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  One credit covers a started minute of source video. The
                  smallest pack is $9 for 100 credits.
                </p>
                <ArrowLink href="/pricing" className="mt-2 text-sm">
                  See the packs
                </ArrowLink>
              </div>
            </div>
            <div className="min-w-0">
              <ArticleBody blocks={article.body} />
              {/* On a phone the rail is a disclosure above the article, so
                  the offer follows the article instead of preceding it. */}
              <div className="mt-12 border-t border-line pt-8 lg:hidden">
                <p className="text-sm font-semibold text-ink">
                  Try it on your own recording
                </p>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  One credit covers a started minute of source video. The
                  smallest pack is $9 for 100 credits.
                </p>
                <ArrowLink href="/pricing" className="mt-2 text-sm">
                  See the packs
                </ArrowLink>
              </div>
            </div>
          </div>
        </Band>
      </article>

      <Band tone="surface" pad="tight">
        <FaqList
          id="faq"
          title="Questions about this topic."
          items={article.faqs.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      <Band tone="canvas" pad="tight">
        <NextLinks title="Related reading" links={article.related} />
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            The fastest way to learn
            <br />
            <span className="font-normal text-white/70">is one recording.</span>
          </>
        }
        body="Run an episode you know well and compare the clips to the ones you would have chosen. That single comparison answers more than any guide."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Browse every article", href: "/blog" }}
      />
    </>
  );
}
