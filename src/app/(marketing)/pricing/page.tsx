import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { pageMetadata } from "@/lib/seo";
import {
  breadcrumbSchema,
  graph,
  softwareApplicationSchema,
} from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  CREDIT_EXPLAINER,
  CREDIT_PACKS,
  INCLUDED_IN_EVERY_PACK,
  pricePerCredit,
} from "@/content/pricing";
import { FAQ_ITEMS } from "@/content/faq";
import { CREDIT_POLICY, CREDIT_RULES } from "@/lib/dashboard/credits";
import { isSignedIn } from "@/lib/auth/session";
import { PackAction } from "@/components/marketing/PackAction";
import {
  Callout,
  CheckList,
  CrossList,
  CtaBand,
  FaqSection,
  PageHero,
  Pill,
  Section,
  Tile,
} from "@/components/pages/kit";
import { PackPlanner } from "@/components/pages/PackPlanner";
import { CreditsIllustration } from "@/components/pages/illustrations";
import { Check } from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "AI Video Repurposing Pricing",
  description:
    "Explore affordable one time credit packs for turning long videos into short clips with AI powered highlight detection, captions and video reframing.",
  keywords:
    "AI video pricing, video clipping cost, AI clip generator pricing, video editing credits, video repurposing cost",
  path: "/pricing",
});

const NEVER_CHARGED = [
  "A monthly fee",
  "An automatic renewal",
  "A seat or team-member fee",
  "An overage for a job that ran over its estimate",
  "A fee to download the clips you generated",
];

const PACK_FACTS: Record<string, string> = {
  starter: "About an hour and forty minutes of source video.",
  creator: "A little over four hours of source video.",
  studio: "Ten hours of source video.",
};

