import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/content/site";
import type { Block } from "@/content/articles/types";
import { LegalDocument } from "@/components/pages/LegalDocument";
import { Tile } from "@/components/pages/kit";
import { DocumentIllustration } from "@/components/pages/illustrations";

export const metadata: Metadata = pageMetadata({
  title: "Refund Policy",
  description:
    "Understand Zybble refund conditions for one time credit purchases, failed video generations, duplicate payments, billing errors and applicable consumer rights.",
  keywords:
    "Zybble refund policy, video credit refunds, payment refunds, billing corrections",
  path: "/refund-policy",
});

const BLOCKS: Block[] = [
  {
    type: "h2",
    id: "summary",
    text: "The short version",
  },
  {
    type: "p",
    text: "Zybble sells one-time credit packs. Credits are delivered to your account immediately and are spent by processing, so we do not give refunds for a change of mind once a pack has been purchased. That does not affect the rights you have under consumer law, and it does not cover the cases where something went wrong — those are always put right.",
  },
  {
    type: "takeaways",
    items: [
      "A change of mind after the credits are delivered is not refundable.",
      "A duplicate charge, a billing error or a fault on our side is always put right.",
      "Your statutory rights, including any cooling-off period, are not affected.",
      "Credits do not expire, so an unused balance is not lost.",
    ],
  },
  {
    type: "h2",
    id: "not-refundable",
    text: "What is not refundable",
  },
  {
    type: "ul",
    items: [
      "**A change of mind.** Once a pack has been purchased and the credits are in your account, we do not refund it because you decided not to use it.",
      "**Credits you have spent.** A job that has run and produced clips has used its credits. Asking for more clips, a different frame or a different caption style is a new job, not a refund case.",
      "**Dissatisfaction with a particular clip.** Clips are produced by automated processing and vary in quality. The remedy is to change the settings and run the job again — see [how it works](/how-it-works) — not a refund of the credits already spent.",
      "**A pack bought by mistake for a different account.** Credits cannot be transferred between accounts, but we can usually help if you contact us quickly; write to support before spending any of the credits.",
    ],
  },
  {
    type: "h2",
    id: "always-put-right",
    text: "What is always put right",
  },
  {
    type: "p",
    text: "These are not discretionary. If any of them has happened, contact us and we will correct it.",
  },
  {
    type: "ul",
    items: [
      "**A duplicate charge.** You were charged twice for the same pack, or a retry created two payments.",
      "**A billing error.** The amount charged does not match the price shown at checkout.",
      "**Credits lost to a fault on our side.** A job failed and its reservation was not released, a payment succeeded and the credits did not arrive, or a balance is wrong for any other reason.",
      "**A service that was not delivered.** You paid and received nothing, for example because the service was unavailable after purchase.",
    ],
  },
  {
    type: "h2",
    id: "how-to-ask",
    text: "How to ask",
  },
  {
    type: "ol",
    items: [
      `Write to [${SITE.supportEmail}](/contact) from the email address on the account, with “Credits or billing” as the subject.`,
      "Include the date of the purchase, the pack, and what went wrong. A receipt or the payment provider's reference helps. Do not send card details.",
      "We will confirm by email what we are doing and, where a refund is due, the amount.",
      "If you are asking about a job rather than a payment, include the source you uploaded and the settings you chose so we can find it.",
    ],
  },
  {
    type: "callout",
    title: "Please talk to us before disputing a charge",
    text: "A card dispute takes weeks and can freeze the account while it is open. A message to support is usually resolved the same way, faster, and without the freeze.",
  },
  {
    type: "h2",
    id: "consumer-law",
    text: "Your rights under consumer law",
  },
  {
    type: "p",
    text: "Nothing in this policy limits or excludes the rights you have under the consumer law that applies where you live. Depending on your country, these may include:",
  },
  {
    type: "ul",
    items: [
      "A cooling-off period for a distance purchase, which may be reduced or lost once you have started using a digital service with your express consent.",
      "The right to a remedy when a digital service does not conform to the contract or is not delivered.",
      "The right to a refund for a payment taken without your authorisation.",
    ],
  },
  {
    type: "p",
    text: "Where the law gives you a right that this policy does not, the law applies. If you are in the European Union or the United Kingdom, the mandatory consumer protections of your country are unaffected.",
  },
  {
    type: "h2",
    id: "credits",
    text: "Credits, expiry and unused balances",
  },
  {
    type: "ul",
    items: [
      "Credits do not expire. There is no monthly reset, so an unused balance is not lost.",
      "Credits cannot be transferred to another account and have no cash value outside the service.",
      "If you close your account, any unused credits are forfeited. If you are considering closing an account with a balance, spend them first or ask us whether a refund is possible in your situation.",
    ],
  },
  {
    type: "h2",
    id: "timing",
    text: "How long it takes",
  },
  {
    type: "p",
    text: "We do not publish a guaranteed timescale for refunds, because the time a refund takes to appear on a statement depends on your bank and the payment provider. We will confirm by email when a refund has been issued.",
  },
  {
    type: "h2",
    id: "changes",
    text: "Changes to this policy",
  },
  {
    type: "p",
    text: "The policy in force is the one that was published when you made the purchase. A later change does not apply retroactively to a purchase you already made.",
  },
  {
    type: "h2",
    id: "contact",
    text: "Contact",
  },
  {
    type: "p",
    text: `Write to [${SITE.supportEmail}](/contact). The [Terms](/terms) and [Privacy Policy](/privacy) are the other two documents that apply.`,
  },
];

export default function RefundPolicyPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Refund Policy", path: "/refund-policy" },
          ]),
        ])}
      />

      <LegalDocument
        eyebrow="Legal"
        title="Refund Policy"
        lede="What is not refundable, what is always put right, how to ask, and how your statutory rights apply."
        updated="3 December 2026"
        draftNote="This is a working draft. It has not been reviewed by a lawyer and it is not legal advice. The consumer-law section in particular must be checked for every market the service is sold in."
        blocks={BLOCKS}
        art={<DocumentIllustration />}
        aside={
          <Tile>
            <p className="text-sm font-semibold text-ink">Why no discretionary refunds?</p>
            <p className="mt-2 text-sm leading-relaxed text-body">
              Credits are delivered at once and are consumed by processing that
              has already happened. The protection that matters is the list of
              things we always put right — and credits that never expire.
            </p>
          </Tile>
        }
      />
    </>
  );
}
