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
import { ArticleBody } from "@/components/site/ArticleBody";
import {
  Band,
  ClosingBand,
  FaqList,
  Head,
  Marks,
  Note,
  PageTitle,
  Sheet,
  SpecTable,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { SideBySideFigure } from "@/components/site/figures-compare";
import { ButtonLink } from "@/components/ui/Button";
import { ChevronRight } from "@/components/ui/Icons";
import { Eyebrow } from "@/components/ui/Section";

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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail
          items={[
            { label: "Home", href: "/" },
            { label: "Compare", href: "/compare" },
            { label: `${competitor.name} alternative` },
          ]}
        />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <Eyebrow>{competitor.name} alternative</Eyebrow>
            <PageTitle
              lead={`Zybble and ${competitor.name},`}
              trail="side by side."
              className="mt-5"
            />
            <Standfirst className="mt-6">{copy.lede}</Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="#plans" size="lg" withArrow>
                See the plans
              </ButtonLink>
              <ButtonLink href="/pricing" variant="secondary" size="lg">
                See Zybble&rsquo;s packs
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <SideBySideFigure />
          </div>
        </div>
      </Band>

      {/* ---- Summary ---- */}
      <Band id="summary" tone="surface">
        <Head kicker="Summary" title="The short version." lede={copy.intro} />
        <ul className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-3 lg:gap-5">
          {copy.shortVersion.map((paragraph, index) => (
            <Sheet
              as="li"
              key={paragraph}
              tone={index === 2 ? "tint" : "white"}
              className="flex flex-col"
            >
              <p className="text-sm font-semibold text-violet">
                {index === 0 ? competitor.name : index === 1 ? "Zybble" : "The choice"}
              </p>
              <p className="mt-3 text-base leading-relaxed text-body">{paragraph}</p>
            </Sheet>
          ))}
        </ul>
        <p className="mt-8 max-w-[52rem] text-sm leading-relaxed text-muted">
          Figures on this page were read from{" "}
          <a
            href={competitor.pricingUrl}
            className="zy-link"
            rel="noreferrer"
            target="_blank"
          >
            {competitor.name}&rsquo;s pricing page
          </a>{" "}
          and{" "}
          <Link href="/pricing" className="zy-link">
            Zybble&rsquo;s pricing page
          </Link>{" "}
          {`on ${competitor.verifiedOn}. US list prices; they change without notice.`}
        </p>
      </Band>

      {/* ---- Plans ---- */}
      <Band id="plans" tone="canvas">
        <Head
          kicker="Plans"
          title={
            <>
              What {competitor.name} charges,
              <br />
              <span className="font-normal text-body">and what Zybble charges.</span>
            </>
          }
          lede="The same table for both, in the same units, so the rows line up."
        />
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-2 lg:gap-12">
          <section aria-labelledby="plans-competitor">
            <h3 id="plans-competitor" className="text-2xl font-semibold text-ink">
              {competitor.name}
            </h3>
            <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
              {competitor.billingModel}
            </p>
            <SpecTable
              className="mt-6"
              caption={`${competitor.name} plans`}
              columns={["Plan", "Price", "Includes"]}
              rows={competitor.plans.map((plan) => [
                plan.name,
                // A price is a fact to scan, so it keeps a column of its own
                // even when the notes beside it are long.
                <span key={plan.name} className="block sm:min-w-[9.5rem]">
                  {plan.price}
                </span>,
                <span key={plan.name}>
                  {plan.includes}
                  {plan.notes ? (
                    <span className="mt-1 block text-sm leading-relaxed text-muted">
                      {plan.notes}
                    </span>
                  ) : null}
                </span>,
              ])}
            />
            <Sheet tone="surface" pad={false} className="mt-6 p-5">
              <p className="text-sm font-semibold text-ink">What a unit buys</p>
              <p className="mt-2 text-base leading-relaxed text-body">
                {competitor.billingUnit}
              </p>
            </Sheet>
          </section>

          <section aria-labelledby="plans-zybble">
            <h3 id="plans-zybble" className="text-2xl font-semibold text-ink">
              Zybble
            </h3>
            <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
              {ZYBBLE.billingModel}
            </p>
            <SpecTable
              className="mt-6"
              caption="Zybble credit packs"
              columns={["Pack", "Price", "Includes"]}
              rows={ZYBBLE.plans.map((plan) => [
                plan.name,
                <span key={plan.name} className="block sm:min-w-[9.5rem]">
                  {plan.price}
                </span>,
                plan.includes,
              ])}
            />
            <Sheet tone="surface" pad={false} className="mt-6 p-5">
              <p className="text-sm font-semibold text-ink">What a unit buys</p>
              <p className="mt-2 text-base leading-relaxed text-body">
                {ZYBBLE.billingUnit}
              </p>
            </Sheet>
          </section>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Sheet tone="surface">
            <h3 className="text-xl font-semibold text-ink">
              What {competitor.name} includes
            </h3>
            <Marks items={competitor.included} className="mt-5" />
          </Sheet>
          <Sheet tone="tint">
            <h3 className="text-xl font-semibold text-ink">
              What Zybble includes — and does not
            </h3>
            <Marks items={ZYBBLE.included} className="mt-5" />
            <p className="mt-6 text-sm font-semibold text-muted">Not included</p>
            <Marks items={ZYBBLE.notIncluded} tone="cross" className="mt-3" />
          </Sheet>
        </div>
      </Band>

      {/* ---- The choice ---- */}
      <Band id="choice" tone="surface">
        <Head
          kicker="The choice"
          title={
            <>
              When {competitor.name} is the better choice,
              <br />
              <span className="font-normal text-body">and when Zybble is.</span>
            </>
          }
          lede="Both lists are real. Pick the one that describes your situation."
        />
        <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-2 lg:gap-5">
          <Sheet tone="white">
            <h3 className="text-xl font-semibold text-ink">
              Choose {competitor.name} when
            </h3>
            <Marks items={copy.whenAlternative} className="mt-5" />
          </Sheet>
          <Sheet tone="tint">
            <h3 className="text-xl font-semibold text-ink">Choose Zybble when</h3>
            <Marks items={copy.whenZybble} className="mt-5" />
          </Sheet>
        </div>
        <Note label="The differences, in one list" className="mt-10 max-w-[52rem]">
          <Marks items={competitor.differs} tone="dot" className="mt-1" />
        </Note>
      </Band>

      {/* ---- Deep dive ---- */}
      <Band id="deep-dive" tone="canvas">
        <Head
          kicker="Closer look"
          title={copy.deepDiveTitle}
          lede="One aspect of the comparison that is easy to miss on a pricing page."
        />
        <div className="mt-10 lg:mt-14">
          <ArticleBody blocks={copy.deepDive} />
        </div>
      </Band>

      {/* ---- Caveats ---- */}
      <Band tone="surface">
        <Head
          kicker="Caveats"
          title={
            <>
              Things to check on {competitor.name}&rsquo;s
              <br />
              <span className="font-normal text-body">own site.</span>
            </>
          }
          lede="Read from the vendor's pages on the date shown. Where something was unclear, it is said here rather than smoothed over."
        />
        <Sheet tone="white" className="mt-10 max-w-[64rem] lg:mt-14">
          <Marks items={competitor.caveats} tone="dot" />
          <div className="mt-8 border-t border-line pt-6">
            <h3 className="text-sm font-semibold text-muted">Sources</h3>
            <ul className="mt-3 flex flex-col gap-2 text-base leading-relaxed text-body">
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
        </Sheet>
      </Band>

      <Band tone="canvas" pad="tight">
        <FaqList
          id="faq"
          title="Questions about this comparison."
          items={copy.faqs.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      {/* ---- Other comparisons ---- */}
      <Band tone="canvas" pad="tight">
        <Head kicker="Other comparisons" title="The rest of the field." />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((other) => (
            <li key={other.slug}>
              <Link
                href={`/compare/${other.slug}`}
                className="group flex h-full flex-col rounded-tile bg-surface p-6 transition-colors duration-150 hover:bg-surface-2"
              >
                <span className="flex items-center gap-1.5 text-lg font-semibold text-ink transition-colors duration-150 group-hover:text-violet">
                  {other.name} alternative
                  <ChevronRight className="size-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
                <span className="mt-2 text-base leading-relaxed text-body">
                  {other.positioning}
                </span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/compare"
              className="group flex h-full flex-col rounded-tile bg-violet-tint p-6 transition-colors duration-150 hover:bg-violet-light"
            >
              <span className="flex items-center gap-1.5 text-lg font-semibold text-ink transition-colors duration-150 group-hover:text-violet">
                All {COMPARISON_TOOL_COUNT_WORD}, side by side
                <ChevronRight className="size-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
              <span className="mt-2 text-base leading-relaxed text-body">
                The full comparison table, and how to run a fair test of your own.
              </span>
            </Link>
          </li>
        </ul>
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            Try the one
            <br />
            <span className="font-normal text-white/70">that sounds like you.</span>
          </>
        }
        body="If the left-hand list sounded like your situation, start there. If it did not, run one recording through Zybble and count the clips you would have chosen."
        primary={{ label: "See Zybble's packs", href: "/pricing" }}
        secondary={{ label: "Read the cost guide", href: "/blog/ai-video-repurposing-cost-guide" }}
      />
    </>
  );
}
