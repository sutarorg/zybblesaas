import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ARTICLES, ARTICLE_CATEGORIES } from "@/content/articles";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Section";
import { Section } from "@/components/seo/Blocks";
import { ChevronRight } from "@/components/ui/Icons";
import { FinalCta } from "@/components/marketing/FinalCta";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description:
    "Practical writing on repurposing long-form video: how clipping works, how to choose moments, what the category costs and where automation stops being useful.",
  path: "/blog",
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
];

export default function BlogIndexPage() {
  const [featured, ...rest] = ARTICLES;

  return (
    <>
      <JsonLd json={graph([breadcrumbSchema(TRAIL)])} />

      <PageHero
        eyebrow="Blog"
        title="Notes on repurposing long-form video."
        lede="Written for people who already record long-form and want more out of it. Honest about what automation does well, and about where it stops being the right tool."
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      {/* ---- featured ---- */}
      <Section>
        <Link
          href={`/blog/${featured.slug}`}
          className="group grid overflow-hidden rounded-panel border border-line bg-surface transition-colors duration-150 hover:border-line-strong lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
        >
          <div className="flex flex-col justify-center px-6 py-9 sm:px-9 lg:px-11">
            <div className="flex items-center gap-2.5">
              <span className="rounded-pill bg-violet px-2.5 py-1 text-xs font-medium text-white">
                Start here
              </span>
              <span className="text-sm text-muted">
                {featured.category} · {featured.readingMinutes} min read
              </span>
            </div>
            <h2 className="text-subsection mt-3 text-ink">{featured.title}</h2>
            <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-body">
              {featured.description}
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-base font-medium text-violet">
              Read the guide
              <ChevronRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </div>

          <div className="flex flex-col justify-center gap-3 border-t border-line bg-white px-6 py-8 sm:px-9 lg:border-l lg:border-t-0">
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-muted">
              What you&apos;ll take away
            </p>
            <ul className="flex flex-col gap-2.5">
              {featured.takeaways.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[0.5rem] size-1.5 shrink-0 rounded-pill bg-violet"
                  />
                  <span className="text-base leading-relaxed text-body">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Link>
      </Section>

      {/* ---- everything else, grouped by category ---- */}
      <Section tone="surface" className="pt-0">
        <div className="flex flex-col gap-12">
          {ARTICLE_CATEGORIES.map((category) => {
            const items = rest.filter(
              (article) => article.category === category,
            );
            if (items.length === 0) return null;

            return (
              <section key={category} aria-labelledby={`cat-${category}`}>
                <h2
                  id={`cat-${category}`}
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-muted"
                >
                  {category}
                </h2>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((article) => (
                    <li key={article.slug}>
                      <Link
                        href={`/blog/${article.slug}`}
                        className="group flex h-full flex-col rounded-card border border-line bg-white p-6 transition-colors duration-150 hover:border-line-strong"
                      >
                        <p className="text-sm text-muted">
                          {article.readingMinutes} min read
                        </p>
                        <h3 className="mt-2 text-lg font-semibold text-ink">
                          {article.title}
                        </h3>
                        <p className="mt-2 flex-1 text-base leading-relaxed text-body">
                          {article.description}
                        </p>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-base font-medium text-violet">
                          Read
                          <ChevronRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </Section>

      <FinalCta
        headingLead="Reading about it"
        headingTrail="only gets you so far."
        body="Every method here is one you can test on a recording you already have."
        secondary={{ label: "See the examples", href: "/examples" }}
      />
    </>
  );
}
