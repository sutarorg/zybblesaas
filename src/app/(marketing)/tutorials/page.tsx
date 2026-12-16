import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { TUTORIALS } from "@/content/pages/tutorials";
import { TutorialList } from "@/components/site/TutorialList";
import {
  Band,
  NextLinks,
  Note,
  PageTitle,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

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

      {/* ---- Opening: short, so the first procedure is on screen ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Tutorials" }]} />
        <div className="mt-8 max-w-[58rem]">
          <Eyebrow>Tutorials</Eyebrow>
          <PageTitle
            lead="Open a recording"
            trail="and follow along."
            className="mt-5"
          />
          <Standfirst className="mt-6">
            Seven procedures, each one a sequence of steps you can do with a
            video open in another tab. Tick the steps off as you go — the
            progress is kept while this page is open, and nothing is stored.
          </Standfirst>
        </div>
      </Band>

      <Band id="tutorials" tone="canvas" pad="tight" className="pt-2 sm:pt-4">
        <TutorialList tutorials={TUTORIALS} />
        <Note label="What the tutorials assume" className="mt-12 max-w-[52rem]">
          <p>
            That you have an account with credits and a recording with speech in
            it. If you are still deciding whether the tool fits, read{" "}
            <Link href="/how-it-works" className="zy-link">
              how it works
            </Link>{" "}
            first — it is shorter than any tutorial here.
          </p>
        </Note>
      </Band>

      <Band tone="surface" pad="tight">
        <NextLinks links={RELATED} />
      </Band>

      <Band tone="ink">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow tone="onDark">Ten minutes</Eyebrow>
            <h2 className="text-section mt-5 text-white">
              The first tutorial takes about ten minutes.
            </h2>
            <p className="text-copy mt-5 max-w-[38rem] text-white/75">
              Upload a recording you know well, leave the settings alone, and
              see what comes back. One credit per started minute of source.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <ButtonLink href="/pricing" variant="onDark" size="lg" withArrow>
              See the packs
            </ButtonLink>
            <Link
              href="/help-center"
              className="inline-flex min-h-11 items-center font-semibold text-white transition-colors duration-150 hover:text-white/80"
            >
              Open the Help Center
            </Link>
          </div>
        </div>
      </Band>
    </>
  );
}
