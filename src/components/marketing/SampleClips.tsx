import { ClipCarousel } from "./ClipCarousel";
import { Container, SectionHeading, SectionLede } from "@/components/ui/Section";

export function SampleClips() {
  return (
    <section id="examples" className="section-y scroll-mt-24">
      <Container>
        <SectionHeading
          eyebrow="Examples"
          lead="See what AI can create."
          as="h2"
        />
        <SectionLede className="mt-5">
          One long video transformed into engaging short-form clips.
        </SectionLede>
      </Container>

      {/* Full-bleed on mobile so the next card peeks past the viewport edge.
          The carousel supplies its own 20px gutter below the sm breakpoint. */}
      <div className="mx-auto mt-10 w-full max-w-[95rem] sm:px-8 lg:mt-14 lg:px-10">
        <ClipCarousel />
      </div>
    </section>
  );
}
