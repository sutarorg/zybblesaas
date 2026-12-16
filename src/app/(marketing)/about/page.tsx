import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/content/site";
import {
  Band,
  Ledger,
  Marks,
  NextLinks,
  Note,
  PageTitle,
  Sheet,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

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
    title: "One job, done properly",
    body: "Zybble turns a long recording into short clips. It is not a timeline editor, a scheduler or a writing tool, and it does not pretend to be. A tool that tries to do everything usually does the important part badly.",
  },
  {
    title: "Say what is true",
    body: "The pages on this site describe what the product does, with its real limits. There are no invented user counts, no made-up reviews and no promises about reach. Where something is not built yet, the wording says so.",
  },
  {
    title: "Your files are yours",
    body: "Uploads are used to make your clips. They are not sold and not used to train models that serve other customers. Zybble does not post on your behalf and never asks for access to your social accounts.",
  },
  {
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
    description: "The five stages from upload to download.",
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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "About" }]} />
        <div className="mt-8 max-w-[62rem]">
          <Eyebrow>About</Eyebrow>
          <PageTitle
            lead="A small tool for"
            trail="one specific job."
            className="mt-5"
          />
          <Standfirst className="mt-6">
            Zybble takes a long recording and returns a set of short, captioned
            clips. That is the whole product. This page explains why it is built
            that way, and what we have chosen not to do.
          </Standfirst>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/features" size="lg" withArrow>
              See what it does
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary" size="lg">
              Get in touch
            </ButtonLink>
          </div>
        </div>
      </Band>

      {/* ---- The problem, and the purpose ---- */}
      <Band tone="surface">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20">
          <div>
            <Eyebrow>The problem</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              The footage is already there. Getting it out is the slow part.
            </h2>
            <div className="text-copy mt-6 max-w-measure text-body [&>p+p]:mt-5">
              <p>
                An hour of conversation contains a handful of moments that would
                stand on their own as short videos: a story, a clear claim, an
                answer, a change of mind. Finding them means watching the whole
                hour, deciding where each one starts and ends, cropping it to a
                vertical frame, captioning it and exporting it.
              </p>
              <p>
                None of that is creative work, and all of it takes longer than
                the creative part. It is also the reason most long-form
                recordings never become anything else: the backlog of episodes
                grows faster than anyone can cut it down.
              </p>
              <p>
                Zybble exists to do that pass. You bring the recording and a
                rough idea of what you want; it returns finished clips that you
                review, keep or discard.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-8 lg:pt-16">
            <div>
              <h3 className="text-lg font-semibold text-ink">What Zybble is for</h3>
              <p className="mt-2 text-xl leading-relaxed text-ink">
                Podcasts, interviews, webinars, panels, course recordings and
                livestream replays — anything long where people talk.
              </p>
            </div>
            <div className="border-t border-line pt-8">
              <h3 className="text-lg font-semibold text-ink">What it is not for</h3>
              <p className="mt-2 text-base leading-relaxed text-body">
                Music videos, silent footage, montage edits and anything that
                needs a human editor’s judgement on picture rather than speech.
                There is nothing for highlight detection to read, so there is
                nothing for it to return.
              </p>
            </div>
          </div>
        </div>
      </Band>

      {/* ---- Principles ---- */}
      <Band tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>Principles</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">Four things we hold to.</h2>
            <p className="text-copy mt-4 text-body">
              They are easier to keep if they are written down, and easier to
              hold us to if they are public.
            </p>
          </div>
          <Steps
            items={PRINCIPLES.map((principle) => (
              <>
                <h3 className="text-xl font-semibold text-ink">{principle.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                  {principle.body}
                </p>
              </>
            ))}
          />
        </div>
      </Band>

      {/* ---- Choices ---- */}
      <Band tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>Design choices</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              Decisions that shaped the product.
            </h2>
            <p className="text-copy mt-4 text-body">
              Each of these closed a door. That was the point.
            </p>
          </div>
          <ol className="border-b border-line">
            {CHOICES.map((choice, index) => (
              <li
                key={choice.title}
                className="grid gap-2 border-t border-line py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6"
              >
                <span
                  aria-hidden="true"
                  className="text-sm font-semibold tabular-nums text-violet"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-xl font-semibold text-ink">{choice.title}</h3>
                  <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                    {choice.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Band>

      {/* ---- What is not claimed ---- */}
      <Band tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-16">
          <div>
            <Eyebrow>Honesty</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              What is not on this page, and why.
            </h2>
            <p className="text-copy mt-4 max-w-measure text-body">
              An about page is usually where the unverifiable claims live. This
              one lists its own gaps.
            </p>
            <Sheet tone="white" className="mt-8">
              <Marks items={NOT_ON_THIS_PAGE} tone="cross" />
            </Sheet>
          </div>
          <div className="lg:pt-24">
            <h3 className="text-xl font-semibold text-ink">If you need any of it</h3>
            <p className="mt-3 text-base leading-relaxed text-body">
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
            <p className="mt-5 text-sm text-muted">
              We would rather say “we do not publish that” than make it up.
            </p>
          </div>
        </div>
      </Band>

      {/* ---- The facts ---- */}
      <Band tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start lg:gap-16">
          <div>
            <Eyebrow>Details</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">The facts, in one place.</h2>
            <p className="text-copy mt-4 text-body">
              Everything on this page that can be stated as a plain fact.
            </p>
            <Ledger className="mt-8 max-w-[46rem]" rows={COMPANY_FACTS} />
          </div>
          <Note label="A note on the name" className="lg:mt-24">
            <p>
              The wordmark is ZYBBLE. You will see “Zybble” in sentences,
              because that is how a name reads in running text. Both refer to
              the same product.
            </p>
          </Note>
        </div>
      </Band>

      <Band tone="canvas" pad="tight">
        <NextLinks links={RELATED} />
      </Band>

      <Band tone="ink">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow tone="onDark">Say hello</Eyebrow>
            <h2 className="text-section mt-5 text-white">
              Questions are easier than guessing.
            </h2>
            <p className="text-copy mt-5 max-w-[38rem] text-white/75">
              Whether it is about a recording, a procurement check or something
              the product does not do yet, the contact page is where to start.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <ButtonLink href="/contact" variant="onDark" size="lg" withArrow>
              Contact us
            </ButtonLink>
            <Link
              href="/pricing"
              className="inline-flex min-h-11 items-center font-semibold text-white transition-colors duration-150 hover:text-white/80"
            >
              See the packs
            </Link>
          </div>
        </div>
      </Band>
    </>
  );
}
