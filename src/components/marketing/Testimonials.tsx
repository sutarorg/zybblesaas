import Image from "next/image";
import { publishedTestimonials } from "@/content/testimonials";
import { Container, SectionHeading } from "@/components/ui/Section";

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
 * star ratings. None were supplied, so none is invented.
 */
export function Testimonials() {
  const testimonials = publishedTestimonials();
  if (testimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="section-y scroll-mt-24 bg-surface"
      aria-labelledby="testimonials-heading"
    >
      <Container>
        <SectionHeading
          eyebrow="Testimonials"
          lead="What creators say"
          trail="about Zybble."
          id="testimonials-heading"
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
          {testimonials.map((testimonial) => (
            <li key={testimonial.id}>
              <figure className="flex h-full flex-col rounded-card border border-line bg-white p-5 sm:p-6">
                <span
                  aria-hidden="true"
                  className="text-[1.5rem] font-semibold leading-none text-violet"
                >
                  &ldquo;
                </span>
                <blockquote className="mt-3 flex-1">
                  <p className="text-base leading-relaxed text-body">
                    {testimonial.quote}
                  </p>
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-pill bg-violet-light">
                    <Image
                      src={testimonial.avatar}
                      alt=""
                      width={40}
                      height={40}
                      sizes="40px"
                      className="size-full object-cover"
                    />
                  </span>
                  <span className="text-base font-medium text-ink">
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
