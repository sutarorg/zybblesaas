import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { Check } from "@/components/ui/Icons";
import { ClipsWorkspacePreview } from "@/components/product/ProductPreviews";

const TRUST_POINTS = [
  "No monthly subscription",
  "One-time credit purchases",
  "Simple video workflow",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-14 pt-12 sm:pb-16 sm:pt-16 lg:pb-20 lg:pt-20">
      <Container>
        <div className="mx-auto flex max-w-[46rem] flex-col items-center text-center">
          <h1 className="text-display text-ink">
            Turn long videos into
            <br />
            <span className="font-normal text-body">
              short clips with AI.
            </span>
          </h1>

          <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-body">
            Transform podcasts, interviews and long-form videos into engaging
            short-form clips. Upload once, generate multiple clips and download
            content ready to share.
          </p>

          <div className="mt-7 flex w-full flex-col items-center gap-2.5 sm:w-auto sm:flex-row">
            <ButtonLink
              href="/pricing"
              size="lg"
              withArrow
              className="w-full sm:w-auto"
            >
              Start Creating Free
            </ButtonLink>
            <ButtonLink
              href="#examples"
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              Watch Examples
            </ButtonLink>
          </div>

          <ul className="mt-6 flex flex-col items-center gap-x-6 gap-y-2 sm:flex-row">
            {TRUST_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-center gap-1.5 text-sm text-body"
              >
                <Check className="size-3.5 shrink-0 text-violet" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* Product preview on an original Zybble backdrop */}
      <Container className="mt-12 lg:mt-14">
        <div className="relative overflow-hidden rounded-panel border border-line bg-surface">
          <Image
            src="/images/backdrops/hero-backdrop.webp"
            alt=""
            width={1376}
            height={768}
            priority
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="absolute inset-0 size-full object-cover"
          />
          <div className="relative px-4 pt-6 sm:px-10 sm:pt-10 lg:px-16 lg:pt-14">
            <div className="mx-auto max-w-[62rem] translate-y-px overflow-hidden rounded-t-[0.875rem] shadow-float">
              <ClipsWorkspacePreview />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
