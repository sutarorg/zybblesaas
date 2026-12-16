import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/content/site";
import { CREDIT_PACKS } from "@/content/pricing";
import { ContactForm } from "@/components/site/ContactForm";
import {
  ArrowLink,
  Band,
  FaqList,
  Note,
  PageTitle,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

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
    title: "A job that did not work",
    body: "Tell us what you uploaded, the settings you chose, and what came back. If a job failed, the credits it held are released automatically — tell us if that did not happen.",
  },
  {
    title: "Credits and billing",
    body: "A duplicate charge, a billing error or a balance that looks wrong. Include the email address on the account and the date of the purchase; do not send card details.",
  },
  {
    title: "A question about the product",
    body: "Whether a recording is suitable, which settings fit a particular format, or whether something is supported. The answer is usually more useful with a description of the source.",
  },
  {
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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
        <div className="mt-8 max-w-[58rem]">
          <Eyebrow>Contact</Eyebrow>
          <PageTitle
            lead="Tell us what happened."
            trail="We will tell you what we can do."
            className="mt-5"
          />
          <Standfirst className="mt-6">
            One place for every kind of message: a job that failed, a billing
            problem, a question about whether your recording will work, or a
            review your organisation needs.
          </Standfirst>
        </div>
      </Band>

      {/* ---- The form, and what to expect ---- */}
      <Band id="write" tone="canvas" pad="tight" className="pt-2 sm:pt-4">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-start lg:gap-14">
          {/* The form is static, but a pack button can arrive with
              `?intent=purchase`, so the query is read inside this boundary
              rather than at the top of the page. */}
          <Suspense
            fallback={
              <div className="h-[44rem] rounded-tile bg-surface" aria-hidden="true" />
            }
          >
            <PurchaseAwareForm searchParams={searchParams} />
          </Suspense>

          <aside className="flex flex-col gap-8 lg:sticky lg:top-28">
            <div>
              <h2 className="text-lg font-semibold text-ink">Direct email</h2>
              <p className="mt-2 text-base leading-relaxed text-body">
                If you would rather skip the form, write to{" "}
                <a href={`mailto:${SITE.supportEmail}`} className="zy-link">
                  {SITE.supportEmail}
                </a>
                . The form simply helps you include the things we will ask for
                anyway.
              </p>
            </div>

            <div className="border-t border-line pt-8">
              <h2 className="text-lg font-semibold text-ink">What helps most</h2>
              <ul className="mt-3 flex flex-col gap-2.5 text-base leading-relaxed text-body">
                <li>The email address on the account, if you have one.</li>
                <li>What you uploaded: format, length, roughly how it was recorded.</li>
                <li>The settings you chose, if you remember them.</li>
                <li>What you expected, and what happened instead.</li>
                <li>A screenshot, if the problem is on a screen.</li>
              </ul>
            </div>

            <div className="border-t border-line pt-8">
              <h2 className="text-lg font-semibold text-ink">Before you write</h2>
              <p className="mt-2 text-base leading-relaxed text-body">
                The{" "}
                <Link href="/help-center" className="zy-link">
                  Help Center
                </Link>{" "}
                has step-by-step fixes for the problems that come up most often,
                and the answers there are the same ones we would give you here.
              </p>
            </div>
          </aside>
        </div>
      </Band>

      {/* ---- The four kinds of message ---- */}
      <Band id="support" tone="surface">
        <Eyebrow>Support</Eyebrow>
        <h2 className="text-feature mt-4 text-ink">What we can help with.</h2>
        <p className="text-copy mt-4 max-w-[46rem] text-body">
          Four kinds of message, and what each one needs from you.
        </p>
        <dl className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:gap-x-16">
          {TOPICS.map((topic) => (
            <div key={topic.title}>
              <dt className="text-xl font-semibold text-ink">{topic.title}</dt>
              <dd className="mt-2 max-w-measure text-base leading-relaxed text-body">
                {topic.body}
              </dd>
            </div>
          ))}
        </dl>
      </Band>

      <Band tone="canvas" pad="tight">
        <FaqList
          id="faq"
          title="Questions about contacting us."
          items={FAQ.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      <Band tone="ink">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow tone="onDark">Not ready to write?</Eyebrow>
            <h2 className="text-section mt-5 text-white">
              The answers may already be written down.
            </h2>
            <p className="text-copy mt-5 max-w-[38rem] text-white/75">
              The Help Center covers uploads, credits, downloads and the limits
              of the tool. The blog goes deeper on how to get better clips from
              a recording.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <ButtonLink href="/help-center" variant="onDark" size="lg" withArrow>
              Open the Help Center
            </ButtonLink>
            <ArrowLink href="/blog" tone="onDark">
              Read the blog
            </ArrowLink>
          </div>
        </div>
      </Band>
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
    <div className="flex flex-col gap-6">
      <Note label="Credit packs are bought on the pricing page">
        <p>
          Sign in there and choose a pack: checkout opens with our payment
          provider, and credits are added as soon as the payment is confirmed.{" "}
          <Link href="/pricing" className="zy-link">
            Go to the pricing page
          </Link>
          .
          {pack
            ? ` You were looking at the ${pack.name} pack: ${pack.credits} credits for $${pack.priceUsd}, once.`
            : ""}
        </p>
        <p>
          Nothing is charged by visiting this page. Writing about a payment
          instead? Use the form below.
        </p>
      </Note>
      <ContactForm initialSubject={subject} />
    </div>
  );
}
