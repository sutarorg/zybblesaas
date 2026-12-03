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
  title: "Privacy Policy",
  description:
    "Read how Zybble collects, processes, stores and protects account information, uploaded videos, generated clips and personal data.",
  keywords:
    "Zybble privacy policy, data protection, personal data privacy, video upload privacy",
  path: "/privacy",
});

const BLOCKS: Block[] = [
  {
    type: "h2",
    id: "scope",
    text: "What this policy covers",
  },
  {
    type: "p",
    text: `This policy describes how ${SITE.name} handles personal data when you use this website and the ${SITE.name} application. It is written to match what the product actually does, so it is specific about file handling, retention and the third parties involved.`,
  },
  {
    type: "p",
    text: `Questions about this policy, and requests to exercise your rights, go to [${SITE.supportEmail}](/contact). The legal entity that operates ${SITE.name}, and its registered address, must be added here before the service is offered commercially.`,
  },
  {
    type: "h2",
    id: "data-we-collect",
    text: "What we collect",
  },
  {
    type: "h3",
    text: "Account data",
  },
  {
    type: "p",
    text: "Your email address, and the password you choose. Passwords are handled by our authentication provider and are never stored in a form we can read. We also store your account's credit balance and its history.",
  },
  {
    type: "h3",
    text: "Content you upload",
  },
  {
    type: "p",
    text: "The source videos you upload or import by link, and everything generated from them: the clips, their poster images and their caption files. This is the data the service exists to process.",
  },
  {
    type: "h3",
    text: "Job data",
  },
  {
    type: "p",
    text: "For each job: the settings you chose, the length of the source, the credits reserved and settled, the job's status, and any error returned by the processing service.",
  },
  {
    type: "h3",
    text: "Purchase data",
  },
  {
    type: "p",
    text: "Which credit pack you bought, the amount, the currency, the status of the payment and the payment provider's reference. Card details are entered on the payment provider's checkout and are not stored by Zybble.",
  },
  {
    type: "h3",
    text: "Messages you send",
  },
  {
    type: "p",
    text: "When you use the contact form or email support: your name, email address, subject and message, together with the IP address and browser identifier the request came from, so abuse can be investigated.",
  },
  {
    type: "h3",
    text: "Technical data",
  },
  {
    type: "p",
    text: "Server logs containing IP addresses, browser identifiers, requested paths and timestamps. These are needed to run and secure the service.",
  },
  {
    type: "callout",
    title: "What we do not collect",
    text: "We do not collect data from your social accounts, because Zybble never connects to them. We do not use advertising trackers, and we do not build profiles of you for marketing.",
  },
  {
    type: "h2",
    id: "why",
    text: "Why we process it",
  },
  {
    type: "table",
    caption: "Purposes and legal bases",
    columns: ["Purpose", "Data", "Legal basis (where the GDPR applies)"],
    rows: [
      ["Running the service: storing, processing and returning your clips", "Account, content, job data", "Performance of a contract"],
      ["Taking payment and keeping purchase records", "Account, purchase data", "Contract; legal obligation for tax and accounting"],
      ["Answering support messages", "Account, messages", "Legitimate interest; contract where the message is about your account"],
      ["Preventing abuse and securing the service", "Technical data, messages", "Legitimate interest"],
      ["Meeting legal obligations", "Whatever the obligation requires", "Legal obligation"],
    ],
  },
  {
    type: "h2",
    id: "processors",
    text: "Who processes it",
  },
  {
    type: "p",
    text: "We use a small number of service providers. Each one processes data only for the purpose described here.",
  },
  {
    type: "table",
    caption: "Service providers and their role",
    columns: ["Provider", "Role", "What it handles"],
    rows: [
      ["Supabase", "Authentication and database", "Your account, credit ledger, job records"],
      ["Cloudflare R2", "File storage", "Uploaded sources, generated clips, poster images, caption files"],
      ["ClipSDK", "Video processing", "The source video and the rendered clips while a job runs"],
      ["Dodo Payments", "Payments", "Checkout, card details, payment confirmation"],
      ["Resend", "Email delivery", "Support notifications and account emails"],
      ["Vercel", "Application hosting", "Requests to the website and application, server logs"],
    ],
  },
  {
    type: "p",
    text: "We do not sell your data. We do not use your uploads to train models that serve other customers.",
  },
  {
    type: "h2",
    id: "retention",
    text: "How long we keep it",
  },
  {
    type: "ul",
    items: [
      "**Source videos and clips.** Kept in Zybble's storage for as long as you need them to run the service and download your results. You can delete a project and its files from your account.",
      "**The processing provider's copy.** ClipSDK keeps the source and the rendered clips for seven days, then deletes them.",
      "**Purchase records.** Kept for as long as tax and accounting law requires.",
      "**Support messages.** Kept for as long as needed to answer you and to keep a record of the conversation.",
      "**Server logs.** Rotated on a short cycle and not kept indefinitely.",
    ],
  },
  {
    type: "callout",
    title: "To be confirmed before launch",
    text: "A fixed maximum retention period for sources and clips in Zybble's own storage has not been set. The owner must choose one and state it here, with the deletion schedule that enforces it.",
  },
  {
    type: "h2",
    id: "cookies",
    text: "Cookies",
  },
  {
    type: "p",
    text: "This site uses no advertising cookies, no third-party analytics and no cross-site trackers. The only cookies set are those needed to keep you signed in to the application and to protect forms against abuse.",
  },
  {
    type: "p",
    text: "Because there is nothing to consent to, no consent banner is shown, and the “Cookie preferences” link in the footer points here. If analytics or advertising cookies are ever added, this section will be updated and consent will be requested where the law requires it.",
  },
  {
    type: "h2",
    id: "rights",
    text: "Your rights",
  },
  {
    type: "p",
    text: "Depending on where you live, you may have the right to:",
  },
  {
    type: "ul",
    items: [
      "Get a copy of the personal data we hold about you.",
      "Have inaccurate data corrected.",
      "Have your data deleted, including your uploaded videos and clips.",
      "Receive your data in a portable format.",
      "Object to processing based on legitimate interest.",
      "Ask us to restrict processing while a dispute is resolved.",
    ],
  },
  {
    type: "p",
    text: `To exercise any of these, write to [${SITE.supportEmail}](/contact) from the address on the account. You also have the right to complain to the data protection authority in your country.`,
  },
  {
    type: "h2",
    id: "transfers",
    text: "Where your data is processed",
  },
  {
    type: "p",
    text: "The providers listed above operate in several countries, so your data may be processed outside the country you are in. Where that happens, the transfer relies on the safeguards the provider offers, such as standard contractual clauses or an adequacy decision. The owner should confirm the exact regions in use before launch and state them here.",
  },
  {
    type: "h2",
    id: "security",
    text: "How it is protected",
  },
  {
    type: "ul",
    items: [
      "Traffic is encrypted in transit.",
      "Files in storage are private and are not served from public URLs; download links are short-lived.",
      "Database access is restricted by row-level rules, so one account cannot read another's records.",
      "Credits and payments are reconciled against signed webhooks from the payment provider, not against a browser redirect.",
    ],
  },
  {
    type: "p",
    text: "No system is perfectly secure. If you believe an account has been compromised, change the password and contact us.",
  },
  {
    type: "h2",
    id: "children",
    text: "Children",
  },
  {
    type: "p",
    text: "Zybble is not directed at children, and we do not knowingly collect data from anyone under the age at which they can consent to the processing in their country. If you believe a child has provided us with data, contact us and it will be deleted.",
  },
  {
    type: "h2",
    id: "changes",
    text: "Changes to this policy",
  },
  {
    type: "p",
    text: "When this policy changes, the date at the top is updated. A material change — a new category of data, a new processor, a different retention period — will be announced in the application or by email rather than only posted here.",
  },
  {
    type: "h2",
    id: "contact",
    text: "Contact",
  },
  {
    type: "p",
    text: `Write to [${SITE.supportEmail}](/contact). For a subject-access request, use the email address on the account so we can find your records.`,
  },
];

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy" },
          ]),
        ])}
      />

      <LegalDocument
        eyebrow="Legal"
        title="Privacy Policy"
        lede="What Zybble collects, why, who processes it, how long it is kept, and how to exercise your rights."
        updated="3 December 2026"
        draftNote="This is a working draft published so the product's data handling is documented. It has not been reviewed by a lawyer, it is not legal advice, and the items marked “to be confirmed” must be settled before the service is offered commercially."
        blocks={BLOCKS}
        art={<DocumentIllustration />}
        aside={
          <Tile>
            <p className="text-sm font-semibold text-ink">The short version</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-body">
              <li>Your uploads are used to make your clips.</li>
              <li>They are not sold and not used to train models for others.</li>
              <li>Zybble never connects to your social accounts.</li>
              <li>You can delete a project and its files.</li>
            </ul>
          </Tile>
        }
      />
    </>
  );
}
