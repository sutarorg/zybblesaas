import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/content/site";
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/content/pages/help-center";
import { HelpCenterBrowser } from "@/components/pages/HelpCenterBrowser";
import {
  CardGrid,
  CtaBand,
  IconBadge,
  PageHero,
  Section,
  Tile,
} from "@/components/pages/kit";
import { QuestionIllustration } from "@/components/pages/illustrations";
import { LifeBuoy, Mail, Scroll } from "@/components/ui/Icons";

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
    icon: <Scroll className="size-5" />,
    title: "Tutorials",
    body: "Step-by-step procedures for the first job, a second pass and a batch of clips.",
    href: "/tutorials",
    label: "Open tutorials",
  },
  {
    icon: <LifeBuoy className="size-5" />,
    title: "Guides",
    body: "Longer reads on choosing moments, framing and captions, in a suggested order.",
    href: "/guides",
    label: "Open guides",
  },
  {
    icon: <Mail className="size-5" />,
    title: "Contact",
    body: `Still stuck? Write to ${SITE.supportEmail} with what you uploaded and what happened.`,
    href: "/contact",
    label: "Contact support",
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

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Help Center" },
        ]}
        eyebrow="Help Center"
        title="Answers, not articles."
        accent="Search for the word you are thinking."
        lede="Every answer here describes what the product actually does — the real limits, the real credit arithmetic and the real reasons a job can fail. If something is not covered, the contact page is one click away."
        aside={<QuestionIllustration />}
      />

      <Section id="browse" title="Browse or search." lede="Type a word, or pick a topic.">
        <HelpCenterBrowser articles={HELP_ARTICLES} categories={HELP_CATEGORIES} />
      </Section>

      <Section
        eyebrow="Elsewhere"
        title="When the answer"
        accent="is a procedure, not a fact."
      >
        <CardGrid columns={3}>
          {ELSEWHERE.map((item) => (
            <Tile key={item.title} className="flex flex-col">
              <IconBadge>{item.icon}</IconBadge>
              <h3 className="mt-5 text-xl text-ink">{item.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-body">{item.body}</p>
              <Link href={item.href} className="zy-link mt-4 inline-flex min-h-6 items-center text-base">
                {item.label}
              </Link>
            </Tile>
          ))}
        </CardGrid>
      </Section>

      <CtaBand
        eyebrow="Still stuck?"
        title="Tell us what you uploaded"
        accent="and what came back."
        body="Include the format, the length and the settings you chose. That is usually enough to answer in one reply."
        primary={{ label: "Contact support", href: "/contact" }}
        secondary={{ label: "See the features", href: "/features" }}
      />
    </>
  );
}
