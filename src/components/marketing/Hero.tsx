import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { FORMATS } from "@/content/formats";
import { publishedTestimonials } from "@/content/testimonials";
import {
  Broadcast,
  Cap,
  Messages,
  Mic,
  Presentation,
  Users,
} from "@/components/ui/Icons";
import { ClipsWorkspacePreview } from "@/components/product/ProductPreviews";

const FORMAT_ICONS = {
  mic: Mic,
  messages: Messages,
  presentation: Presentation,
  users: Users,
  cap: Cap,
  broadcast: Broadcast,
} as const;

/**
 * Hero: what it is for, the promise, one action, one proof line, the product.
 *
 * The proof line deliberately carries no number. The reference shows a user
 * count; Zybble has none it can stand behind, so the line says what creators
 * get from it instead. Replace it with a real count when there is one.
 */
export function Hero() {
  const proofAvatars = publishedTestimonials().slice(0, 4);

  return (
    <section className="pt-14 pb-14 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-[8.5rem]">
      <Container>
        <div className="mx-auto flex max-w-[64rem] flex-col items-center text-center">
          <ul
            className="flex items-center gap-5 text-violet sm:gap-6"
            aria-label="Built for"
          >
            {FORMATS.map((format) => {
              const Icon = FORMAT_ICONS[format.icon];
              return (
                <li key={format.id}>
                  <Icon className="size-8 sm:size-[2.125rem]" />
                  <span className="sr-only">{format.label}</span>
                </li>
              );
            })}
          </ul>

          <h1 className="text-display mt-6 text-ink sm:mt-7">
            Turn long videos into
            <br />
            <span className="font-normal text-body">
              short clips with AI.
            </span>
          </h1>

          <p className="text-lede mt-6 max-w-[46rem] text-body sm:mt-7">
            Transform podcasts, interviews and long-form videos into engaging
            short-form clips. Upload once, generate multiple clips and download
            content ready to share.
          </p>

          <ButtonLink
            href="/pricing"
            size="lg"
            withArrow
            className="mt-9 sm:mt-11"
          >
            Start Creating Free
          </ButtonLink>

          <div className="mt-6 flex items-center gap-3 sm:mt-7">
            {/* Decorative illustrations, not photographs of the people named
                in the testimonials — see content/testimonials.ts. */}
            <ul className="flex -space-x-2" aria-hidden="true">
              {proofAvatars.map((testimonial) => (
                <li
                  key={testimonial.id}
                  className="relative size-8 overflow-hidden rounded-pill ring-2 ring-canvas"
                >
                  <Image
                    src={testimonial.avatarSmall}
                    alt=""
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
            <p className="text-left text-[1.15625rem] leading-snug text-body">
              <strong className="font-bold text-ink">Creators</strong> turn one
              video into a week of clips.
            </p>
          </div>
        </div>
      </Container>

      {/* Product preview on an original Zybble backdrop. */}
      <Container className="mt-14 sm:mt-20 lg:mt-24">
        {/* The photo shows equally on the left, top and right of the window.
            From `lg` the panel takes the window's own height, so the bottom
            margin matches the other three (1520 wide: a 1336 × 912 window
            with ~92px of photo around it, as the reference gives its
            window). Below `lg` the panel keeps its shape and the window runs
            off its bottom edge. */}
        <div className="relative aspect-[4/4.4] overflow-hidden rounded-photo bg-surface sm:aspect-[1519/1028] lg:aspect-auto">
          <Image
            src="/images/backdrops/hero-backdrop.webp"
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1520px"
            className="object-cover saturate-[1.5] contrast-[1.06]"
          />
          {/* Percentage padding resolves against the panel's width, so the
              three margins stay equal at every size. */}
          <div className="absolute inset-0 p-[6.05%] lg:static">
            {/* `relative` keeps the window above the backdrop image, which is
                absolutely positioned and would otherwise paint over it. */}
            <div className="relative overflow-hidden rounded-[0.875rem] shadow-float">
              <ClipsWorkspacePreview />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
