import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/content/site";
import {
  Callout,
  CardGrid,
  CtaBand,
  IconBadge,
  PageHero,
  Pill,
  RelatedLinks,
  Section,
  SpecList,
  Tile,
} from "@/components/pages/kit";
import { CompassIllustration, ScalesIllustration } from "@/components/pages/illustrations";
import {
  Close,
  Download,
  Eye,
  Lock,
  ShieldCheck,
  Sparkle,
} from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "About ZYBBLE — The AI Video Repurposing Tool",
  description:
    "Learn about Zybble and our mission to help creators and teams turn long recordings into valuable short form video content with AI.",
  keywords:
    "about Zybble, AI video platform, video repurposing company",
  path: "/about",
});

const PRINCIPLES = [
  {
    icon: <Sparkle className="size-5" />,
    title: "One job, done properly",
    body: "Zybble turns a long recording into short clips. It is not a timeline editor, a scheduler or a writing tool, and it does not pretend to be. A tool that tries to do everything usually does the important part badly.",
  },
  {
    icon: <Eye className="size-5" />,
    title: "Say what is true",
    body: "The pages on this site describe what the product does, with its real limits. There are no invented user counts, no made-up reviews and no promises about reach. Where something is not built yet, the wording says so.",
  },
  {
    icon: <Lock className="size-5" />,
    title: "Your files are yours",
    body: "Uploads are used to make your clips. They are not sold and not used to train models that serve other customers. Zybble does not post on your behalf and never asks for access to your social accounts.",
  },
  {
    icon: <Download className="size-5" />,
    title: "The exit is easy",
    body: "Every clip downloads as a standard MP4 with a poster image and SRT and VTT caption files. Nothing is locked inside a proprietary project, because a tool you cannot leave is a tool you cannot trust.",
  },
];

const CHOICES = [
  {
    title: "One-time packs instead of a subscription",
    body: "A recurring plan is a good deal for a tool you use every week and a bad one for a tool you use in bursts. Credits that do not expire fit how people actually repurpose: a season of episodes, then a quiet month.",
  },
  {
    title: "Charging by the minute, not by the clip",
    body: "One credit for each started minute of the video you upload, or the total minutes of the clips it returns if they come to more. There is no per-clip price, so it is predictable, it matches what the processing costs, and it removes the incentive to ask for fewer clips than you want.",
  },
  {
    title: "No publishing, no scheduling, no account access",
    body: "Zybble stops at the download. That means there is nothing to connect, no permissions to grant and no queue that can post the wrong thing at the wrong time. You keep the last decision.",
  },
  {
    title: "A prompt you can write, and defaults that work",
    body: "Every control has a sensible default so a first job needs no thought. When you do want something specific, a short written prompt says what to look for — without making you learn a new syntax.",
  },
];

const NOT_ON_THIS_PAGE = [
  "Team biographies. We do not publish names or photos here, and we will not invent them.",
  "Customer logos or testimonials. None have been cleared for publication.",
  "User numbers, view counts or growth figures. We have none we can stand behind.",
  "An investor or funding story. It has no bearing on whether the tool works.",
];

const COMPANY_FACTS = [
  { label: "Product", value: SITE.name },
  { label: "What it does", value: "Turns long videos into short clips" },
  { label: "Pricing model", value: "One-time credit packs, no subscription" },
  { label: "Support", value: SITE.supportEmail },
  { label: "Policies", value: "Privacy, Terms and Refund Policy, linked in the footer" },
];

