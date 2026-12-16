import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  Band,
  ClosingBand,
  Head,
  Note,
  PageTitle,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { ToolsFigure } from "@/components/site/figures-tools";
import { ButtonLink } from "@/components/ui/Button";
import { ChevronRight, Clock, Crop, Grid, Lock } from "@/components/ui/Icons";
import { Eyebrow } from "@/components/ui/Section";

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
    icon: Crop,
    title: "Video aspect ratio calculator",
    body: "See what a 16:9 source becomes at 9:16, 4:5 or 1:1: the centre crop, the letterboxed fit, how much of the picture each keeps, and whether the export is an upscale.",
    detail: "Width, height, target ratio",
  },
  {
    href: "/tools/clip-duration-calculator",
    icon: Clock,
    title: "Clip duration calculator",
    body: "Convert a clip length into seconds, frames, timecode and ISO 8601, estimate how many words fit, and check the length against each platform and against Zybble's 10–90 second range.",
    detail: "Minutes, seconds, frame rate",
  },
  {
    href: "/tools/video-repurposing-calculator",
    icon: Grid,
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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Free tools" }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <Eyebrow>Free tools</Eyebrow>
            <PageTitle
              lead="Three calculators."
              trail="No sign-up, no upload."
              className="mt-5"
            />
            <Standfirst className="mt-6">
              The three questions that come up before every job: what does my
              source become at this ratio, is this length right, and how many
              credits will a schedule cost. Each one is answered by a calculator
              on this site, free to use.
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="#calculators" size="lg" withArrow>
                Pick a calculator
              </ButtonLink>
              <ButtonLink href="/pricing" variant="secondary" size="lg">
                See the packs
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <ToolsFigure />
          </div>
        </div>
      </Band>

      {/* ---- The calculators ---- */}
      <Band id="calculators" tone="surface">
        <Head
          kicker="Calculators"
          title="Pick a calculator."
          lede="Each one does one job and shows its working."
        />
        <ul className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-3 lg:gap-5">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <li key={tool.href}>
                <Link
                  href={tool.href}
                  className="group flex h-full flex-col rounded-tile bg-white p-6 ring-1 ring-line transition-colors duration-150 hover:bg-surface-2 sm:p-7"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-card bg-violet-light text-violet"
                  >
                    <Icon className="size-4" />
                  </span>
                  <h3 className="mt-5 flex items-start gap-1.5 text-xl font-semibold text-ink transition-colors duration-150 group-hover:text-violet">
                    {tool.title}
                    <ChevronRight className="mt-1.5 size-4 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5" />
                  </h3>
                  <p className="mt-2.5 flex-1 text-base leading-relaxed text-body">
                    {tool.body}
                  </p>
                  <p className="mt-5 rounded-card bg-surface px-3.5 py-2 text-sm text-muted">
                    {tool.detail}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </Band>

      {/* ---- How they work ---- */}
      <Band tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-start lg:gap-16">
          <div>
            <Head
              kicker="How they work"
              title={
                <>
                  Small tools,
                  <br />
                  <span className="font-normal text-body">done properly.</span>
                </>
              }
              lede="A calculator is only useful if you can trust the number and see where it came from."
            />
            <ul className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-3 lg:gap-10">
              {PRINCIPLES.map((principle) => (
                <li key={principle.title}>
                  <h3 className="text-lg font-semibold text-ink">{principle.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-body">
                    {principle.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <Note label="What they do not do" className="lg:mt-24">
            <p className="flex gap-3">
              <Lock className="mt-1 size-4 shrink-0 text-violet" aria-hidden="true" />
              <span>
                These tools do not estimate what your clips will look like or
                how they will perform. They answer arithmetic questions, which
                is the part a calculator can be trusted with.
              </span>
            </p>
          </Note>
        </div>
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            The calculators answer the arithmetic.
            <br />
            <span className="font-normal text-white/70">One recording answers the rest.</span>
          </>
        }
        body="Whether the clips are any good is a question only your own video can settle. One credit per started minute of source, and the credits do not expire."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read how it works", href: "/how-it-works" }}
      />
    </>
  );
}
