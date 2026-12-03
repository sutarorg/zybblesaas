import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import {
  ARTICLES,
  getArticle,
  tableOfContents,
  wordCount,
} from "@/content/articles";
import { SITE } from "@/content/site";
import { blogPostingSchema, breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Container } from "@/components/ui/Section";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { ArticleEngagement } from "@/components/blog/ArticleEngagement";
import { RelatedLinks } from "@/components/seo/Blocks";
import { ButtonLink } from "@/components/ui/Button";
import { FinalCta } from "@/components/marketing/FinalCta";

type Params = { params: Promise<{ slug: string }> };

/**
 * Intentionally a blocking route.
 *
 * Under Cache Components with Partial Prefetching, awaiting `params` at the
 * top of the component raises a validation insight and the suggested fix is a
 * <Suspense> boundary. That fix is wrong here: streaming the response means
 * the 200 status is already sent before notFound() runs, turning an unknown
 * slug into a soft 404. Every real slug is prerendered by
 * generateStaticParams, so there is no shell to gain — `instant = false`
 * accepts the blocking render and keeps the correct status code.
 */
export const instant = false;

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};

  return {
    ...pageMetadata({
      title: article.title,
      description: article.description,
      path: `/blog/${article.slug}`,
      ogType: "article",
    }),
    openGraph: {
      type: "article",
      title: `${article.title} | ${SITE.name}`,
      description: article.description,
      url: `/blog/${article.slug}`,
      siteName: SITE.name,
      locale: SITE.locale,
      publishedTime: article.published,
      modifiedTime: article.updated,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${SITE.name} — ${SITE.shortDescription}`,
        },
      ],
    },
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const trail = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: article.title, path: `/blog/${article.slug}` },
  ];
  const toc = tableOfContents(article);

  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema(trail),
          blogPostingSchema({
            title: article.title,
            description: article.description,
            slug: article.slug,
            published: article.published,
            updated: article.updated,
            wordCount: wordCount(article),
          }),
        ])}
      />
      <ArticleEngagement slug={article.slug} />

      {/* ---- header ---- */}
      <header className="border-b border-line bg-surface py-12 lg:py-16">
        <Container>
          <Breadcrumbs trail={trail} className="mb-6" />
          <div className="max-w-[48rem]">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-body">
              <span className="rounded-pill bg-violet-light px-2.5 py-1 text-xs font-medium text-violet">
                {article.category}
              </span>
              <span>{article.readingMinutes} min read</span>
              <span aria-hidden="true">·</span>
              <span>
                Published{" "}
                <time dateTime={article.published}>
                  {formatDate(article.published)}
                </time>
              </span>
              {article.updated !== article.published ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Updated{" "}
                    <time dateTime={article.updated}>
                      {formatDate(article.updated)}
                    </time>
                  </span>
                </>
              ) : null}
            </p>

            <h1 className="text-section mt-4 text-ink">{article.title}</h1>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-body">
              {article.description}
            </p>
            <p className="mt-5 text-sm text-muted">
              Written and edited by the {SITE.name} team. No individual byline
              — we do not publish author profiles we cannot stand behind.
            </p>
          </div>
        </Container>
      </header>

      {/* ---- body ---- */}
      <section className="section-y">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
            <article className="min-w-0">
              <div className="rounded-panel border border-line bg-surface p-6 sm:p-7">
                <h2 className="text-base font-semibold text-ink">
                  Key takeaways
                </h2>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {article.takeaways.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-[0.55rem] size-1.5 shrink-0 rounded-pill bg-violet"
                      />
                      <span className="text-base leading-relaxed text-body">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-10">
                <ArticleBody blocks={article.body} />
              </div>

              {article.references && article.references.length > 0 ? (
                <section
                  aria-labelledby="references"
                  className="mt-14 border-t border-line pt-8"
                >
                  <h2 id="references" className="text-xl font-semibold text-ink">
                    References
                  </h2>
                  <ul className="mt-4 flex flex-col gap-3">
                    {article.references.map((reference) => (
                      <li key={reference.url} className="text-base leading-relaxed">
                        {reference.url.startsWith("/") ? (
                          <Link href={reference.url} className="zy-link">
                            {reference.label}
                          </Link>
                        ) : (
                          <a
                            href={reference.url}
                            rel="nofollow noopener noreferrer"
                            target="_blank"
                            className="zy-link"
                          >
                            {reference.label}
                          </a>
                        )}
                        <span className="text-body"> — {reference.supports}.</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <div className="mt-12 rounded-panel border border-line bg-surface p-6 sm:p-8">
                <h2 className="text-subsection text-ink">
                  Try it on your own recording
                </h2>
                <p className="mt-2 max-w-[56ch] text-base leading-relaxed text-body">
                  Zybble turns long videos into short clips with one-time
                  credit packs — no subscription and no renewal.
                </p>
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <ButtonLink href="/pricing" size="lg" withArrow>
                    See pricing
                  </ButtonLink>
                  <ButtonLink href="/examples" variant="secondary" size="lg">
                    Watch examples
                  </ButtonLink>
                </div>
              </div>
            </article>

            {/* ---- contents ---- */}
            {toc.length > 0 ? (
              <aside className="lg:sticky lg:top-28 lg:self-start">
                <nav aria-label="On this page">
                  <h2 className="text-sm font-semibold text-ink">
                    On this page
                  </h2>
                  <ul className="mt-3 flex flex-col gap-2 border-l border-line pl-4">
                    {toc.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="text-base leading-snug text-body transition-colors duration-150 hover:text-ink"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </aside>
            ) : null}
          </div>
        </Container>
      </section>

      <RelatedLinks
        title="Related reading"
        lede="Other pieces on the same part of the workflow."
        links={article.related}
      />

      <FinalCta
        headingLead="Stop reading."
        headingTrail="Start with one recording."
        body="Everything in this article is testable on a video you already have."
        secondary={{ label: "Back to the blog", href: "/blog" }}
      />
    </>
  );
}
