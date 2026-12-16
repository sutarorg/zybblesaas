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
  Band,
  FaqList,
  Head,
  Ledger,
  Marks,
  Note,
  PageTitle,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import { PackPlanner } from "@/components/site/PackPlanner";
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

const REFUNDS = [
  {
    title: "What is not refundable",
    body: "A pack you have started to use, and a change of mind after the credits have been delivered.",
  },
  {
    title: "What is always put right",
    body: "A duplicate charge, a billing error, and credits lost to a fault on our side. Contact support with the job or the receipt.",
  },
  {
    title: "Where the detail is",
    body: "The Refund Policy sets out the full position, including the consumer-law rights that apply where you live.",
  },
];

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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Pricing" }]} />
        <div className="mt-8 max-w-[58rem]">
          <PageTitle lead="Three packs." trail="Everything included in each." />
          <Standfirst className="mt-6">
            You buy credits once and spend them when you run a video. There is
            no subscription, no renewal and no feature tier — the only
            difference between the packs is how many credits you get.
          </Standfirst>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-base text-muted">
            <li>One-time purchase</li>
            <li aria-hidden="true">·</li>
            <li>Credits do not expire</li>
            <li aria-hidden="true">·</li>
            <li>US dollars</li>
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#planner"
              className="inline-flex h-[3.25rem] items-center justify-center rounded-control bg-violet px-6 text-[1.25rem] font-semibold text-white transition-colors duration-200 hover:bg-violet-hover"
            >
              Work out what you need
            </a>
            <a
              href="#credits"
              className="inline-flex h-[3.25rem] items-center justify-center rounded-control border border-line bg-white px-6 text-[1.25rem] font-semibold text-ink transition-colors duration-200 hover:border-line-strong hover:bg-surface"
            >
              How credits are spent
            </a>
          </div>
        </div>
      </Band>

      {/* ---- The packs, as one family ---- */}
      <Band id="packs" tone="canvas" pad="tight" className="pt-2 sm:pt-4">
        <Head
          kicker="The packs"
          title="Choose your credits."
          lede="Every pack unlocks the same product. Read them across: the only columns that change are the price and the number of credits."
        />

        <div className="mt-10 overflow-hidden rounded-tile bg-surface lg:mt-14">
          <div className="grid divide-y divide-line lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {CREDIT_PACKS.map((pack) => (
              <article
                key={pack.id}
                className="flex flex-col p-6 sm:p-8 lg:p-9"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
                    {pack.name}
                  </h3>
                  {pack.badge ? (
                    <span className="rounded-pill bg-violet px-3 py-1 text-xs font-semibold text-white">
                      {pack.badge}
                    </span>
                  ) : (
                    <span className="rounded-pill bg-white px-3 py-1 text-xs font-semibold text-muted">
                      One-time
                    </span>
                  )}
                </div>

                <p className="mt-6 flex items-baseline gap-2">
                  <span className="text-[3.75rem] leading-none font-semibold tracking-[-0.05em] tabular-nums text-ink">
                    ${pack.priceUsd}
                  </span>
                  <span className="text-lg text-body">once</span>
                </p>

                <dl className="mt-6 border-t border-line pt-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-base text-muted">Credits</dt>
                    <dd className="text-xl font-semibold tabular-nums text-ink">
                      {pack.credits}
                    </dd>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-4">
                    <dt className="text-base text-muted">Each</dt>
                    <dd className="text-base tabular-nums text-ink">
                      about {pricePerCredit(pack)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-5 text-base leading-relaxed text-body">
                  {PACK_FACTS[pack.id]}
                </p>
                <p className="mt-3 flex-1 text-base leading-relaxed text-muted">
                  {pack.summary}
                </p>

                <PackAction
                  pack={pack}
                  variant={pack.highlighted ? "primary" : "secondary"}
                  size="lg"
                  className="mt-8 w-full"
                />
              </article>
            ))}
          </div>

          <div className="border-t border-line p-6 sm:p-8 lg:p-9">
            <h3 className="text-lg font-semibold text-ink">
              Included in every pack
            </h3>
            <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
              {INCLUDED_IN_EVERY_PACK.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-base text-body">
                  <Check className="size-4 shrink-0 text-violet" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-6 max-w-[52rem] text-base leading-relaxed text-body">
          Prices are in US dollars. The estimated cost of a job is shown before
          you confirm it, and a failed job releases the credits it held.
        </p>
      </Band>

      {/* ---- The planner ---- */}
      <Band id="planner" tone="surface">
        <Head
          kicker="Planner"
          title="How many credits do you actually need?"
          lede="One credit covers a started minute of source video, as long as the clips add up to no more than the source. Set the minutes you plan to run and how many recordings that is; the clip count only changes the answer when the clips could add up to more than a recording."
        />
        <div className="mt-10 lg:mt-14">
          <PackPlanner />
        </div>
      </Band>

      {/* ---- How credits work ---- */}
      <Band id="credits" tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-start lg:gap-16">
          <div>
            <Head
              kicker="How credits work"
              title="What happens to your credits when a job runs."
              lede="The rules below are the ones the app enforces. They are written out here so nothing about the charge is a surprise."
            />
            <Steps
              className="mt-10"
              items={CREDIT_RULES.map((rule) => (
                <>
                  <h3 className="text-xl font-semibold text-ink">{rule.title}</h3>
                  <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                    {rule.body}
                  </p>
                </>
              ))}
            />
          </div>

          <div className="flex flex-col gap-8 lg:sticky lg:top-28 lg:pt-16">
            <div>
              <h3 className="text-xl font-semibold text-ink">The arithmetic</h3>
              <Ledger
                className="mt-4"
                rows={[
                  {
                    label: "Rate",
                    value: (
                      <span className="tabular-nums">
                        {CREDIT_POLICY.creditsPerSourceMinute} credit per started minute
                      </span>
                    ),
                  },
                  {
                    label: "Minimum",
                    value: (
                      <span className="tabular-nums">
                        {CREDIT_POLICY.minimumCredits} credit
                      </span>
                    ),
                  },
                  {
                    label: "Reservation buffer",
                    value: (
                      <span className="tabular-nums">
                        {CREDIT_POLICY.reservationBufferPercent}%, capped at{" "}
                        {CREDIT_POLICY.reservationBufferMaxCredits}
                      </span>
                    ),
                  },
                  {
                    label: "Clip minutes",
                    value: "Counted only if they cost more than the source",
                  },
                ]}
              />
            </div>

            <Note label="How a job is costed">
              <p>
                A job costs the greater of its source minutes and the total
                minutes of the clips it returns. For a standard source — 1080p
                or lower, 60 fps or lower and a normal bitrate — both are one
                credit per minute, so the number of clips only matters when the
                clips add up to more than the source. A source above 1080p,
                above 60 fps or at a high bitrate bills clip minutes at a
                higher rate.
              </p>
              <p>
                A 61-second video costs 2 credits. A 42-minute video costs 42,
                as long as its clips add up to no more than 42 minutes. A
                source longer than three hours is billed only for the three
                hours that are processed.
              </p>
            </Note>
          </div>
        </div>
      </Band>

      {/* ---- The model ---- */}
      <Band id="no-subscription" tone="surface">
        <Head
          kicker="The model"
          title="What you are never charged for."
          lede="The pack is the whole price. These are not features of a higher tier; they do not exist."
        />
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-2 lg:gap-16">
          <section aria-labelledby="pricing-never">
            <h3 id="pricing-never" className="text-xl font-semibold text-ink">
              There is no charge for
            </h3>
            <Marks items={NEVER_CHARGED} tone="cross" className="mt-4" />
          </section>
          <section aria-labelledby="pricing-instead">
            <h3 id="pricing-instead" className="text-xl font-semibold text-ink">
              What you get instead
            </h3>
            <Marks
              className="mt-4"
              items={CREDIT_EXPLAINER.points.map((point) => (
                <>
                  <strong className="font-semibold text-ink">{point.title}.</strong>{" "}
                  {point.body}
                </>
              ))}
            />
          </section>
        </div>
        <Note label="When would you buy again?" className="mt-10 max-w-[52rem]">
          <p>
            When the balance runs low. That is the only trigger — nothing
            renews on its own, so an account you stop using simply stops being
            charged. If you are not sure how far a pack goes, the{" "}
            <Link href="/tools/video-repurposing-calculator" className="zy-link">
              repurposing calculator
            </Link>{" "}
            turns a publishing schedule into a credit estimate.
          </p>
        </Note>
      </Band>

      {/* ---- Refunds ---- */}
      <Band id="refunds" tone="canvas">
        <Head
          kicker="Refunds"
          title="The short version of the refund policy."
          lede="Credits are delivered at once and are spent by processing, so Zybble does not give discretionary refunds after purchase. Your statutory rights are not affected."
        />
        <div className="mt-10 grid gap-8 border-t border-line pt-8 lg:grid-cols-3 lg:gap-12">
          {REFUNDS.map((item) => (
            <section key={item.title}>
              <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-body">
                {item.body}{" "}
                {item.title === "Where the detail is" ? (
                  <Link href="/refund-policy" className="zy-link">
                    Read the Refund Policy
                  </Link>
                ) : null}
              </p>
            </section>
          ))}
        </div>
      </Band>

      <Band tone="canvas" pad="tight">
        <FaqList
          id="faq"
          title="Pricing questions."
          items={FAQ_ITEMS.map((item) => ({
            id: item.id,
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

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
    <Band tone="ink">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
        <div>
          <h2 className="text-section text-white">
            Buy once. Use it whenever you like.
          </h2>
          <p className="text-copy mt-5 max-w-[38rem] text-white/75">
            The Starter pack is $9 for 100 credits — enough for a hundred
            minutes of source video, with the complete product included.
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 lg:items-end">
          <a
            href={href}
            className="inline-flex h-[3.25rem] items-center justify-center rounded-control bg-white px-6 text-[1.25rem] font-semibold text-ink transition-colors duration-200 hover:bg-violet-light"
          >
            Buy credits
          </a>
          <a
            href="#planner"
            className="inline-flex min-h-11 items-center font-semibold text-white transition-colors duration-150 hover:text-white/80"
          >
            Estimate your credits
          </a>
        </div>
      </div>
    </Band>
  );
}
