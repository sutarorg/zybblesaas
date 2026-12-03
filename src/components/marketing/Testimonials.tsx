import Image from "next/image";
import { publishedTestimonials } from "@/content/testimonials";
import { cn } from "@/lib/cn";
import { Container, SectionHeading } from "@/components/ui/Section";
import { QuoteMark } from "@/components/ui/Icons";

/**
 * Nine owner-supplied quotes, rendered verbatim.
 *
 * Each card carries an illustrated avatar, added in Phase 5 at the owner's
 * request. **These are not photographs of these people** — they are flat
 * vector illustrations in the brand palette, and the code keeps that
 * honest in two ways:
 *
 *  - the image is decorative (`alt=""`), so nothing announces it as a
 *    photograph of the person named beneath it;
 *  - the name stays in text, which is the only identity claim on the card.
 *
 * Still deliberately absent: job titles, employers, handles, locations and
 * star ratings. None were supplied, so none is invented. The reference shows
 * a handle under each name; add `handle` to the content file when the owner
 * supplies real ones.
 *
 * Layout is CSS multi-column. From `xl` two forced breaks make the cards read
 * 1-2-3 / 4-5-6 / 7-8-9 down three columns, with the middle column starting
 * 50px lower as the reference staggers it. From `md` there are two columns
 * (5 + 4) and no stagger; below that, one column.
 */
export function Testimonials() {
  const testimonials = publishedTestimonials();
  if (testimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="section-y scroll-mt-24"
      aria-labelledby="testimonials-heading"
    >
      <Container>
        <SectionHeading
          eyebrow="Testimonials"
          lead="What creators say"
          trail="about Zybble."
          id="testimonials-heading"
        />

        <ul className="mt-12 columns-1 gap-5 md:columns-2 lg:mt-14 xl:columns-3">
          {testimonials.map((testimonial, index) => (
            <li
              key={testimonial.id}
              className={cn(
                "mb-5 break-inside-avoid",
                // Two columns from `md`: 5 + 4 cards.
                index === 4 && "md:break-after-column xl:break-after-auto",
                // Three columns from `xl`: 3 + 3 + 3, middle column 50px lower.
                index === 3 && "xl:break-before-column xl:pt-[3.125rem]",
                index === 5 && "xl:break-after-column",
              )}
            >
              <figure className="rounded-tile bg-surface p-6 lg:p-[1.5625rem]">
                <QuoteMark className="h-3 w-4 text-violet" />
                <blockquote className="mt-4">
                  <p className="text-[1.25rem] leading-[1.65] text-ink">
                    <HighlightedQuote
                      quote={testimonial.quote}
                      highlight={testimonial.highlight}
                    />
                  </p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3.5 border-t border-line pt-5">
                  <span className="relative size-[2.8125rem] shrink-0 overflow-hidden rounded-pill bg-violet-light">
                    <Image
                      src={testimonial.avatarSmall}
                      alt=""
                      fill
                      sizes="45px"
                      className="object-cover"
                    />
                  </span>
                  <span className="text-[1.1875rem] font-bold tracking-[-0.01em] text-ink">
                    {testimonial.name}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/**
 * Marks one phrase inside a quote with a highlighter. The words are never
 * changed — only wrapped — and a phrase that is not found verbatim renders
 * the quote plain rather than guessing.
 */
function HighlightedQuote({
  quote,
  highlight,
}: {
  quote: string;
  highlight?: string;
}) {
  const index = highlight ? quote.indexOf(highlight) : -1;
  if (!highlight || index === -1) return <>{quote}</>;

  return (
    <>
      {quote.slice(0, index)}
      <mark className="rounded-[0.1875rem] bg-highlight px-1 text-ink [box-decoration-break:clone]">
        {highlight}
      </mark>
      {quote.slice(index + highlight.length)}
    </>
  );
}
