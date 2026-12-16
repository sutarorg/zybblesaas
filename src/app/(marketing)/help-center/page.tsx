import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/content/site";
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/content/pages/help-center";
import { HelpCenterBrowser } from "@/components/site/HelpCenterBrowser";
import {
  Band,
  NextLinks,
  PageTitle,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  title: "ZYBBLE Help Center — Answers and Support",
  description:
    "Find answers about getting started, video uploads, generation credits, automatic captions, clip exports, account management and billing.",
  keywords:
    "Zybble help center, video repurposing help, account support, video export support",
  path: "/help-center",
});

const ELSEWHERE = [
  {
    label: "Tutorials",
    description: "Step-by-step procedures for the first job, a second pass and a batch of clips.",
    href: "/tutorials",
  },
  {
    label: "Guides",
    description: "Longer reads on choosing moments, framing and captions, in a suggested order.",
    href: "/guides",
  },
  {
    label: "Contact",
    description: `Still stuck? Write to ${SITE.supportEmail} with what you uploaded and what happened.`,
    href: "/contact",
  },
];

export default function HelpCenterPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Help Center", path: "/help-center" },
          ]),
        ])}
      />

      {/* ---- Opening: the search comes first ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Help Center" }]} />
        <div className="mt-8 max-w-[58rem]">
          <Eyebrow>Help Center</Eyebrow>
          <PageTitle
            lead="Answers, not articles."
            trail="Search for the word you are thinking."
            className="mt-5"
          />
          <Standfirst className="mt-6">
            Every answer here describes what the product actually does — the
            real limits, the real credit arithmetic and the real reasons a job
            can fail. If something is not covered, the contact page is one click
            away.
          </Standfirst>
        </div>
      </Band>

      <Band id="browse" tone="canvas" pad="tight" className="pt-2 sm:pt-4">
        <HelpCenterBrowser articles={HELP_ARTICLES} categories={HELP_CATEGORIES} />
      </Band>

      <Band tone="surface" pad="tight">
        <NextLinks
          title="When the answer is a procedure, not a fact"
          links={ELSEWHERE}
        />
      </Band>

      <Band tone="ink">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow tone="onDark">Still stuck?</Eyebrow>
            <h2 className="text-section mt-5 text-white">
              Tell us what you uploaded and what came back.
            </h2>
            <p className="text-copy mt-5 max-w-[38rem] text-white/75">
              Include the format, the length and the settings you chose. That is
              usually enough to answer in one reply.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <ButtonLink href="/contact" variant="onDark" size="lg" withArrow>
              Contact support
            </ButtonLink>
            <Link
              href="/features"
              className="inline-flex min-h-11 items-center font-semibold text-white transition-colors duration-150 hover:text-white/80"
            >
              See the features
            </Link>
          </div>
        </div>
      </Band>
    </>
  );
}
