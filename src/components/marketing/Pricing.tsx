import { cn } from "@/lib/cn";
import {
  CREDIT_EXPLAINER,
  CREDIT_PACKS,
  INCLUDED_IN_EVERY_PACK,
  pricePerCredit,
} from "@/content/pricing";
import { ButtonLink } from "@/components/ui/Button";
import { Container, SectionHeading, SectionLede } from "@/components/ui/Section";
import { Check } from "@/components/ui/Icons";

/**
 * Three one-time credit packs.
 *
 * There is intentionally no billing-period toggle and no feature matrix: every
 * pack lists the identical feature set from a single shared array, so the only
 * decision is how many credits to buy. That is the whole choice architecture —
 * one dimension, three options, the middle one marked as the common pick.
 */
export function Pricing({
  withHeading = true,
  showExplainer = true,
}: {
  withHeading?: boolean;
  showExplainer?: boolean;
}) {
  return (
    <section id="pricing" className="section-y scroll-mt-24">
      <Container>
        {withHeading ? (
          <>
            <SectionHeading
              eyebrow="Pricing"
              lead="Everything included."
              trail="Just choose your credits."
            />
            <SectionLede className="mt-4">
              All features, one simple price structure. Buy credits once and use
              them whenever you need.
            </SectionLede>
          </>
        ) : (
          // The pack names are h3. Without the section heading above them the
          // document would jump h1 → h3, so the level is supplied here.
          <h2 className="sr-only">Credit packs</h2>
        )}

        <div
          className={cn(
            "grid gap-5 lg:grid-cols-3",
            withHeading && "mt-10 lg:mt-12",
          )}
        >
          {CREDIT_PACKS.map((pack) => (
            <article
              key={pack.id}
              className={cn(
                "relative flex flex-col rounded-panel border bg-white p-6 transition-shadow duration-200 sm:p-7",
                pack.highlighted
                  ? "border-violet shadow-card"
                  : "border-line",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">
                  {pack.name}
                </h3>
                {pack.badge ? (
                  <span className="rounded-pill bg-violet px-2.5 py-1 text-xs font-medium text-white">
                    {pack.badge}
                  </span>
                ) : (
                  <span className="rounded-pill border border-line px-2.5 py-1 text-xs text-body">
                    One-time
                  </span>
                )}
              </div>

              <p className="mt-4 flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tracking-[-0.03em] text-ink">
                  ${pack.priceUsd}
                </span>
                <span className="text-base text-body">one-time</span>
              </p>

              <p className="mt-2.5 text-md font-medium text-ink">
                {pack.credits} credits
              </p>
              <p className="mt-1 text-sm text-body">
                About {pricePerCredit(pack)} per credit
              </p>

              <p className="mt-3 min-h-[3.25rem] text-base leading-relaxed text-body">
                {pack.summary}
              </p>

              <div className="mt-6">
                <ButtonLink
                  href="/contact?intent=purchase"
                  variant={pack.highlighted ? "primary" : "secondary"}
                  size="lg"
                  className="w-full"
                >
                  Buy {pack.credits} credits
                </ButtonLink>
              </div>

              <div className="mt-6 border-t border-line pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                  Included
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {INCLUDED_IN_EVERY_PACK.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-2.5 text-base text-body"
                    >
                      <Check className="mt-[0.3rem] size-3.5 shrink-0 text-violet" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-body">
          Every pack unlocks the same product. Packs differ only in how many
          credits you get and what each credit effectively costs.
        </p>

        {showExplainer ? (
          <div className="mt-12 rounded-panel border border-line bg-surface p-6 sm:p-8 lg:mt-14 lg:p-10">
            <h3 className="text-subsection text-ink">
              {CREDIT_EXPLAINER.heading}
            </h3>
            <dl className="mt-6 grid gap-6 sm:grid-cols-2">
              {CREDIT_EXPLAINER.points.map((point) => (
                <div key={point.title}>
                  <dt className="text-base font-semibold text-ink">
                    {point.title}
                  </dt>
                  <dd className="mt-1.5 text-base leading-relaxed text-body">
                    {point.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
