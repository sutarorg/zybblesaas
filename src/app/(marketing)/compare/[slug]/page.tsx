import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import {
  COMPETITORS,
  COMPETITOR_VERIFIED_ON,
  getCompetitor,
} from "@/content/competitors";
import { CREDIT_PACKS } from "@/content/pricing";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { LandingView } from "@/components/seo/LandingView";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import {
  Callout,
  Checklist,
  Heading,
  RelatedLinks,
  Section,
} from "@/components/seo/Blocks";
import {
  ComparisonTable,
  CompetitorPricingTable,
  VerificationNote,
} from "@/components/seo/ComparisonTable";
import { FinalCta } from "@/components/marketing/FinalCta";

/**
 * One route per competitor. The structure is shared because comparison pages
 * genuinely share a job, but every word of analysis is written per competitor
 * in content/competitors.ts — there is no generated sentence pattern here.
 */

type Params = { params: Promise<{ slug: string }> };

const SUFFIX = "-alternative";

function slugToCompetitor(slug: string) {
  if (!slug.endsWith(SUFFIX)) return undefined;
  return getCompetitor(slug.slice(0, -SUFFIX.length));
}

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
  return COMPETITORS.map((competitor) => ({
    slug: `${competitor.slug}${SUFFIX}`,
  }));
}

// `dynamicParams` cannot be used alongside cacheComponents. Unknown slugs are
// handled by notFound() below, which returns a real 404.

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const competitor = slugToCompetitor(slug);
  if (!competitor) return {};

  return pageMetadata({
    title: `${competitor.name} alternative`,
    description: `Zybble compared with ${competitor.name} on published pricing, billing model and capabilities — including where ${competitor.name} is the better choice. Verified ${COMPETITOR_VERIFIED_ON}.`,
    path: `/compare/${slug}`,
  });
}

