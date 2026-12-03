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
 */
export function Faq({ items = FAQ_ITEMS }: { items?: FaqItem[] }) {
  return (
    <section id="faq" className="section-y scroll-mt-24" aria-labelledby="faq-heading">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Eyebrow>FAQ</Eyebrow>
            <h2 id="faq-heading" className="text-section mt-3 text-ink">
              Questions.
              <br />
              <span className="font-normal text-body">
                The ones we get a lot.
              </span>
            </h2>
            <p className="mt-4 max-w-[38ch] text-base leading-relaxed text-body">
              If the answer you need isn&apos;t here, send us the question. A
              person reads every message.
            </p>
            <div className="mt-6">
              <ButtonLink href="/contact" withArrow>
                Contact us
              </ButtonLink>
            </div>
          </div>

          <ul className="flex flex-col gap-2.5">
            {items.map((item) => (
              <li key={item.id}>
                <details
                  id={item.id}
                  className="group scroll-mt-28 rounded-card border border-line bg-surface transition-colors duration-200 open:bg-white hover:border-line-strong"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-md font-medium text-ink [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span
                      aria-hidden="true"
                      className="flex size-6 shrink-0 items-center justify-center rounded-pill text-body transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-45 group-open:text-violet"
                    >
                      <Plus className="size-4" />
                    </span>
                  </summary>
                  <div className="px-5 pb-5 pt-0">
                    <p className="max-w-[62ch] text-base leading-relaxed text-body">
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
