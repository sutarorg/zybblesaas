import Image from "next/image";
import { BUILT_FOR, publishableBrands } from "@/content/brands";
import { Container } from "@/components/ui/Section";

/**
 * Dark-violet monochrome strip.
 *
 * If — and only if — the owner has verified a real relationship with a brand
 * AND licensed that brand's own wordmark asset, the strip renders as a
 * "Trusted by" logo wall. Until then it renders the same band with a claim
 * Zybble can actually stand behind: the kinds of recording it is built for.
 *
 * See src/content/brands.ts for the per-entry approval controls.
 */
export function TrustBand() {
  const brands = publishableBrands();
  const hasApprovedBrands = brands.length > 0;

  const items = hasApprovedBrands
    ? brands.map((brand) => brand.displayName)
    : BUILT_FOR;

  return (
    <section className="bg-violet-deep" aria-labelledby="trust-band-heading">
      <Container className="py-10 lg:py-12">
        <h2
          id="trust-band-heading"
          className="text-center text-eyebrow font-medium uppercase tracking-[0.14em] text-white/55"
        >
          {hasApprovedBrands
            ? "Trusted by brands"
            : "Built for long-form recordings"}
        </h2>

        <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:gap-x-12 lg:gap-x-14">
          {hasApprovedBrands
            ? brands.map((brand) => (
                <li key={brand.name} className="flex items-center">
                  {/* Brand-supplied, licensed asset — never a recreation. */}
                  <Image
                    src={brand.assetPath as string}
                    alt={brand.displayName}
                    width={120}
                    height={28}
                    className="h-6 w-auto opacity-80 brightness-0 invert"
                  />
                </li>
              ))
            : items.map((item) => (
                <li
                  key={item}
                  className="text-[1.0625rem] font-medium tracking-[-0.01em] text-white/75 sm:text-xl"
                >
                  {item}
                </li>
              ))}
        </ul>
      </Container>
    </section>
  );
}