export default async function CompetitorAlternativePage({ params }: Params) {
  const { slug } = await params;
  const competitor = slugToCompetitor(slug);
  if (!competitor) notFound();

  const trail = [
    { name: "Home", path: "/" },
    { name: "Compare", path: "/compare" },
    { name: `${competitor.name} alternative`, path: `/compare/${slug}` },
  ];

  const others = COMPETITORS.filter((entry) => entry.slug !== competitor.slug);

  return (
    <>
      <JsonLd json={graph([breadcrumbSchema(trail)])} />
      <LandingView
        path={`/compare/${slug}`}
        pageType="comparison"
        topic={`${competitor.name} alternative`}
      />

      <PageHero
        eyebrow="Comparison"
        title={`${competitor.name} alternative: an honest comparison`}
        lede={`${competitor.summary} Here is how Zybble differs, where ${competitor.name} is the stronger product, and who each one actually suits.`}
        actions={
          <>
            <ButtonLink href="/pricing" size="lg" withArrow>
              See Zybble pricing
            </ButtonLink>
            <ButtonLink href="#table" variant="secondary" size="lg">
              Jump to the table
            </ButtonLink>
          </>
        }
      />

      <Container className="pt-6">
        <Breadcrumbs trail={trail} />
      </Container>

      {/* ---- why people search this ---- */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <Heading
              eyebrow="The search"
              lead="Why people look for"
              trail={`an alternative to ${competitor.name}.`}
              align="left"
            />
            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-body">
              These are structural consequences of {competitor.name}&apos;s
              published pricing and product decisions — not complaints, and not
              things we have invented. Each one is verifiable on their own
              pages.
            </p>
          </div>
          <div className="rounded-panel border border-line bg-surface p-6 sm:p-8">
            <Checklist columns={1} items={competitor.narrative.whySearching} />
          </div>
        </div>
      </Section>

      {/* ---- their pricing, as published ---- */}
      <Section tone="surface" id="pricing">
        <Heading
          eyebrow="Their pricing"
          lead={`What ${competitor.name}`}
          trail="costs today."
          align="left"
          lede={competitor.meteringUnit}
        />
        <CompetitorPricingTable
          className="mt-8 bg-white"
          competitor={competitor}
        />
        <p className="mt-5 max-w-[78ch] text-base leading-relaxed text-body">
          <strong className="font-medium text-ink">Free offer:</strong>{" "}
          {competitor.freeOffer}
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="text-lg font-semibold text-ink">
              What Zybble costs
            </h3>
            <ul className="mt-3 flex flex-col gap-2">
              {CREDIT_PACKS.map((pack) => (
                <li
                  key={pack.id}
                  className="flex items-baseline justify-between gap-4 border-b border-line pb-2 text-base last:border-0 last:pb-0"
                >
                  <span className="text-body">{pack.name}</span>
                  <span className="font-medium text-ink">
                    ${pack.priceUsd} once · {pack.credits} credits
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-base leading-relaxed text-body">
              One-time. Nothing renews, nothing expires at the end of a month,
              and every pack unlocks the same product.
            </p>
          </div>

          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="text-lg font-semibold text-ink">
              The comparison that is not like for like
            </h3>
            <p className="mt-3 text-base leading-relaxed text-body">
              {competitor.name} sells access by the month; Zybble sells
              processing by the job. A monthly price and a one-time price
              cannot be compared directly, and any table that tries is
              misleading. The right question is how many months of the year you
              would actually use it.
            </p>
          </div>
        </div>
      </Section>

      {/* ---- head to head ---- */}
      <Section id="table">
        <Heading
          eyebrow="Head to head"
          lead="Zybble and"
          trail={`${competitor.name}, row by row.`}
          lede="Zybble's column is labelled with what is live today. Rows marked Planned are not yet available."
        />
        <ComparisonTable className="mt-10" competitors={[competitor]} />
      </Section>

      {/* ---- strengths and limitations ---- */}
      <Section tone="surface">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-panel border border-line bg-white p-6 sm:p-8">
            <h2 className="text-subsection text-ink">
              What {competitor.name} does well
            </h2>
            <ul className="mt-5 flex flex-col gap-3">
              {competitor.strengths.map((item) => (
                <li
                  key={item}
                  className="text-base leading-relaxed text-body"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-panel border border-line bg-white p-6 sm:p-8">
            <h2 className="text-subsection text-ink">
              Where it is limited
            </h2>
            <ul className="mt-5 flex flex-col gap-3">
              {competitor.limitations.map((item) => (
                <li
                  key={item}
                  className="text-base leading-relaxed text-body"
                >
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              Every item above is a published fact or a direct consequence of
              the published pricing model. None is a judgment about quality.
            </p>
          </div>
        </div>
      </Section>

      {/* ---- the verdict, written per competitor ---- */}
      <Section>
        <div className="mx-auto max-w-[70ch]">
          <Heading
            eyebrow="Verdict"
            lead="Which one"
            trail="you should actually pick."
            align="left"
          />
          <div className="zy-prose mt-6">
            {competitor.narrative.verdict.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-card border border-violet bg-violet-tint/60 p-5">
              <h3 className="text-base font-semibold text-ink">
                Choose Zybble when
              </h3>
              <Checklist
                className="mt-3"
                columns={1}
                items={competitor.zybbleFitsWhen}
              />
            </div>
            <div className="rounded-card border border-line bg-surface p-5">
              <h3 className="text-base font-semibold text-ink">
                Stay with {competitor.name} when
              </h3>
              <Checklist
                className="mt-3"
                columns={1}
                items={competitor.stayWhen}
              />
            </div>
          </div>

          <div className="mt-8">
            <Callout title={`If you do switch from ${competitor.name}`}>
              <ul className="flex flex-col gap-2">
                {competitor.narrative.switching.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Callout>
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <VerificationNote competitors={[competitor]} />
        <p className="mt-6 text-base leading-relaxed text-body">
          Also worth looking at:{" "}
          {others.map((other, index) => (
            <span key={other.slug}>
              <Link
                href={`/compare/${other.slug}${SUFFIX}`}
                className="zy-link"
              >
                {other.name}
              </Link>
              {index < others.length - 1 ? " and " : ""}
            </span>
          ))}
          , or the{" "}
          <Link href="/compare" className="zy-link">
            four-way comparison
          </Link>
          .
        </p>
      </Section>

      <RelatedLinks
        title="Before you decide"
        lede="The economics, the category overview and real sample output."
        links={[
          {
            label: "Best AI video repurposing tools",
            href: "/blog/best-ai-video-repurposing-tools",
            description: "A wider look at the category, Zybble included.",
          },
          {
            label: "AI video repurposing cost guide",
            href: "/blog/ai-video-repurposing-cost-guide",
            description: "How the billing models compare over a year.",
          },
          {
            label: "Examples",
            href: "/examples",
            description: "Zybble output you can play in full.",
          },
          {
            label: "Repurposing calculator",
            href: "/tools/video-repurposing-calculator",
            description: "Model your own volume before committing.",
          },
          {
            label: "AI video repurposing",
            href: "/ai-video-repurposing",
            description: "What Zybble does, end to end.",
          },
          {
            label: "Pricing",
            href: "/pricing",
            description: "Three one-time packs, no renewal.",
          },
        ]}
      />

      <FinalCta
        headingLead="Test both"
        headingTrail="on the same recording."
        body={`${competitor.name} has a way to try it, and Zybble's smallest pack is $9. Running one episode through each settles this faster than any table.`}
        secondary={{ label: "Back to all comparisons", href: "/compare" }}
      />
    </>
  );
}
