import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

const SUGGESTIONS = [
  { label: "How it works", href: "/how-it-works" },
  { label: "Examples", href: "/examples" },
  { label: "Pricing", href: "/pricing" },
  { label: "Help Center", href: "/help-center" },
];

export default function NotFound() {
  return (
    <section className="section-y">
      <Container>
        <div className="mx-auto flex max-w-[42rem] flex-col items-center text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-violet">
            404
          </p>
          <h1 className="text-section mt-3 text-ink">
            That page isn&apos;t here.
          </h1>
          <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-body">
            The link may be out of date, or the address may have a typo in it.
            Everything on the site is reachable from the pages below.
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <ButtonLink href="/" size="lg" withArrow>
              Back to home
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary" size="lg">
              Tell us what broke
            </ButtonLink>
          </div>

          <ul className="mt-10 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-10 items-center rounded-pill border border-line px-4 text-base text-body transition-colors duration-150 hover:border-line-strong hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
