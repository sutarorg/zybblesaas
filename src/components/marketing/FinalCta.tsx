import Image from "next/image";
import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { ProjectReadyPreview } from "@/components/product/ProductPreviews";
import { StartCreatingAction } from "./StartCreatingAction";

/**
 * Closing panel: copy and one action on grey, a product card on a photo.
 *
 * One button by default, leading to sign-up or — for a visitor who is already
 * signed in — the dashboard. A page whose call to action goes somewhere else
 * passes `ctaHref`. Pages that have a genuine second destination pass
 * `secondary`.
 */
export function FinalCta({
  headingLead = "Your next great",
  headingTrail = "clip starts here.",
  body = "Stop spending hours manually repurposing videos. Let Zybble help you create more from every recording.",
  ctaLabel = "Start Creating Free",
  ctaHref,
  secondary = null,
}: {
  headingLead?: string;
  headingTrail?: string;
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondary?: { label: string; href: string } | null;
}) {
  return (
    <section className="section-y" aria-labelledby="final-cta-heading">
      <Container>
        <div className="grid overflow-hidden rounded-tile lg:grid-cols-2">
          <div className="flex flex-col justify-center bg-surface px-6 py-10 sm:px-10 lg:px-[3.125rem] lg:py-14">
            <h2 id="final-cta-heading" className="text-section text-ink">
              {headingLead}
              <br />
              <span className="font-normal text-body">{headingTrail}</span>
            </h2>
            <p className="text-copy mt-5 max-w-[30rem] text-body">{body}</p>
            <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
              {ctaHref ? (
                <ButtonLink href={ctaHref} withArrow>
                  {ctaLabel}
                </ButtonLink>
              ) : (
                <StartCreatingAction withArrow>
                  {ctaLabel}
                </StartCreatingAction>
              )}
              {secondary ? (
                <ButtonLink href={secondary.href} variant="secondary">
                  {secondary.label}
                </ButtonLink>
              ) : null}
            </div>
          </div>

          <div className="@container relative flex aspect-[760/547] items-center justify-center overflow-hidden lg:aspect-auto lg:h-[34.1875rem]">
            <Image
              src="/images/backdrops/cta-backdrop.webp"
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 760px"
              className="object-cover saturate-[1.5] contrast-[1.06]"
            />
            <div
              className="mock-fit relative w-full max-w-[18.75rem]"
              style={{ "--fit": 80, "--mock-w": "18.75rem" } as CSSProperties}
            >
              <ProjectReadyPreview />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
