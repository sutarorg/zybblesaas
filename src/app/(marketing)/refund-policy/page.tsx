import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/content/site";
import { PageHero, ProsePage } from "@/components/layout/PageHero";
import {
  LegalMeta,
  LegalReviewNotice,
  LegalToc,
} from "@/components/layout/LegalNotice";

export const metadata: Metadata = pageMetadata({
  title: "Refund Policy",
  description:
    "Zybble sells one-time credit packs and does not offer discretionary refunds. What is always put right, and the consumer rights this policy cannot override.",
  path: "/refund-policy",
  ogType: "article",
});

const SECTIONS = [
  { id: "summary", label: "The short version" },
  { id: "why", label: "Why the policy is this way" },
  { id: "no-discretionary", label: "No discretionary refunds" },
  { id: "always-fixed", label: "What we always put right" },
  { id: "statutory", label: "Your statutory rights" },
  { id: "eu-uk", label: "EU and UK consumers" },
  { id: "chargebacks", label: "Chargebacks" },
  { id: "how-to-ask", label: "How to raise a claim" },
];

export default function RefundPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Refund Policy"
        lede="Zybble sells one-time credit packs that are delivered immediately. This page says plainly when money comes back, when it does not, and which rights no policy of ours can take away."
      />

      <ProsePage aside={<LegalToc items={SECTIONS} />}>
        <LegalReviewNotice />
        <LegalMeta updated="1 December 2026" version="1.0 (draft)" />

        <h2 id="summary">The short version</h2>
        <ul>
          <li>
            Credit packs are <strong>non-refundable at our discretion</strong>.
            We do not offer change-of-mind refunds once credits have been
            delivered.
          </li>
          <li>
            We <strong>do</strong> return credits consumed by a generation that
            failed because of a fault on our side, and we{" "}
            <strong>do</strong> refund duplicate charges and billing errors.
          </li>
          <li>
            This policy <strong>does not override</strong> the refund rights you
            have under the consumer law where you live. Those rights apply
            regardless of what this page says.
          </li>
        </ul>

        <h2 id="why">Why the policy is this way</h2>
        <p>
          Credits are delivered to your account the moment a purchase
          completes, and they are spent on processing that costs us real compute
          the moment you run a job. Unlike a subscription, there is no unused
          remaining period to pro-rate and nothing to cancel.
        </p>
        <p>
          We would rather be explicit about that before you buy than
          accommodating about it afterwards. That is also why the smallest pack
          is small: it exists so you can test Zybble on a real recording at low
          cost before committing more.
        </p>

        <h2 id="no-discretionary">No discretionary refunds</h2>
        <p>
          Outside the statutory rights described below and the situations in the
          next section, we do not refund:
        </p>
        <ul>
          <li>credits you bought and then decided not to use;</li>
          <li>
            credits already consumed by generations that completed
            successfully, including where you did not like the clips the model
            selected;
          </li>
          <li>
            purchases made by mistake on the wrong account, where the credits
            have since been used;
          </li>
          <li>
            dissatisfaction with results that fall within the limits described
            on this site — for example a sparse recording producing few usable
            moments, or transcription errors in difficult audio.
          </li>
        </ul>
        <p>
          Zybble makes no promise about how many clips a recording will yield,
          and nothing on this site should be read as one. The{" "}
          <Link href="/examples" className="zy-link">
            examples page
          </Link>{" "}
          and the{" "}
          <Link href="/how-it-works" className="zy-link">
            how it works page
          </Link>{" "}
          exist so you can judge the output before buying.
        </p>

        <h2 id="always-fixed">What we always put right</h2>
        <p>
          None of the following depends on goodwill. If any of them happens,
          contact us and we will fix it:
        </p>
        <ul>
          <li>
            <strong>Failed generations.</strong> Credits consumed by a job that
            failed because of a fault on our side are returned to your balance.
            If that does not happen automatically, tell us and we will do it
            manually.
          </li>
          <li>
            <strong>Duplicate charges.</strong> Charged twice for the same pack,
            we refund the duplicate.
          </li>
          <li>
            <strong>Billing errors.</strong> Charged the wrong amount, or
            charged for credits that never arrived, we correct it.
          </li>
          <li>
            <strong>Unauthorised payments.</strong> If a payment was made
            without the cardholder&apos;s authority, tell us and we will
            investigate and refund where that is the case.
          </li>
          <li>
            <strong>Accounts we close.</strong> If we close your account and you
            have not breached our{" "}
            <Link href="/terms" className="zy-link">
              Terms
            </Link>
            , we refund the value of unused credits.
          </li>
        </ul>

        <h2 id="statutory">Your statutory rights</h2>
        <p>
          Consumer law in many countries gives you refund rights that a seller
          cannot sign away in its own terms, and we are not attempting to. Where
          a mandatory statutory right applies to your purchase, it takes
          precedence over everything on this page.
        </p>
        <p>
          In Australia, for example, our goods and services come with
          guarantees that cannot be excluded under the Australian Consumer Law.
          In the United States, rights vary by state. Wherever you are, if the
          service is not delivered as described or is not of the quality the law
          requires, you are entitled to the remedy that law provides.
        </p>

        <h2 id="eu-uk">EU and UK consumers</h2>
        <p>
          If you are a consumer in the EU or the UK, you normally have a
          14-day right to withdraw from a distance contract. For digital
          content supplied immediately, that right can be lost — but only if you
          gave express consent to immediate supply and acknowledged that you
          would lose the right to withdraw.
        </p>
        <p>
          At checkout we ask for that consent and that acknowledgement
          explicitly, as a separate step rather than buried in a terms link. If
          you did not give it, your withdrawal right is unaffected and you can
          exercise it in the normal way.
        </p>

        <h2 id="chargebacks">Chargebacks</h2>
        <p>
          If you think a charge is wrong, contact us first — it is faster than a
          chargeback and we will resolve a genuine error quickly. We may suspend
          an account while a chargeback relating to it is open, and we will
          restore it once the matter is settled.
        </p>

        <h2 id="how-to-ask">How to raise a claim</h2>
        <p>
          Email{" "}
          <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
            {SITE.supportEmail}
          </a>{" "}
          or use the{" "}
          <Link href="/contact" className="zy-link">
            contact form
          </Link>
          . Include the account email, the receipt or transaction reference, and
          what happened. We acknowledge claims promptly and give you a decision
          with a reason — not a template.
        </p>
        <p>
          Approved refunds are returned to the original payment method. How long
          the money takes to appear is set by your bank or card issuer, not by
          us.
        </p>
      </ProsePage>
    </>
  );
}
