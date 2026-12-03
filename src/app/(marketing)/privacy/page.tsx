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
  title: "Privacy Policy",
  description:
    "What Zybble collects, why, how long uploaded video is kept, who processes it, and the rights you have over your data.",
  path: "/privacy",
  ogType: "article",
});

const SECTIONS = [
  { id: "who-we-are", label: "Who we are" },
  { id: "what-we-collect", label: "What we collect" },
  { id: "your-video", label: "Your video and audio" },
  { id: "why-we-process", label: "Why we process it" },
  { id: "ai-processing", label: "AI processing and training" },
  { id: "retention", label: "How long we keep things" },
  { id: "sharing", label: "Who else sees your data" },
  { id: "transfers", label: "International transfers" },
  { id: "your-rights", label: "Your rights" },
  { id: "security", label: "Security" },
  { id: "children", label: "Children" },
  { id: "cookies", label: "Cookies" },
  { id: "changes", label: "Changes to this policy" },
  { id: "contact", label: "Contact" },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        lede="This policy explains what Zybble collects when you use the service, what happens to the video you upload, how long it is kept, and what you can ask us to do with it."
      />

      <ProsePage aside={<LegalToc items={SECTIONS} />}>
        <LegalReviewNotice />
        <LegalMeta updated="1 December 2026" version="1.0 (draft)" />

        <h2 id="who-we-are">Who we are</h2>
        <p>
          Zybble is a video repurposing service that turns long-form recordings
          into short-form clips. In this policy, &ldquo;Zybble&rdquo;,
          &ldquo;we&rdquo; and &ldquo;us&rdquo; mean the company operating the
          service, and &ldquo;you&rdquo; means the person or organisation using
          it.
        </p>
        <p>
          <strong>Operating entity:</strong> to be completed before publication
          with the registered company name, company number, registered address
          and, where one is required, the data protection officer or EU/UK
          representative. Where this policy refers to the &ldquo;controller&rdquo;
          of your personal data, it means that entity.
        </p>

        <h2 id="what-we-collect">What we collect</h2>
        <p>We collect the following, and nothing we do not need:</p>
        <ul>
          <li>
            <strong>Account data</strong> — the email address you sign up with,
            your display name if you set one, and authentication records such as
            password hashes or the identifier from a third-party sign-in
            provider.
          </li>
          <li>
            <strong>Content you upload</strong> — the video and audio files you
            submit for processing, along with filenames and technical metadata
            such as duration, resolution and format.
          </li>
          <li>
            <strong>Derived content</strong> — transcripts, caption files, clip
            files and the timing data produced while processing your upload.
          </li>
          <li>
            <strong>Billing data</strong> — a record of credit purchases, the
            credits added and consumed, and the receipt or transaction
            reference. Card details are handled by our payment processor and are
            not stored by Zybble.
          </li>
          <li>
            <strong>Service logs</strong> — IP address, browser and device type,
            timestamps, pages requested and error traces, kept to run and secure
            the service.
          </li>
        </ul>

        <h2 id="your-video">Your video and audio</h2>
        <p>
          The files you upload are the most sensitive thing you give us, so they
          get their own section. Uploaded video and audio are used to produce
          your clips and for nothing else. Specifically:
        </p>
        <ul>
          <li>We do not sell your footage, or any part of it, to anyone.</li>
          <li>
            We do not make your footage public, and we do not use it in Zybble
            marketing, on this website or anywhere else, unless you have given
            us written permission for that specific use.
          </li>
          <li>
            Access by our staff is restricted to what is needed to operate the
            service and to investigate a fault you have reported.
          </li>
        </ul>

        <h2 id="why-we-process">Why we process it</h2>
        <p>
          Where data protection law requires a lawful basis, ours are: performing
          the contract with you (processing your uploads, producing clips,
          running your account and credit balance); our legitimate interests
          (keeping the service secure, preventing abuse, fixing faults and
          understanding aggregate usage); complying with legal obligations
          (including tax and accounting records for purchases); and consent,
          where we ask for it separately — for example before using anything of
          yours in marketing.
        </p>

        <h2 id="ai-processing">AI processing and training</h2>
        <p>
          Producing clips involves automated processing: transcription of the
          audio, scoring of the recording to identify candidate highlights,
          cutting, reframing and caption generation. Some of this runs through
          third-party processing providers under contract.
        </p>
        <p>
          <strong>
            We do not use your uploads to train models that serve other
            customers.
          </strong>{" "}
          Where a processing provider is used, we contract for the same
          restriction. If that ever changes, it would be an opt-in choice
          presented to you, not a silent update to this page.
        </p>
        <p>
          Automated processing decides which moments are proposed as clips. It
          does not produce legal or similarly significant effects for you, and
          you always choose which clips to keep and download.
        </p>

        <h2 id="retention">How long we keep things</h2>
        <ul>
          <li>
            <strong>Uploads and generated clips</strong> — kept while your
            project exists so you can download results. Deleting a project
            removes its files from active storage, and they are purged from
            backups on our standard backup rotation.
          </li>
          <li>
            <strong>Account data</strong> — kept while your account is open.
            Close your account and we delete or anonymise it, except where we
            must keep records for legal reasons.
          </li>
          <li>
            <strong>Billing records</strong> — kept for the period required by
            tax and accounting law in the jurisdictions we operate in.
          </li>
          <li>
            <strong>Service logs</strong> — kept for a limited operational
            period and then deleted or aggregated.
          </li>
        </ul>
        <p>
          The exact retention periods are confirmed on the owner review of this
          document and will be stated here as concrete numbers rather than
          descriptions.
        </p>

        <h2 id="sharing">Who else sees your data</h2>
        <p>
          We share data only with processors that are necessary to run Zybble,
          each under a written data processing agreement: cloud hosting and
          storage, media and AI processing providers, a payment processor,
          transactional email delivery, and error and performance monitoring.
          The current list of sub-processors is completed before publication and
          kept up to date on this page.
        </p>
        <p>
          We also disclose data where we are legally required to, and we may
          transfer data as part of a merger or acquisition — in which case you
          would be told before your data became subject to a different policy.
        </p>

        <h2 id="transfers">International transfers</h2>
        <p>
          Our providers may process data outside the country you are in. Where
          personal data leaves the UK or EEA, we rely on an adequacy decision
          where one exists, or on Standard Contractual Clauses together with any
          additional safeguards required. You can ask us which mechanism applies
          to a particular provider.
        </p>

        <h2 id="your-rights">Your rights</h2>
        <p>
          Depending on where you live, you may have the right to access a copy
          of your personal data; to correct it; to have it deleted; to restrict
          or object to how we process it; to receive it in a portable format; to
          withdraw consent where processing is based on consent; and to complain
          to your data protection authority.
        </p>
        <p>
          Residents of California and other US states with comparable laws have
          rights to know, delete, correct and to opt out of &ldquo;sale&rdquo; or
          &ldquo;sharing&rdquo; of personal information. Zybble does not sell or
          share personal information as those terms are defined, and we do not
          discriminate against anyone for exercising a privacy right.
        </p>
        <p>
          To exercise any of these, use the{" "}
          <Link href="/contact" className="zy-link">
            contact form
          </Link>{" "}
          or email{" "}
          <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
            {SITE.supportEmail}
          </a>
          . We respond within the period the applicable law allows, and we will
          tell you if we need to verify your identity first.
        </p>

        <h2 id="security">Security</h2>
        <p>
          We use encryption in transit, access controls scoped to the smallest
          set of people who need them, and separation between customer
          workspaces. No service can promise perfect security, and we will not
          pretend otherwise. If a breach affects your personal data and the law
          requires notification, we will notify you and the relevant authority
          within the required timeframe.
        </p>

        <h2 id="children">Children</h2>
        <p>
          Zybble is not intended for children. We do not knowingly collect
          personal data from anyone under 16. If you believe a child has given
          us personal data, contact us and we will delete it.
        </p>

        <h2 id="cookies">Cookies</h2>
        <p>
          This website uses the cookies and local storage necessary to run it —
          keeping you signed in, remembering preferences and securing form
          submissions. Where we add analytics or any non-essential cookie, we
          will ask for consent first in jurisdictions that require it, and this
          section will list each cookie, its purpose and its lifetime.
        </p>

        <h2 id="changes">Changes to this policy</h2>
        <p>
          When this policy changes we update the version and date at the top. If
          a change materially affects how we handle your data, we will tell you
          by email or in the product before it takes effect, rather than relying
          on you noticing a new date.
        </p>

        <h2 id="contact">Contact</h2>
        <p>
          Questions about this policy, or about anything we hold, go to{" "}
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
