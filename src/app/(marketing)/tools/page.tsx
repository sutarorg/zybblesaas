import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  CardGrid,
  CtaBand,
  IconBadge,
  PageHero,
  Section,
  Tile,
} from "@/components/pages/kit";
import { ToolsIllustration } from "@/components/pages/illustrations";
import { ChevronRight, Clock, Crop, Grid, Lock } from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "Free Video Tools",
  description:
    "Use free video calculators to check aspect ratios, calculate clip durations and estimate how much time you can save through video repurposing.",
  keywords:
    "free video tools, video calculators, aspect ratio calculator, clip duration calculator",
  path: "/tools",
});

const TOOLS = [
  {
    href: "/tools/video-aspect-ratio-calculator",
    icon: <Crop className="size-5" />,
    title: "Video aspect ratio calculator",
    body: "See what a 16:9 source becomes at 9:16, 4:5 or 1:1: the centre crop, the letterboxed fit, how much of the picture each keeps, and whether the export is an upscale.",
    detail: "Width, height, target ratio",
  },
  {
    href: "/tools/clip-duration-calculator",
    icon: <Clock className="size-5" />,
    title: "Clip duration calculator",
    body: "Convert a clip length into seconds, frames, timecode and ISO 8601, estimate how many words fit, and check the length against each platform and against Zybble's 10–90 second range.",
    detail: "Minutes, seconds, frame rate",
  },
  {
    href: "/tools/video-repurposing-calculator",
    icon: <Grid className="size-5" />,
    title: "Video repurposing calculator",
    body: "Turn a publishing schedule into a credit estimate: recordings a month, average length, clips per recording and months to plan, with the cheapest pack combination.",
    detail: "Schedule, credits, cost",
  },
];

const PRINCIPLES = [
  {
    title: "They run in your browser",
    body: "Nothing you type is sent anywhere. The arithmetic happens on your device, and the page works without an account.",
  },
  {
    title: "They use the same numbers as the product",
    body: "The credit rate, the clip range and the export sizes are the ones the app uses, so a result here matches what you will see there.",
  },
  {
    title: "They are not lead forms",
    body: "No email gate, no “download the full report”. A calculator should answer the question and get out of the way.",
  },
];

export default function ToolsPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Free tools", path: "/tools" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Free tools" },
        ]}
        eyebrow="Free tools"
        title="Three calculators."
        accent="No sign-up, no upload."
        lede="The three questions that come up before every job: what does my source become at this ratio, is this length right, and how many credits will a schedule cost. Each one is answered by a calculator on this site, free to use."
        aside={<ToolsIllustration />}
      />

      <Section id="calculators" title="Pick a calculator." lede="Each one does one job and shows its working.">
        <CardGrid columns={3}>
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="group flex h-full flex-col rounded-tile bg-surface p-6 transition-colors duration-150 hover:bg-surface-2 sm:p-7"
            >
              <IconBadge>{tool.icon}</IconBadge>
              <h3 className="mt-5 flex items-start gap-1.5 text-xl font-semibold text-ink group-hover:text-violet">
                {tool.title}
                <ChevronRight className="mt-1 size-4 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
              </h3>
              <p className="mt-2.5 flex-1 text-base leading-relaxed text-body">{tool.body}</p>
              <p className="mt-5 rounded-card bg-white px-3.5 py-2 text-sm text-muted">{tool.detail}</p>
            </Link>
          ))}
        </CardGrid>
      </Section>

      <Section
        eyebrow="How they work"
        title="Small tools,"
        accent="done properly."
        lede="A calculator is only useful if you can trust the number and see where it came from."
      >
        <CardGrid columns={3}>
          {PRINCIPLES.map((principle) => (
            <Tile key={principle.title}>
              <h3 className="text-xl text-ink">{principle.title}</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">{principle.body}</p>
            </Tile>
          ))}
        </CardGrid>
        <div className="mt-6 flex items-center gap-3 rounded-tile bg-surface px-6 py-5">
          <Lock className="size-5 text-violet" aria-hidden="true" />
          <p className="max-w-measure text-base text-body">
            These tools do not estimate what your clips will look like or how
            they will perform. They answer arithmetic questions, which is the
            part a calculator can be trusted with.
          </p>
        </div>
      </Section>

      <CtaBand
        title="The calculators answer the arithmetic."
        accent="One recording answers the rest."
        body="Whether the clips are any good is a question only your own video can settle. One credit per started minute of source, and the credits do not expire."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read how it works", href: "/how-it-works" }}
      />
    </>
  );
}
