import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/content/site";
import type { Block } from "@/content/articles/types";
import { LegalDocument } from "@/components/site/LegalDocument";
import { Marks, Sheet } from "@/components/site/primitives";

export const metadata: Metadata = pageMetadata({
  title: "ZYBBLE Terms of Service",
  description:
    "Review the terms governing Zybble accounts, video uploads, AI processing, credit usage, generated content, payments and service responsibilities.",
  keywords:
    "Zybble terms, terms and conditions, user agreement, service conditions",
  path: "/terms",
});

const BLOCKS: Block[] = [
  {
    type: "h2",
    id: "acceptance",
    text: "Agreement to these terms",
  },
  {
    type: "p",
    text: `By creating an account or using ${SITE.name}, you agree to these terms. If you are using the service for a company, you are agreeing on its behalf and confirm you have authority to do so. If you do not agree, do not use the service.`,
  },
  {
    type: "h2",
    id: "service",
    text: "What the service does",
  },
  {
    type: "p",
    text: "Zybble is a web application that takes a long video you provide and produces short clips from it: it transcribes the speech, selects passages, cuts them, reframes them to an aspect ratio you choose, adds captions and returns files for download.",
  },
  {
    type: "p",
    text: "Zybble is not a video editor, not a social media scheduler and not a publishing tool. It does not post content anywhere, and it does not connect to any social account. The features available at any time are those described in the application; see [Features](/features) for the current list and its limits.",
  },
  {
    type: "h2",
    id: "accounts",
    text: "Accounts",
  },
  {
    type: "ul",
    items: [
      "You must be old enough to enter into a contract where you live, and you must not be barred from receiving the service under applicable law.",
      "Give accurate information and keep it up to date.",
      "Keep your password to yourself. There are no shared or team accounts; anyone with your password has your account.",
      "Tell us promptly if you think your account has been accessed without your permission.",
    ],
  },
  {
    type: "h2",
    id: "your-content",
    text: "Your content",
  },
  {
    type: "p",
    text: "You keep all rights in the videos you upload and in the clips generated from them. You grant us a limited licence to host, copy, transcribe, process and display that content only as needed to run the service for you — for example, to produce your clips and to let you download them.",
  },
  {
    type: "p",
    text: "That licence ends when the content is deleted from the service. It does not include the right to use your content to train models that serve other customers, and we do not do that.",
  },
  {
    type: "h3",
    text: "What you promise about your content",
  },
  {
    type: "ul",
    items: [
      "You own it, or you have permission or a licence to use it and to make derivative works from it.",
      "It does not infringe anyone's copyright, trademark, privacy or other rights.",
      "It does not contain anything unlawful, including child sexual abuse material, credible threats, or content that is defamatory or deceptive.",
      "If it shows other people, you have whatever consent or legal basis is needed to process their voices and images in this way.",
    ],
  },
  {
    type: "callout",
    title: "A public link is not permission",
    text: "Importing a video by link does not make it yours to use. You are responsible for having the right to process whatever you upload, and we may remove content or suspend an account where we reasonably believe that right does not exist.",
  },
  {
    type: "h2",
    id: "acceptable-use",
    text: "Acceptable use",
  },
  {
    type: "ul",
    items: [
      "Do not use the service to break the law, to harass anyone, or to create or spread deceptive content.",
      "Do not try to access other people's accounts, jobs or files, or to bypass the limits of your account.",
      "Do not upload malware, or use the service to distribute it.",
      "Do not scrape, reverse engineer or overload the service, and do not resell access to it.",
      "Do not present Zybble's output as having been produced by a person when that matters, or in a way that misleads an audience about what was said.",
    ],
  },
  {
    type: "h2",
    id: "credits",
    text: "Credits, payments and refunds",
  },
  {
    type: "ul",
    items: [
      "The service is paid for with credit packs bought once. There is no subscription and no automatic renewal.",
      "Prices are shown in US dollars before purchase. Taxes may be added by the payment provider depending on where you are.",
      "One credit covers one started minute of source video, with a minimum of one credit per job. A job costs the greater of its source minutes and the total minutes of the clips it returns. For a source above 1920×1080, above 60 frames per second or at a high bitrate, clip minutes are charged at a higher rate.",
      "The estimated cost of a job is shown before you confirm it, together with the credits reserved for it. A job cannot charge more than the amount reserved, and credits reserved beyond what the job used are released.",
      "Credits do not expire. If that ever changes, it will be stated at the point of purchase and will not apply to credits you already hold.",
      "A job that fails, is cancelled, or returns no clips releases the credits it reserved.",
    ],
  },
  {
    type: "p",
    text: "Refunds are governed by the [Refund Policy](/refund-policy), which also explains the rights you have under consumer law.",
  },
  {
    type: "h2",
    id: "availability",
    text: "Availability and changes",
  },
  {
    type: "p",
    text: "We aim to keep the service available, but we do not promise uninterrupted access or any particular uptime. The service depends on third parties, including the video processing provider; a job may be delayed or fail for reasons outside our control.",
  },
  {
    type: "p",
    text: "We may change the features, limits and prices of the service. A price change applies only to purchases made after it takes effect. We may stop offering the service, in which case we will give reasonable notice and a way to download your files.",
  },
  {
    type: "h2",
    id: "output",
    text: "About the output",
  },
  {
    type: "p",
    text: "Clips are produced by automated processing. They may be inaccurate, poorly framed, badly cut or wrongly captioned. You are responsible for reviewing every clip before you use it, and for anything you publish.",
  },
  {
    type: "p",
    text: "We do not promise any result from using the service: no number of clips, no views, no engagement, no revenue. Short-form platforms change their rules and algorithms without notice, and it is your responsibility to comply with the terms of any platform you post to.",
  },
  {
    type: "h2",
    id: "ip",
    text: "Our intellectual property",
  },
  {
    type: "p",
    text: `The ${SITE.name} name, logo, interface and software belong to us or our licensors. These terms give you no right to use them except as needed to use the service. You may not copy the interface or present yourself as ${SITE.name}.`,
  },
  {
    type: "h2",
    id: "liability",
    text: "Disclaimers and limitation of liability",
  },
  {
    type: "p",
    text: "The service is provided “as is” and “as available”. To the fullest extent the law allows, we exclude all implied warranties, including fitness for a particular purpose and non-infringement.",
  },
  {
    type: "p",
    text: "To the fullest extent the law allows, we are not liable for indirect, incidental, special or consequential loss, or for lost profits, lost revenue, lost data or lost opportunity. Where liability cannot be excluded, it is limited to the amount you paid us in the twelve months before the event that gave rise to the claim.",
  },
  {
    type: "callout",
    title: "To be confirmed before launch",
    text: "The liability cap, the exclusions above and the governing-law clause must be reviewed by a lawyer for the jurisdictions the service is offered in. Nothing in these terms excludes liability that cannot lawfully be excluded, such as for death or personal injury caused by negligence, or for fraud.",
  },
  {
    type: "h2",
    id: "indemnity",
    text: "Indemnity",
  },
  {
    type: "p",
    text: "If a third party brings a claim against us because of content you uploaded or something you did with the service, you agree to cover our reasonable costs of defending it, to the extent the law allows. We will tell you promptly and let you take part in the defence.",
  },
  {
    type: "h2",
    id: "termination",
    text: "Ending the relationship",
  },
  {
    type: "p",
    text: "You can stop using the service and delete your account at any time. We may suspend or close an account that breaks these terms, that is being used unlawfully, or that threatens the security or stability of the service. Where we can, we will tell you why and give you a chance to fix it.",
  },
  {
    type: "p",
    text: "Sections that by their nature should survive — content ownership, disclaimers, liability, indemnity, governing law — survive the end of the agreement.",
  },
  {
    type: "h2",
    id: "law",
    text: "Governing law and disputes",
  },
  {
    type: "p",
    text: "The governing law and the courts that have jurisdiction must be specified here before the service is offered commercially. If you are a consumer, this does not take away the protection of the mandatory law of the country you live in.",
  },
  {
    type: "h2",
    id: "changes",
    text: "Changes to these terms",
  },
  {
    type: "p",
    text: "We may update these terms. When we do, the date at the top changes, and a material change will be announced in the application or by email. Continuing to use the service after a change means you accept the updated terms.",
  },
  {
    type: "h2",
    id: "contact",
    text: "Contact",
  },
  {
    type: "p",
    text: `Questions about these terms go to [${SITE.supportEmail}](/contact).`,
  },
];

const IN_PLAIN_WORDS = [
  "Your videos stay yours.",
  "You need the right to use what you upload.",
  "Review every clip before you post it.",
  "Credits are bought once and do not expire.",
];

const OTHER_DOCUMENTS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/refund-policy" },
];

export default function TermsPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Terms of Service", path: "/terms" },
          ]),
        ])}
      />

      <LegalDocument
        eyebrow="Legal"
        title="Terms of Service"
        lede="What the service does, what you promise about the content you upload, how credits and payments work, and the limits of what we promise in return."
        updated="3 December 2026"
        blocks={BLOCKS}
        numbered
        intro={
          <Sheet tone="surface" className="max-w-[46rem]">
            <h2 className="text-lg font-semibold text-ink">In plain words</h2>
            <Marks className="mt-4" items={IN_PLAIN_WORDS} />
          </Sheet>
        }
        related={OTHER_DOCUMENTS}
      />
    </>
  );
}
