import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/layout/PageHero";
import { Pricing } from "@/components/marketing/Pricing";
import { Faq } from "@/components/marketing/Faq";
import { FinalCta } from "@/components/marketing/FinalCta";
import { Container } from "@/components/ui/Section";
import { FAQ_ITEMS } from "@/content/faq";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description:
    "Three one-time credit packs from $9. No subscription, no renewals, no feature tiers — every pack includes the complete Zybble product.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Everything included. Just choose your credits."
        lede="All features, one simple price structure. Buy credits once and use them whenever you need. There is no monthly subscription, no renewal and no cheaper tier with the good parts removed."
        align="center"
      />

      <Pricing withHeading={false} />

      <section className="section-y pt-0">
        <Container>
          <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
            {[
              {
                title: "No subscription",
                body: "Nothing recurs. You are never charged again unless you choose to buy another pack.",
              },
              {
                title: "No feature tiers",
                body: "Starter, Creator and Studio unlock exactly the same product. Only the credit balance differs.",
              },
              {
                title: "Cost shown up front",
                body: "The credit cost of a generation appears before you confirm it, so a job never spends more than you agreed to.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-card border border-line bg-white p-6"
              >
                <h2 className="text-lg font-semibold text-ink">
                  {item.title}
                </h2>
                <p className="mt-2 text-base leading-relaxed text-body">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Faq
        items={FAQ_ITEMS.filter((item) =>
          [
            "credit-calculation",
            "credit-validity",
            "one-time-purchase",
            "failed-generations",
            "refunds",
          ].includes(item.id),
        )}
      />

      <FinalCta
        headingLead="Pick a pack."
        headingTrail="Start with one recording."
        body="Every pack includes the complete product. Start small, and buy more credits only if Zybble earns it."
        secondary={{ label: "Read the refund policy", href: "/refund-policy" }}
      />
    </>
  );
}
