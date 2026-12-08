import { FAQ_ITEMS, type FaqItem } from "@/content/faq";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/Section";
import { Plus } from "@/components/ui/Icons";

/**
 * Split FAQ: heading and contact on the left, accordion on the right.
 *
 * Built on native <details>/<summary>, which gives keyboard operation,
 * correct semantics, and browser find-in-page opening a closed panel — all
 * without shipping JavaScript for it.
 *
 * The split starts at `xl`, not `lg`: the second heading line needs about
 * 440px to stay on one line, and below 1280px the left column would be
 * narrower than that. Stacked, the heading simply sits above the questions.
 */
export function Faq({ items = FAQ_ITEMS }: { items?: FaqItem[] }) {
  return (
    <section
      id="faq"
      className="section-y scroll-mt-24"
      aria-labelledby="faq-heading"
    >
      <Container>
        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_54rem] xl:gap-20">
          <div>
            <Eyebrow>FAQ</Eyebrow>
            <h2 id="faq-heading" className="text-section mt-4 text-ink">
              Questions.
              <br />
              <span className="font-normal text-body">
                The ones we get a lot.
              </span>
            </h2>
            <p className="text-copy mt-5 max-w-[26rem] text-body">
              If the answer you need isn&apos;t here, send us the question. A
              person reads every message.
            </p>
            <div className="mt-7">
              <ButtonLink href="/contact" withArrow>
                Contact us
              </ButtonLink>
            </div>
          </div>

          <ul className="flex flex-col gap-5">
            {items.map((item) => (
              <li key={item.id}>
                <details
                  id={item.id}
                  className="group scroll-mt-28 rounded-tile bg-surface"
                >
                  <summary className="flex min-h-[5.625rem] cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[1.21875rem] font-medium leading-snug text-ink sm:px-8 [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span
                      aria-hidden="true"
                      className="flex size-6 shrink-0 items-center justify-center rounded-pill text-muted transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-45 group-open:text-violet"
                    >
                      <Plus className="size-4" />
                    </span>
                  </summary>
                  <div className="px-6 pb-6 sm:px-8">
                    <p className="text-copy max-w-measure text-body">
                      {item.answer}
                    </p>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
