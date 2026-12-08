import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/content/site";
import { CREDIT_PACKS } from "@/content/pricing";
import { ContactForm } from "@/components/pages/ContactForm";
import {
  Accordion,
  Callout,
  CardGrid,
  CtaBand,
  IconBadge,
  PageHero,
  Section,
  Tile,
} from "@/components/pages/kit";
import { SupportIllustration } from "@/components/pages/illustrations";
import { Help, LifeBuoy, Mail, Receipt, ShieldCheck } from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "Contact ZYBBLE — Support, Billing and Questions",
  description:
    "Contact the Zybble team for assistance with video uploads, credit packs, AI clip generation, exports, account questions and billing enquiries.",
  keywords:
    "contact Zybble, Zybble support, video software support, billing assistance",
  path: "/contact",
});

const TOPICS = [
  {
    icon: <LifeBuoy className="size-5" />,
    title: "A job that did not work",
    body: "Tell us what you uploaded, the settings you chose, and what came back. If a job failed, the credits it held are released automatically — tell us if that did not happen.",
  },
  {
    icon: <Receipt className="size-5" />,
    title: "Credits and billing",
    body: "A duplicate charge, a billing error or a balance that looks wrong. Include the email address on the account and the date of the purchase; do not send card details.",
  },
  {
    icon: <Help className="size-5" />,
    title: "A question about the product",
    body: "Whether a recording is suitable, which settings fit a particular format, or whether something is supported. The answer is usually more useful with a description of the source.",
  },
  {
    icon: <ShieldCheck className="size-5" />,
    title: "Procurement or security review",
    body: "We answer questionnaires with what we can confirm and say plainly what we do not publish. Start with the Privacy Policy and Terms, then ask.",
  },
];

const FAQ = [
  {
    question: "How quickly will you reply?",
    answer:
      "We read every message and answer in the order they arrive. We do not publish a response-time promise, because we would rather give a correct answer than a fast one.",
  },
  {
    question: "Do I need an account to write to you?",
    answer:
      "No. If you have one, use the email address on the account so we can find your jobs and your balance.",
  },
  {
    question: "Can I ask about a recording before I upload it?",
    answer:
      "Yes. Describe the format, the length and roughly how it was shot. We can tell you whether it is the kind of recording Zybble handles well before you spend credits on it.",
  },
  {
    question: "Where do I send a refund request?",
    answer:
      "Here, with the subject “Credits or billing”. The Refund Policy page sets out what is and is not refundable before you write.",
  },
];

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Contact" },
        ]}
        eyebrow="Contact"
        title="Tell us what happened."
        accent="We will tell you what we can do."
        lede="One place for every kind of message: a job that failed, a billing problem, a question about whether your recording will work, or a review your organisation needs."
        aside={<SupportIllustration />}
      />

      <Section
        id="write"
        eyebrow="Write to us"
        title="The form."
        lede="The more specific the message, the more likely the first reply is the answer."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-5">
          {/* The form is static, but a pack button can arrive with
              `?intent=purchase`, so the query is read inside this boundary
              rather than at the top of the page. */}
          <Suspense fallback={<div className="h-[44rem] rounded-tile bg-surface" aria-hidden="true" />}>
            <PurchaseAwareForm searchParams={searchParams} />
          </Suspense>
          <div className="flex flex-col gap-4">
            <Tile>
              <IconBadge>
                <Mail className="size-5" />
              </IconBadge>
              <h3 className="mt-5 text-xl text-ink">Direct email</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                If you would rather skip the form, write to{" "}
                <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
                  {SITE.supportEmail}
                </a>
                . The form simply helps you include the things we will ask for
                anyway.
              </p>
            </Tile>
            <Tile>
              <h3 className="text-xl text-ink">What helps most</h3>
              <ul className="mt-4 flex flex-col gap-3 text-base leading-relaxed text-body">
                <li>The email address on the account, if you have one.</li>
                <li>What you uploaded: format, length, roughly how it was recorded.</li>
                <li>The settings you chose, if you remember them.</li>
                <li>What you expected, and what happened instead.</li>
                <li>A screenshot, if the problem is on a screen.</li>
              </ul>
            </Tile>
            <Tile tone="violet">
              <h3 className="text-xl text-ink">Before you write</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                The{" "}
                <Link href="/help-center" className="zy-link">
                  Help Center
                </Link>{" "}
                has step-by-step fixes for the problems that come up most often,
                and the answers there are the same ones we would give you here.
              </p>
            </Tile>
          </div>
        </div>
      </Section>

      <Section
        id="support"
        eyebrow="Support"
        title="What we can help with."
        lede="Four kinds of message, and what each one needs from you."
      >
        <CardGrid columns={2}>
          {TOPICS.map((topic) => (
            <Tile key={topic.title} className="flex gap-4">
              <IconBadge>{topic.icon}</IconBadge>
              <div>
                <h3 className="text-xl text-ink">{topic.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-body">{topic.body}</p>
              </div>
            </Tile>
          ))}
        </CardGrid>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions about contacting us.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <CtaBand
        eyebrow="Not ready to write?"
        title="The answers may already"
        accent="be written down."
        body="The Help Center covers uploads, credits, downloads and the limits of the tool. The blog goes deeper on how to get better clips from a recording."
        primary={{ label: "Open the Help Center", href: "/help-center" }}
        secondary={{ label: "Read the blog", href: "/blog" }}
      />
    </>
  );
}

/**
 * The form, with the purchase intent honoured.
 *
 * A pack button used to point here, before checkout was connected. A link
 * saved from back then still arrives with `?intent=purchase&pack=<id>`, so
 * the page says where a pack is bought now and keeps the form for a question
 * about a payment.
 */
async function PurchaseAwareForm({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const intent = typeof params.intent === "string" ? params.intent : "";
  const packId = typeof params.pack === "string" ? params.pack : "";
  if (intent !== "purchase") return <ContactForm />;

  const pack = CREDIT_PACKS.find((entry) => entry.id === packId);
  const subject = pack
    ? `Question about the ${pack.name} pack (${pack.credits} credits, $${pack.priceUsd})`
    : "Question about a credit pack";

  return (
    <div className="flex flex-col gap-4">
      <Callout title="Credit packs are bought on the pricing page">
        <p>
          Sign in there and choose a pack: checkout opens with our payment
          provider, and credits are added as soon as the payment is confirmed.{" "}
          <Link href="/pricing">Go to the pricing page</Link>.
          {pack
            ? ` You were looking at the ${pack.name} pack: ${pack.credits} credits for $${pack.priceUsd}, once.`
            : ""}
        </p>
        <p>
          Nothing is charged by visiting this page. Writing about a payment
          instead? Use the form below.
        </p>
      </Callout>
      <ContactForm initialSubject={subject} />
    </div>
  );
}