export default function PricingPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Pricing", path: "/pricing" },
          ]),
          softwareApplicationSchema(CREDIT_PACKS),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Pricing" },
        ]}
        align="center"
        eyebrow="Pricing"
        title="Three packs."
        accent="Everything included in each."
        lede="You buy credits once and spend them when you run a video. There is no subscription, no renewal and no feature tier — the only difference between the packs is how many credits you get."
        actions={[
          { label: "Work out what you need", href: "#planner" },
          { label: "How credits are spent", href: "#credits" },
        ]}
        meta={
          <>
            <span>One-time purchase</span>
            <span aria-hidden="true">·</span>
            <span>Credits do not expire</span>
            <span aria-hidden="true">·</span>
            <span>US dollars</span>
          </>
        }
      />

      <Section id="packs" title="Choose your credits." lede="Every pack unlocks the same product.">
        <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
          {CREDIT_PACKS.map((pack) => (
            // One card, three arrangements. A column on a phone; on a tablet
            // a row — the price and the button on the left, what the pack
            // covers on the right — so all three packs fit one screen instead
            // of three; and from `lg` three columns side by side.
            <article
              key={pack.id}
              className="grid gap-x-8 gap-y-6 rounded-tile bg-surface p-6 sm:p-7 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:flex lg:flex-col lg:gap-0 lg:p-9"
            >
              <div className="flex items-center justify-between gap-3 md:col-start-1">
                <h3 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
                  {pack.name}
                </h3>
                {pack.badge ? (
                  <Pill tone="violet">{pack.badge}</Pill>
                ) : (
                  <Pill>One-time</Pill>
                )}
              </div>

              <p className="flex items-baseline gap-2 md:col-start-1 lg:mt-6">
                <span className="text-[3.75rem] font-semibold leading-none tracking-[-0.05em] tabular-nums text-ink">
                  ${pack.priceUsd}
                </span>
                <span className="text-lg text-body">once</span>
              </p>

              <div className="rounded-card bg-white p-5 md:col-start-1 lg:mt-6">
                <p className="text-2xl font-semibold tabular-nums text-ink">
                  {pack.credits} credits
                </p>
                <p className="mt-1 text-sm text-muted">
                  about {pricePerCredit(pack)} each
                </p>
                <p className="mt-3 text-sm leading-relaxed text-body">
                  {PACK_FACTS[pack.id]}
                </p>
              </div>

              <p className="text-base leading-relaxed text-body md:col-start-2 md:row-start-1 lg:mt-5">
                {pack.summary}
              </p>

              <div className="border-t border-line pt-6 md:col-start-2 md:row-span-3 md:row-start-2 md:border-t-0 md:pt-0 lg:mt-7 lg:border-t lg:pt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                  Includes
                </p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {INCLUDED_IN_EVERY_PACK.map((feature) => (
                    <li key={feature} className="flex gap-3 text-base leading-snug text-body">
                      <Check className="mt-1 size-4 shrink-0 text-violet" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-start-1 lg:mt-8">
                <PackAction
                  pack={pack}
                  variant={pack.highlighted ? "primary" : "secondary"}
                  size="lg"
                  className="w-full"
                />
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-center text-base text-body">
          Prices are in US dollars. The estimated cost of a job is shown before
          you confirm it, and a failed job releases the credits it held.
        </p>
      </Section>

      <Section
        id="planner"
        eyebrow="Planner"
        title="How many credits"
        accent="do you actually need?"
        lede="One credit covers a started minute of source video, as long as the clips add up to no more than the source. Set the minutes you plan to run and how many recordings that is; the clip count only changes the answer when the clips could add up to more than a recording."
      >
        <PackPlanner />
      </Section>

      <Section
        id="credits"
        eyebrow="How credits work"
        title="What happens to your credits"
        accent="when a job runs."
        lede="The rules below are the ones the app enforces. They are written out here so nothing about the charge is a surprise."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-5">
          {/* Two columns of three from `xl`, where there is room for them:
              one wide column of six would run to a hundred characters a
              line. */}
          <div className="grid gap-4 xl:grid-cols-2 xl:items-start xl:gap-5">
            {CREDIT_RULES.map((rule, index) => (
              <Tile key={rule.id} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-white text-base font-semibold tabular-nums text-violet">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-xl text-ink">{rule.title}</h3>
                  <p className="mt-2 max-w-measure text-base leading-relaxed text-body">{rule.body}</p>
                </div>
              </Tile>
            ))}
          </div>
          {/* The aside is shorter than the six rules beside it, so it follows
              the reader down them instead of leaving a column of empty
              canvas below itself. */}
          <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
            <Tile tone="white">
              <CreditsIllustration />
            </Tile>
            <Tile>
              <h3 className="text-xl text-ink">The arithmetic</h3>
              <dl className="mt-4 flex flex-col gap-3 text-base">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Rate</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {CREDIT_POLICY.creditsPerSourceMinute} credit per started minute
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Minimum</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {CREDIT_POLICY.minimumCredits} credit
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Reservation buffer</dt>
                  <dd className="font-medium tabular-nums text-ink">
                    {CREDIT_POLICY.reservationBufferPercent}%, capped at{" "}
                    {CREDIT_POLICY.reservationBufferMaxCredits}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Clip minutes</dt>
                  <dd className="font-medium text-ink">
                    Counted only if they cost more than the source
                  </dd>
                </div>
              </dl>
            </Tile>
          </div>
        </div>
        <Callout title="How a job is costed" className="mt-4 lg:mt-5">
          <p>
            A job costs the greater of its source minutes and the total
            minutes of the clips it returns. For a standard source — 1080p or
            lower, 60 fps or lower and a normal bitrate — both are one credit
            per minute, so the number of clips only matters when the clips add
            up to more than the source. A source above 1080p, above 60 fps or
            at a high bitrate bills clip minutes at a higher rate.
          </p>
          <p>
            A 61-second video costs 2 credits. A 42-minute video costs 42, as
            long as its clips add up to no more than 42 minutes. A source
            longer than three hours is billed only for the three hours that
            are processed.
          </p>
        </Callout>
      </Section>

      <Section
        id="no-subscription"
        eyebrow="The model"
        title="What you are never charged for."
        lede="The pack is the whole price. These are not features of a higher tier; they do not exist."
      >
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">There is no charge for</h3>
            <CrossList items={NEVER_CHARGED} className="mt-4" />
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">What you get instead</h3>
            <CheckList
              items={CREDIT_EXPLAINER.points.map((point) => (
                <span key={point.title}>
                  <strong className="font-semibold text-ink">{point.title}.</strong>{" "}
                  {point.body}
                </span>
              ))}
              className="mt-4"
            />
          </Tile>
        </div>
        <Callout title="When would you buy again?" className="mt-6">
          <p>
            When the balance runs low. That is the only trigger — nothing renews
            on its own, so an account you stop using simply stops being charged.
            If you are not sure how far a pack goes, the{" "}
            <Link href="/tools/video-repurposing-calculator" className="zy-link">
              repurposing calculator
            </Link>{" "}
            turns a publishing schedule into a credit estimate.
          </p>
        </Callout>
      </Section>

      <Section
        id="refunds"
        eyebrow="Refunds"
        title="The short version"
        accent="of the refund policy."
        lede="Credits are delivered at once and are spent by processing, so Zybble does not give discretionary refunds after purchase. Your statutory rights are not affected."
      >
        <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">What is not refundable</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              A pack you have started to use, and a change of mind after the
              credits have been delivered.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">What is always put right</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              A duplicate charge, a billing error, and credits lost to a fault on
              our side. Contact support with the job or the receipt.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">Where the detail is</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              The{" "}
              <Link href="/refund-policy" className="zy-link">
                Refund Policy
              </Link>{" "}
              sets out the full position, including the consumer-law rights that
              apply where you live.
            </p>
          </Tile>
        </div>
      </Section>

      <FaqSection
        id="faq"
        title="Pricing questions."
        items={FAQ_ITEMS.map((item) => ({
          id: item.id,
          question: item.question,
          answer: item.answer,
        }))}
      />

      {/* No pack is named here, so a signed-in visitor is sent to the credits
          page — the same three packs, each with its own checkout button. The
          session is read inside the boundary so the page stays static. */}
      <Suspense fallback={<CreditsBand href="/signup" />}>
        <SignedInCreditsBand />
      </Suspense>
    </>
  );
}

async function SignedInCreditsBand() {
  return (
    <CreditsBand
      href={(await isSignedIn()) ? "/dashboard/credits#top-up" : "/signup"}
    />
  );
}

function CreditsBand({ href }: { href: string }) {
  return (
    <CtaBand
      title="Buy once."
      accent="Use it whenever you like."
      body="The Starter pack is $9 for 100 credits — enough for a hundred minutes of source video, with the complete product included."
      primary={{ label: "Buy credits", href }}
      secondary={{ label: "Estimate your credits", href: "#planner" }}
    />
  );
}
