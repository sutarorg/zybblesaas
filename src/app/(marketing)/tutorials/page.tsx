import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { TUTORIALS } from "@/content/pages/tutorials";
import { TutorialList } from "@/components/pages/TutorialList";
import {
  Callout,
  CtaBand,
  PageHero,
  RelatedLinks,
  Section,
} from "@/components/pages/kit";
import { StepsIllustration } from "@/components/pages/illustrations";

export const metadata: Metadata = pageMetadata({
  title: "ZYBBLE Tutorials — Upload, Captions and Exports",
  description:
    "Learn how to upload recordings, understand generation credits, preview AI clips, customize captions and export finished videos with Zybble.",
  keywords:
    "Zybble tutorials, video editing tutorials, AI clip generator tutorial, video export guide",
  path: "/tutorials",
});

const RELATED = [
  {
    label: "Help Center",
    href: "/help-center",
    description: "Short answers to specific questions, searchable by word.",
  },
  {
    label: "How it works",
    href: "/how-it-works",
    description: "The five stages a recording passes through, and what each needs from you.",
  },
  {
    label: "Guides",
    href: "/guides",
    description: "Longer reads on choosing moments, framing and captions, in a suggested order.",
  },
];

export default function TutorialsPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Tutorials", path: "/tutorials" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Tutorials" },
        ]}
        eyebrow="Tutorials"
        title="Open a recording"
        accent="and follow along."
        lede="Seven procedures, each one a sequence of steps you can do with a video open in another tab. Tick the steps off as you go — the progress is kept while this page is open, and nothing is stored."
        aside={<StepsIllustration />}
      />

      <Section id="tutorials" title="Pick a tutorial." lede="They are independent. Start wherever your problem is.">
        <TutorialList tutorials={TUTORIALS} />
        <Callout title="What the tutorials assume" className="mt-6">
          <p>
            That you have an account with credits and a recording with speech in
            it. If you are still deciding whether the tool fits, read{" "}
            <Link href="/how-it-works" className="zy-link">
              how it works
            </Link>{" "}
            first — it is shorter than any tutorial here.
          </p>
        </Callout>
      </Section>

      <RelatedLinks links={RELATED} />

      <CtaBand
        title="The first tutorial"
        accent="takes about ten minutes."
        body="Upload a recording you know well, leave the settings alone, and see what comes back. One credit per started minute of source."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Open the Help Center", href: "/help-center" }}
      />
    </>
  );
}
