import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import {
  COMPETITORS,
  COMPETITOR_REVIEW_CADENCE_MONTHS,
  COMPETITOR_VERIFIED_ON,
} from "@/content/competitors";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { LandingView } from "@/components/seo/LandingView";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/layout/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { Callout, Heading, Section } from "@/components/seo/Blocks";
import {
  ComparisonTable,
  VerificationNote,
} from "@/components/seo/ComparisonTable";
import { ChevronRight } from "@/components/ui/Icons";
import { FinalCta } from "@/components/marketing/FinalCta";

export const metadata: Metadata = pageMetadata({
  title: "Compare AI video clipping tools",
  description:
    "Zybble, OpusClip, Klap and Vizard compared on published pricing, billing model and capabilities. Verified December 2026, with sources and an honest account of where Zybble loses.",
  path: "/compare",
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Compare", path: "/compare" },
];

export default function ComparePage() {
  return (
    <>
      <JsonLd json={graph([breadcrumbSchema(TRAIL)])} />
      <LandingView
        path="/compare"
        pageType="comparison"
        topic="AI video clipping tool comparison (category)"
      />

      <PageHero
        eyebrow="Comparison"
        title="AI clipping tools, compared on what they publish."
        lede="Four products that turn long video into short clips, set against each other on pricing, billing model and advertised capability. Including the rows where Zybble is the weaker choice."
        actions={
          <>
            <ButtonLink href="#matrix" size="lg" withArrow>
              See the full table
            </ButtonLink>
            <ButtonLink href="/pricing" variant="secondary" size="lg">
              Zybble pricing
            </ButtonLink>
          </>
        }
      />

      <Container className="pt-6">
        <Breadcrumbs trail={TRAIL} />
      </Container>

      {/* ---- the framing ---- */}
      <Section>
        <div className="mx-auto max-w-[70ch]">
          <div className="zy-prose">
            <h2 className="!mt-0">The honest version of this page</h2>
            <p>
              Comparison pages written by vendors are usually worthless,
              because the vendor wins every row. This one tries to be useful
              instead. The three products below are all more mature than
              Zybble, two of them have free tiers that Zybble does not, and
              all three do things Zybble has no plans to do.
            </p>
            <p>
              Zybble differs on one axis that matters to a specific kind of
              buyer: it is sold as one-time credit packs with no subscription,
              no renewal and no feature tiers. If you record irregularly, or
              you already own a scheduling tool and resent paying for another,
              that difference is the whole argument. If you publish constantly
              and want clipping and distribution in one place, one of the
              others is a better product for you and this page should say so.
            </p>
          </div>

          <div className="mt-8">
            <Callout tone="warning" title="Zybble is early">
              Several Zybble capabilities in the table below are marked{" "}
              <strong className="font-medium">Planned</strong>. The processing
              backend is still being built, and the table labels the difference
              rather than implying parity. Read those labels before choosing on
              features.
            </Callout>
          </div>
        </div>
      </Section>

      {/* ---- the four products in brief ---- */}
      <Section tone="surface">
        <Heading
          eyebrow="The shortlist"
          lead="Four products,"
          trail="in one sentence each."
        />

        <ul className="mt-10 grid gap-4 lg:grid-cols-2">
          <li className="rounded-card border border-violet bg-white p-6">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-ink">Zybble</h3>
              <span className="rounded-pill bg-violet px-2 py-0.5 text-xs font-medium text-white">
                This site
              </span>
            </div>
            <p className="mt-2 text-base leading-relaxed text-body">
              One-time credit packs from $9, every feature in every pack, no
              subscription. Produces clip files and nothing else — no
              scheduling, no API, no editor. New, and still shipping its
              processing capabilities.
            </p>
            <Link href="/pricing" className="zy-link mt-3 inline-block text-base">
              See Zybble pricing
            </Link>
          </li>

          {COMPETITORS.map((competitor) => (
            <li
              key={competitor.slug}
              className="rounded-card border border-line bg-white p-6"
            >
              <h3 className="text-lg font-semibold text-ink">
                {competitor.name}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-body">
                {competitor.summary}
              </p>
              <Link
                href={`/compare/${competitor.slug}-alternative`}
                className="zy-link mt-3 inline-flex items-center gap-1 text-base"
              >
                Zybble vs {competitor.name}
                <ChevronRight className="size-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* ---- the matrix ---- */}
      <Section id="matrix">
        <Heading
          eyebrow="Side by side"
          lead="The full table."
          trail="Published facts only."
          lede="Scroll horizontally on a narrow screen. Zybble's column is labelled with what is live today versus what is planned."
        />
        <ComparisonTable className="mt-10" competitors={COMPETITORS} />
        <div className="mt-8">
          <VerificationNote competitors={COMPETITORS} />
        </div>
      </Section>

      {/* ---- how to choose ---- */}
      <Section tone="surface">
        <Heading
          eyebrow="Choosing"
          lead="Which one"
          trail="is right for you."
          lede="Three questions settle it faster than a feature list."
        />

        <ol className="mx-auto mt-10 flex max-w-[56rem] flex-col gap-4">
          {[
            {
              q: "Do you publish on a steady schedule, every month?",
              a: "If yes, a subscription is probably cheaper per clip than buying credit packs, and OpusClip's or Vizard's annual pricing is hard to beat. If your recording comes in bursts, Zybble's model stops charging you for the quiet months.",
            },
            {
              q: "Do you need scheduling, an API or team workspaces?",
              a: "Zybble has none of these and none are planned for the near term. Klap has a documented API and scheduling; Vizard has scheduling and shared workspaces; OpusClip has scheduling, seats and NLE export. Any of those is the right answer here.",
            },
            {
              q: "Do you want to edit every clip, or accept what the model produced?",
              a: "If you intend to hand-tune each clip, Vizard's transcript editor is the strongest in this group. Zybble offers preview and basic customisation only — by design, because the whole point is not opening an editor.",
            },
          ].map((item, index) => (
            <li
              key={item.q}
              className="flex gap-4 rounded-card border border-line bg-white p-5 sm:p-6"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-violet-light text-sm font-semibold tabular-nums text-violet">
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-ink">{item.q}</h3>
                <p className="mt-1.5 max-w-[64ch] text-base leading-relaxed text-body">
                  {item.a}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p className="mx-auto mt-8 max-w-[70ch] text-center text-base leading-relaxed text-body">
          This page is reviewed every {COMPETITOR_REVIEW_CADENCE_MONTHS} months
          against each vendor&apos;s live pricing page. Last verified{" "}
          {COMPETITOR_VERIFIED_ON}. If something here is out of date,{" "}
          <Link href="/contact" className="zy-link">
            tell us
          </Link>{" "}
          and we will correct it.
        </p>
      </Section>

      <FinalCta
        headingLead="Still deciding?"
        headingTrail="Test on real footage."
        body="Every tool here looks the same in a feature table. The only question that matters is whether the moments it picks are the ones you would have picked."
        secondary={{ label: "Watch Zybble examples", href: "/examples" }}
      />
    </>
  );
}
