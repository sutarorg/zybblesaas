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
  title: "Terms of Service",
  description:
    "The terms you agree to when using Zybble: accounts, credits, acceptable use, ownership of your content and the limits of our liability.",
  path: "/terms",
  ogType: "article",
});

const SECTIONS = [
  { id: "agreement", label: "The agreement" },
  { id: "eligibility", label: "Eligibility and accounts" },
  { id: "service", label: "What the service is" },
  { id: "credits", label: "Credits and payment" },
  { id: "your-content", label: "Your content and rights" },
  { id: "acceptable-use", label: "Acceptable use" },
  { id: "ai-output", label: "AI output" },
  { id: "availability", label: "Availability and changes" },
  { id: "our-ip", label: "Our intellectual property" },
  { id: "termination", label: "Suspension and termination" },
  { id: "warranties", label: "Disclaimers" },
  { id: "liability", label: "Limitation of liability" },
  { id: "consumer-rights", label: "Consumer rights" },
  { id: "law", label: "Governing law" },
  { id: "contact", label: "Contact" },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms of Service"
        lede="These terms cover what Zybble provides, what you agree to when you use it, how credits work, who owns what, and where the limits of our responsibility sit."
      />

      <ProsePage aside={<LegalToc items={SECTIONS} />}>
        <LegalReviewNotice />
        <LegalMeta updated="1 December 2026" version="1.0 (draft)" />

        <h2 id="agreement">The agreement</h2>
        <p>
          These terms form a contract between you and the company operating
          Zybble (to be named here before publication). By creating an account,
          buying credits or using the service, you agree to them. If you are
          agreeing on behalf of an organisation, you confirm you have authority
          to bind it.
        </p>
        <p>
          Our{" "}
          <Link href="/privacy" className="zy-link">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/refund-policy" className="zy-link">
            Refund Policy
          </Link>{" "}
          form part of this agreement.
        </p>

        <h2 id="eligibility">Eligibility and accounts</h2>
        <p>
          You must be at least 16 years old, or the age of digital consent where
          you live if that is higher, to use Zybble. You are responsible for the
          accuracy of your account details, for keeping your credentials
          secure, and for everything done through your account. Tell us promptly
          if you believe someone else has access to it.
        </p>

        <h2 id="service">What the service is</h2>
        <p>
          Zybble processes long-form video you upload and produces short-form
          clips from it, with automatically generated captions and the supported
          reframing and export options. It does not publish, schedule or
          distribute anything to any platform on your behalf.
        </p>
        <p>
          The number and quality of clips produced from any recording depends on
          the recording itself. Zybble does not guarantee a particular number of
          clips, a particular level of quality, or any outcome in views,
          engagement, followers or revenue.
        </p>

        <h2 id="credits">Credits and payment</h2>
        <ul>
          <li>
            Zybble is sold as one-time credit packs. There is no subscription,
            no recurring charge and no automatic renewal.
          </li>
          <li>
            Every pack unlocks the same features. Packs differ only in the
            number of credits and the effective price per credit.
          </li>
          <li>
            Credits are consumed by processing. The credit cost of a job is
            shown before you confirm it.
          </li>
          <li>
            Credits have no cash value, cannot be exchanged for money and
            cannot be transferred between accounts. Any validity period that
            applies to a pack is stated at the point of purchase.
          </li>
          <li>
            Where a generation fails because of a fault on our side, the credits
            it consumed are returned to your balance.
          </li>
          <li>
            Prices are shown in US dollars unless stated otherwise and may
            exclude tax, which is added at checkout where applicable. Payment is
            handled by our payment processor; we do not store card details.
          </li>
          <li>
            We may change the price of future credit packs. A change never
            affects credits you have already bought.
          </li>
        </ul>

        <h2 id="your-content">Your content and rights</h2>
        <p>
          You keep ownership of everything you upload and of the clips Zybble
          produces from it. You grant us a limited licence to store, process,
          transcode and display that content strictly for the purpose of
          operating the service for you — and for no other purpose.
        </p>
        <p>
          You are responsible for having the rights to the material you upload.
          By uploading, you confirm you own it or have permission to use it,
          including permission from anyone identifiable in the footage where the
          law requires it. You must not upload material that infringes someone
          else&apos;s copyright, trade mark, privacy or publicity rights.
        </p>

        <h2 id="acceptable-use">Acceptable use</h2>
        <p>You agree not to use Zybble to:</p>
        <ul>
          <li>
            process material you do not have the rights to, or that infringes
            anyone&apos;s intellectual property or privacy;
          </li>
          <li>
            create or distribute content that is unlawful, that sexualises
            minors, that incites violence or hatred, or that harasses a person;
          </li>
          <li>
            produce deceptive synthetic media of a real person presented as
            genuine;
          </li>
          <li>
            attempt to reverse-engineer, scrape, overload, probe or circumvent
            any part of the service or its limits;
          </li>
          <li>
            resell or white-label Zybble&apos;s processing as your own service
            without a written agreement with us.
          </li>
        </ul>

        <h2 id="ai-output">AI output</h2>
        <p>
          Clips, transcripts and captions are produced by automated systems.
          Automated transcription makes mistakes, particularly with names,
          jargon, accents and crosstalk, and highlight selection is a judgment
          made by a model rather than a person. Review output before you publish
          it. You remain responsible for what you post.
        </p>

        <h2 id="availability">Availability and changes</h2>
        <p>
          We aim to keep Zybble available and working, but we do not promise
          uninterrupted service. We may change, add or remove features. Where a
          change materially reduces a capability you have already paid credits
          to use, we will tell you and act reasonably about the credits
          affected.
        </p>

        <h2 id="our-ip">Our intellectual property</h2>
        <p>
          Zybble&apos;s software, brand, interface and documentation belong to
          us and our licensors. Nothing in these terms transfers them to you.
          You may use the service as these terms allow and nothing further.
        </p>

        <h2 id="termination">Suspension and termination</h2>
        <p>
          You can stop using Zybble and close your account at any time. We may
          suspend or close an account that breaches these terms, that is used
          unlawfully, or that puts the service or other customers at risk. Where
          we do this and you have not breached these terms, we will refund the
          value of unused credits.
        </p>

        <h2 id="warranties">Disclaimers</h2>
        <p>
          Except for the guarantees that cannot be excluded under the law that
          applies to you, the service is provided &ldquo;as is&rdquo; and we
          make no other warranties, express or implied, including fitness for a
          particular purpose or that output will meet your expectations.
        </p>

        <h2 id="liability">Limitation of liability</h2>
        <p>
          To the extent the law allows, we are not liable for indirect or
          consequential loss, lost profits, lost revenue, lost audience, or loss
          of data where you have not kept your own copies of source footage. Our
          total liability arising out of or relating to the service is limited
          to the amount you paid us in the twelve months before the event giving
          rise to the claim.
        </p>
        <p>
          Nothing in these terms limits liability for death or personal injury
          caused by negligence, for fraud, or for anything else that cannot be
          limited by law.
        </p>

        <h2 id="consumer-rights">Consumer rights</h2>
        <p>
          If you use Zybble as a consumer, you have rights under the consumer
          law of the country you live in. Nothing in these terms removes or
          limits those rights. Where a term here conflicts with a mandatory
          consumer protection that applies to you, that protection wins and the
          rest of these terms continue to apply.
        </p>

        <h2 id="law">Governing law</h2>
        <p>
          The governing law and the courts with jurisdiction are to be completed
          before publication, together with the operating entity. Whichever is
          chosen, a consumer keeps the right to bring proceedings in their own
          country where local law gives them that right.
        </p>

        <h2 id="contact">Contact</h2>
        <p>
          Questions about these terms go to{" "}
          <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
            {SITE.supportEmail}
          </a>{" "}
          or through the{" "}
          <Link href="/contact" className="zy-link">
            contact page
          </Link>
          .
        </p>
      </ProsePage>
    </>
  );
}
