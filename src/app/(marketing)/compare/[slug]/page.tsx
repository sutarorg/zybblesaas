import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  COMPETITORS,
  COMPARISON_TOOL_COUNT_WORD,
  ZYBBLE,
  competitorBySlug,
} from "@/content/pages/competitors";
import { COMPARE_META, compareCopy } from "@/content/pages/compare";
import { ArticleBody } from "@/components/pages/ArticleBody";
import {
  Accordion,
  Callout,
  CardGrid,
  CheckList,
  CrossList,
  CtaBand,
  DataTable,
  PageHero,
  Section,
  Tile,
} from "@/components/pages/kit";
import { ScalesIllustration } from "@/components/pages/illustrations";
import { ChevronRight } from "@/components/ui/Icons";

type Params = { slug: string };

/**
 * Close the slug parameter. A slug that `generateStaticParams` did not build
 * is answered with a 404 before the page runs; without this, Cache Components
 * streams the shell and commits a 200 first. See `SEO_TECHNICAL_CHECKLIST.md`.
 */
export const unstable_paramMatching = { slug: "not-found" } as const;

export function generateStaticParams(): Params[] {
  return COMPETITORS.map((competitor) => ({ slug: competitor.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const copy = compareCopy(slug);
  if (!copy) return {};
  const meta = COMPARE_META[copy.slug];
  return pageMetadata({
    title: meta?.title ?? copy.title,
    description: meta?.description ?? copy.description,
    keywords: meta?.keywords,
    path: `/compare/${copy.slug}`,
  });
}

export default async function CompareDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const copy = compareCopy(slug);
  const competitor = competitorBySlug(slug);
  if (!copy || !competitor) notFound();

  const others = COMPETITORS.filter((entry) => entry.slug !== competitor.slug);

  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Compare", path: "/compare" },
            { name: `${competitor.name} alternative`, path: `/compare/${competitor.slug}` },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Compare", href: "/compare" },
          { label: `${competitor.name} alternative` },
        ]}
        eyebrow={`${competitor.name} alternative`}
        title={`Zybble and ${competitor.name},`}
        accent="side by side."
        lede={copy.lede}
        actions={[
          { label: "See the plans", href: "#plans" },
          { label: "See Zybble's packs", href: "/pricing" },
        ]}
        aside={<ScalesIllustration />}
      />

      <Section id="summary" title="The short version." lede={copy.intro}>
        <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
          {copy.shortVersion.map((paragraph, index) => (
            <Tile key={paragraph} tone={index === 2 ? "violet" : "surface"}>
              <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
                {index === 0 ? competitor.name : index === 1 ? "Zybble" : "The choice"}
              </p>
              <p className="mt-3 text-base leading-relaxed text-body">{paragraph}</p>
            </Tile>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">
          Figures on this page were read from{" "}
          <a
            href={competitor.pricingUrl}
            className="zy-link"
            rel="noreferrer"
            target="_blank"
          >
            {competitor.name}’s pricing page
          </a>{" "}
          and{" "}
          <Link href="/pricing" className="zy-link">
            Zybble’s pricing page
          </Link>{" "}
          on {competitor.verifiedOn}. US list prices; they change without notice.
        </p>
      </Section>

      <Section
        id="plans"
        eyebrow="Plans"
        title={`What ${competitor.name} charges,`}
        accent="and what Zybble charges."
        lede="The same table for both, in the same units, so the rows line up."
      >
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <div>
            <h3 className="text-xl text-ink">{competitor.name}</h3>
            <p className="mt-1.5 text-base leading-relaxed text-body">
              {competitor.billingModel}
            </p>
            <DataTable
              className="mt-4"
              caption={`${competitor.name} plans`}
              columns={["Plan", "Price", "Includes"]}
              rows={competitor.plans.map((plan) => [
                plan.name,
                plan.price,
                <span key={plan.name}>
                  {plan.includes}
                  {plan.notes ? <span className="mt-1 block text-sm text-muted">{plan.notes}</span> : null}
                </span>,
              ])}
            />
            <p className="mt-4 rounded-card bg-surface p-4 text-sm leading-relaxed text-body">
              <strong className="font-semibold text-ink">What a unit buys. </strong>
              {competitor.billingUnit}
            </p>
          </div>

          <div>
            <h3 className="text-xl text-ink">Zybble</h3>
            <p className="mt-1.5 text-base leading-relaxed text-body">{ZYBBLE.billingModel}</p>
            <DataTable
              className="mt-4"
              caption="Zybble credit packs"
              columns={["Pack", "Price", "Includes"]}
              rows={ZYBBLE.plans.map((plan) => [plan.name, plan.price, plan.includes])}
            />
            <p className="mt-4 rounded-card bg-surface p-4 text-sm leading-relaxed text-body">
              <strong className="font-semibold text-ink">What a unit buys. </strong>
              {ZYBBLE.billingUnit}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">What {competitor.name} includes</h3>
            <CheckList items={competitor.included} className="mt-4" />
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">What Zybble includes — and does not</h3>
            <CheckList items={ZYBBLE.included} className="mt-4" />
            <p className="mt-5 text-sm font-semibold uppercase tracking-[0.06em] text-muted">
              Not included
            </p>
            <CrossList items={ZYBBLE.notIncluded} className="mt-3" />
          </Tile>
        </div>
      </Section>

      <Section
        eyebrow="The choice"
        title={`When ${competitor.name} is the better choice,`}
        accent="and when Zybble is."
        lede="Both lists are real. Pick the one that describes your situation."
      >
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">Choose {competitor.name} when</h3>
            <CheckList items={copy.whenAlternative} className="mt-4" />
          </Tile>
          <Tile tone="violet">
            <h3 className="text-xl text-ink">Choose Zybble when</h3>
            <CheckList items={copy.whenZybble} className="mt-4" />
          </Tile>
        </div>
        <Callout title="The differences, in one list" className="mt-6">
          <ul className="flex flex-col gap-2">
            {competitor.differs.map((difference) => (
              <li key={difference} className="flex items-start gap-3">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-pill bg-violet" />
                <span>{difference}</span>
              </li>
            ))}
          </ul>
        </Callout>
      </Section>

      <Section
        id="deep-dive"
        eyebrow="Closer look"
        title={copy.deepDiveTitle}
        lede="One aspect of the comparison that is easy to miss on a pricing page."
      >
        <ArticleBody blocks={copy.deepDive} />
      </Section>

      <Section
        eyebrow="Caveats"
        title={`Things to check on ${competitor.name}’s`}
        accent="own site."
        lede="Read from the vendor's pages on the date shown. Where something was unclear, it is said here rather than smoothed over."
      >
        <Tile>
          <ul className="flex flex-col gap-3">
            {competitor.caveats.map((caveat) => (
              <li key={caveat} className="flex items-start gap-3 text-base leading-relaxed text-body">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-pill bg-violet" />
                <span>{caveat}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-line pt-5">
            <h3 className="text-sm font-semibold uppercase tracking-[0.06em] text-muted">
              Sources
            </h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-body">
              <li>
                <a
                  href={competitor.pricingUrl}
                  className="zy-link"
                  rel="noreferrer"
                  target="_blank"
                >
                  {competitor.name} pricing page
                </a>
              </li>
              {(competitor.sources ?? []).map((source) => (
                <li key={source.url}>
                  <a href={source.url} className="zy-link" rel="noreferrer" target="_blank">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Tile>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions about this comparison.">
        <Accordion items={copy.faqs} className="max-w-[56rem]" />
      </Section>

      <Section
        eyebrow="Other comparisons"
        title="The rest of the field."
        tight
      >
        <CardGrid columns={3}>
          {others.map((other) => (
            <Link
              key={other.slug}
              href={`/compare/${other.slug}`}
              className="group flex h-full flex-col rounded-tile bg-surface p-6 transition-colors duration-150 hover:bg-surface-2"
            >
              <span className="flex items-center gap-1.5 text-lg font-semibold text-ink group-hover:text-violet">
                {other.name} alternative
                <ChevronRight className="size-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
              <span className="mt-2 text-base leading-relaxed text-body">
                {other.positioning}
              </span>
            </Link>
          ))}
          <Link
            href="/compare"
            className="group flex h-full flex-col rounded-tile bg-surface p-6 transition-colors duration-150 hover:bg-surface-2"
          >
            <span className="flex items-center gap-1.5 text-lg font-semibold text-ink group-hover:text-violet">
              All {COMPARISON_TOOL_COUNT_WORD}, side by side
              <ChevronRight className="size-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
            <span className="mt-2 text-base leading-relaxed text-body">
              The full comparison table, and how to run a fair test of your own.
            </span>
          </Link>
        </CardGrid>
      </Section>

      <CtaBand
        title="Try the one"
        accent="that sounds like you."
        body="If the left-hand list sounded like your situation, start there. If it did not, run one recording through Zybble and count the clips you would have chosen."
        primary={{ label: "See Zybble's packs", href: "/pricing" }}
        secondary={{ label: "Read the cost guide", href: "/blog/ai-video-repurposing-cost-guide" }}
      />
    </>
  );
}
