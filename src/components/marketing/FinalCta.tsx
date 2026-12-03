import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { ProjectReadyPreview } from "@/components/product/ProductPreviews";

export function FinalCta({
  headingLead = "Your next great",
  headingTrail = "clip starts here.",
  body = "Stop spending hours manually repurposing videos. Let Zybble help you create more from every recording.",
  ctaLabel = "Start Creating Free",
  ctaHref = "/pricing",
  secondary = { label: "Watch examples", href: "/examples" },
}: {
  headingLead?: string;
  headingTrail?: string;
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondary?: { label: string; href: string } | null;
}) {
  return (
    <section className="section-y pt-0" aria-labelledby="final-cta-heading">
      <Container>
        <div className="grid overflow-hidden rounded-panel border border-line bg-surface lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12 lg:py-14">
            <h2 id="final-cta-heading" className="text-section text-ink">
              {headingLead}
              <br />
              <span className="font-normal text-body">{headingTrail}</span>
            </h2>
            <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-body">
              {body}
            </p>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <ButtonLink href={ctaHref} size="lg" withArrow>
                {ctaLabel}
              </ButtonLink>
              {secondary ? (
                <ButtonLink href={secondary.href} variant="secondary" size="lg">
                  {secondary.label}
                </ButtonLink>
              ) : null}
            </div>
          </div>

          <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden px-6 py-10 sm:px-10 lg:min-h-[380px]">
            <Image
              src="/images/backdrops/cta-backdrop.webp"
              alt=""
              width={1264}
              height={848}
              sizes="(max-width: 1024px) 100vw, 600px"
              className="absolute inset-0 size-full object-cover"
            />
            <div className="relative">
              <ProjectReadyPreview />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