const RELATED = [
  {
    label: "Features",
    href: "/features",
    description: "The six things that happen to a recording, and the controls behind each.",
  },
  {
    label: "How it works",
    href: "/how-it-works",
    description: "The five steps from upload to download.",
  },
  {
    label: "Contact",
    href: "/contact",
    description: "Questions, procurement checks and bug reports all start in the same place.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "About" },
        ]}
        eyebrow="About"
        title="A small tool for"
        accent="one specific job."
        lede="Zybble takes a long recording and returns a set of short, captioned clips. That is the whole product. This page explains why it is built that way, and what we have chosen not to do."
        actions={[
          { label: "See what it does", href: "/features" },
          { label: "Get in touch", href: "/contact" },
        ]}
        aside={<CompassIllustration />}
      />

      <Section
        eyebrow="The problem"
        title="The footage is already there."
        accent="Getting it out is the slow part."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-5">
          <Tile className="flex flex-col gap-4">
            <p className="text-lg leading-relaxed text-body">
              An hour of conversation contains a handful of moments that would
              stand on their own as short videos: a story, a clear claim, an
              answer, a change of mind. Finding them means watching the whole
              hour, deciding where each one starts and ends, cropping it to a
              vertical frame, captioning it and exporting it.
            </p>
            <p className="text-lg leading-relaxed text-body">
              None of that is creative work, and all of it takes longer than the
              creative part. It is also the reason most long-form recordings
              never become anything else: the backlog of episodes grows faster
              than anyone can cut it down.
            </p>
            <p className="text-lg leading-relaxed text-body">
              Zybble exists to do that pass. You bring the recording and a
              rough idea of what you want; it returns finished clips that you
              review, keep or discard.
            </p>
          </Tile>
          <div className="flex flex-col gap-4">
            <Tile tone="violet">
              <Pill tone="violet">What Zybble is for</Pill>
              <p className="mt-4 text-xl leading-relaxed text-ink">
                Podcasts, interviews, webinars, panels, course recordings and
                livestream replays — anything long where people talk.
              </p>
            </Tile>
            <Tile>
              <h3 className="text-xl text-ink">What it is not for</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                Music videos, silent footage, montage edits and anything that
                needs a human editor’s judgement on picture rather than speech.
                There is nothing for highlight detection to read, so there is
                nothing for it to return.
              </p>
            </Tile>
          </div>
        </div>
      </Section>

      <Section
        eyebrow="Principles"
        title="Four things"
        accent="we hold to."
        lede="They are easier to keep if they are written down, and easier to hold us to if they are public."
      >
        <CardGrid columns={2}>
          {PRINCIPLES.map((principle) => (
            <Tile key={principle.title} className="flex gap-4">
              <IconBadge>{principle.icon}</IconBadge>
              <div>
                <h3 className="text-xl text-ink">{principle.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">{principle.body}</p>
              </div>
            </Tile>
          ))}
        </CardGrid>
      </Section>

      <Section
        eyebrow="Design choices"
        title="Decisions that shaped"
        accent="the product."
        lede="Each of these closed a door. That was the point."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-5">
          <Tile tone="white" className="flex items-center">
            <ScalesIllustration />
          </Tile>
          <div className="flex flex-col gap-4">
            {CHOICES.map((choice, index) => (
              <Tile key={choice.title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-white text-base font-semibold tabular-nums text-violet">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-xl text-ink">{choice.title}</h3>
                  <p className="mt-2 max-w-measure text-base leading-relaxed text-body">{choice.body}</p>
                </div>
              </Tile>
            ))}
          </div>
        </div>
      </Section>

      <Section
        eyebrow="Honesty"
        title="What is not on this page,"
        accent="and why."
        lede="An about page is usually where the unverifiable claims live. This one lists its own gaps."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-5">
          <Tile>
            <ul className="flex flex-col gap-4">
              {NOT_ON_THIS_PAGE.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill bg-white text-muted">
                    <Close className="size-3.5" />
                  </span>
                  <span className="text-base leading-relaxed text-body">{item}</span>
                </li>
              ))}
            </ul>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">If you need any of it</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              Procurement reviews, security questionnaires and partnership
              questions are normal. Write to us and we will answer with what we
              can actually confirm, and say plainly what we cannot.
            </p>
            <p className="mt-4 text-base leading-relaxed text-body">
              The{" "}
              <Link href="/privacy" className="zy-link">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="zy-link">
                Terms
              </Link>{" "}
              are the documents that matter for a review; both are marked as
              drafts until they have been through legal review.
            </p>
            <div className="mt-5 flex items-center gap-2 text-sm text-muted">
              <ShieldCheck className="size-4 text-violet" aria-hidden="true" />
              <span>We would rather say “we do not publish that” than make it up.</span>
            </div>
          </Tile>
        </div>
      </Section>

      <Section
        eyebrow="Details"
        title="The facts,"
        accent="in one place."
        lede="Everything on this page that can be stated as a plain fact."
      >
        {/* The facts and the note sit side by side: on their own, stacked,
            they leave the right half of a wide screen empty. */}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start lg:gap-5">
          <div className="rounded-tile bg-surface p-6 sm:p-8">
            <SpecList items={COMPANY_FACTS} />
          </div>
          <Callout title="A note on the name">
            <p>
              The wordmark is ZYBBLE. You will see “Zybble” in sentences,
              because that is how a name reads in running text. Both refer to
              the same product.
            </p>
          </Callout>
        </div>
      </Section>

      <RelatedLinks links={RELATED} />

      <CtaBand
        eyebrow="Say hello"
        title="Questions are"
        accent="easier than guessing."
        body="Whether it is about a recording, a procurement check or something the product does not do yet, the contact page is where to start."
        primary={{ label: "Contact us", href: "/contact" }}
        secondary={{ label: "See the packs", href: "/pricing" }}
      />
    </>
  );
}
