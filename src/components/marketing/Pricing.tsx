import { cn } from "@/lib/cn";
import {
  CREDIT_EXPLAINER,
  CREDIT_PACKS,
  INCLUDED_IN_EVERY_PACK,
  pricePerCredit,
} from "@/content/pricing";
import { ButtonLink } from "@/components/ui/Button";
import { packHref } from "@/content/site";
import { Container, SectionHeading, SectionLede } from "@/components/ui/Section";
import { Check } from "@/components/ui/Icons";

/**
 * Three one-time credit packs.
 *
 * There is intentionally no billing-period toggle and no feature matrix: every
 * pack lists the identical feature set from a single shared array, so the only
 * decision is how many credits to buy. That is the whole choice architecture —
 * one dimension, three options, the middle one marked as the common pick and
 * carrying the one filled button in the block.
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
            <SectionLede className="mt-5">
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
            withHeading && "mt-12 lg:mt-14",
          )}
        >
          {CREDIT_PACKS.map((pack) => (
            <article
              key={pack.id}
              className="flex flex-col rounded-tile bg-surface p-7 lg:p-[2.3125rem]"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[1.3125rem] font-semibold tracking-[-0.024em] text-ink">
                  {pack.name}
                </h3>
                {pack.badge ? (
                  <span className="rounded-pill bg-violet px-3 py-1 text-[0.875rem] font-medium text-white">
                    {pack.badge}
                  </span>
                ) : (
                  <span className="rounded-pill bg-canvas px-3 py-1 text-[0.875rem] font-medium text-body">
                    One-time
                  </span>
                )}
              </div>

              <p className="mt-5 flex items-baseline gap-1.5">
                <span className="text-[3.4375rem] font-semibold leading-none tracking-[-0.05em] text-ink">
                  ${pack.priceUsd}
                </span>
                <span className="text-[1.125rem] text-body">one-time</span>
              </p>

              <p className="mt-4 text-[1.125rem] font-medium text-ink">
                {pack.credits} credits{" "}
                <span className="font-normal text-body">
                  · about {pricePerCredit(pack)} each
                </span>
              </p>
              <p className="mt-2 text-[1.125rem] leading-[1.6] text-body">
                {pack.summary}
              </p>

              <div className="mt-7 border-t border-line pt-6">
                <p className="text-[0.875rem] font-semibold uppercase leading-none tracking-[0.12em] text-body">
                  Includes
                </p>
                <ul className="mt-4 flex flex-col gap-2">
                  {INCLUDED_IN_EVERY_PACK.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-3 text-[1.21875rem] leading-[1.5] text-body"
                    >
                      <Check className="mt-[0.4rem] size-4 shrink-0 text-violet" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-0">
                <ButtonLink
                  href={packHref(pack.id)}
                  variant={pack.highlighted ? "primary" : "secondary"}
                  size="sm"
                  className="w-full"
                >
                  Buy {pack.credits} credits
                </ButtonLink>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-8 text-center text-[1rem] text-body">
          Every pack unlocks the same product. Packs differ only in how many
          credits you get and what each credit effectively costs.
        </p>

        {showExplainer ? (
          <div className="mt-12 rounded-tile bg-surface p-6 sm:p-8 lg:mt-14 lg:p-10">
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
