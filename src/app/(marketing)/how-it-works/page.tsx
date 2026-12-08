import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  Accordion,
  Callout,
  CardGrid,
  CtaBand,
  DataTable,
  IconBadge,
  PageHero,
  Pill,
  RelatedLinks,
  Section,
  Tile,
} from "@/components/pages/kit";
import { Walkthrough } from "@/components/pages/Walkthrough";
import { PipelineIllustration } from "@/components/pages/illustrations";
import {
  Captions,
  Clip,
  Crop,

  FileVideo,
  Scroll,
  Sparkle,
  Upload,
} from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "How ZYBBLE Works — Upload, Generate, Download",
  description:
    "Discover how to upload a long video, let AI find engaging moments and download captioned short clips ready for your preferred social platforms.",
  keywords:
    "how AI video repurposing works, video clipping process, AI video workflow, long video to short video",
  path: "/how-it-works",
});

const INSIDE = [
  {
    icon: <Scroll className="size-5" />,
    title: "Transcription",
    body: "The speech in the recording is turned into text with timings. Everything after this works from that text, which is why a recording with no speech has nothing for Zybble to find.",
  },
  {
    icon: <Sparkle className="size-5" />,
    title: "Moment detection",
    body: "The transcript is read for passages that stand on their own — a complete thought, a story, a clear claim, an answer that does not need the question. Your prompt, if you wrote one, narrows the search.",
  },
  {
    icon: <Clip className="size-5" />,
    title: "Cutting",
    body: "Each moment becomes a clip between your shortest and longest lengths. The cut starts and ends on the spoken sentence rather than on a fixed grid.",
  },
  {
    icon: <Crop className="size-5" />,
    title: "Reframing",
    body: "The frame is cropped to the aspect ratio you chose. In auto mode the crop follows the speaker; in centre mode it stays on the middle of the frame; with reframing off, the whole frame is kept.",
  },
  {
    icon: <Captions className="size-5" />,
    title: "Captioning",
    body: "Captions are laid over the picture in the style you picked, and the same text is written out as SRT and VTT. Nothing is added to the words that were spoken.",
  },
  {
    icon: <FileVideo className="size-5" />,
    title: "Packaging",
    body: "Each clip is rendered as an MP4 with a poster image taken from it. That is the whole output: files, ready to download.",
  },
];

const INPUTS = {
  caption: "What each stage needs from you",
  columns: ["Stage", "What you provide", "What you get back"],
  rows: [
    ["Upload", "A video file, or a link to a video you have the right to use", "The source length, and a cost estimate"],
    ["Settings", "Clip count, lengths, aspect ratio, reframing, caption style, optional prompt", "A job ready to confirm"],
    ["Cost", "Confirmation", "Credits held for the job, shown before it starts"],
    ["Review", "A decision on each clip", "Previews in the frame you chose"],
    ["Download", "Nothing", "MP4, poster image, SRT and VTT for each clip"],
  ],
};

const FAILURES = [
  {
    title: "There is no speech to work with",
    body: "Music videos, silent b-roll and montage edits give the detection nothing to read. The job fails rather than returning arbitrary cuts, and a failed job releases the credits it held.",
  },
  {
    title: "The source is longer than three hours",
    body: "Uploads up to 48 hours are accepted, but only the first three hours are processed. Split a longer recording into parts and run each one as its own job.",
  },
  {
    title: "The file is not a supported format",
    body: "MP4, MOV, WebM and MKV are accepted, up to 5 GB. If your recorder exports something else, convert it before uploading.",
  },
  {
    title: "The speaker never stays in frame",
    body: "Supported reframing is a crop of the picture you shot. Someone who walks out of shot, or two speakers at opposite edges, cannot be framed well by any crop.",
  },
];

const CHECKLIST = [
  "The recording has clear speech and at least one voice that can be understood.",
  "It is three hours or shorter, and under 5 GB.",
  "You have the right to use it — a public link is not permission.",
  "You know which frame you want: 9:16 for Shorts, Reels and TikTok, or one of the other three.",
  "You have somewhere to put the files afterwards, because Zybble does not post for you.",
];

const FAQ = [
  {
    question: "How long does a job take?",
    answer:
      "It depends on the length of the source and on the processing service's queue, so Zybble does not publish a fixed time. The job runs in the background and the clips appear in your dashboard when they are ready.",
  },
  {
    question: "Can I leave the page while a job runs?",
    answer:
      "Yes. A job is not tied to the browser tab that started it. You can close the tab and come back to the dashboard later.",
  },
  {
    question: "Can I run two jobs at once?",
    answer:
      "Each job reserves its own credits when it starts, so two jobs cannot spend the same credit. If your balance cannot cover the second reservation, the second job will not start.",
  },
  {
    question: "Why does a 61-second video cost two credits?",
    answer:
      "Credits are counted in started minutes and rounded up, with a minimum of one. A video that runs past the first minute has started a second one. A job is charged the greater of its source minutes and the total minutes of its clips, so short sources with many long clips can cost more than the source alone.",
  },
  {
    question: "What if I do not like any of the clips?",
    answer:
      "Change something and run it again: a different prompt, a different length range, a different number of clips. Each run is a new job and is charged as one, because each is a full pass over the recording.",
  },
];

const RELATED = [
  {
    label: "Features",
    href: "/features",
    description: "Every control the upload screen gives you, with its real range and default.",
  },
  {
    label: "Examples",
    href: "/examples",
    description: "What a finished clip looks like, and what to check before you post one.",
  },
  {
    label: "Help Center",
    href: "/help-center",
    description: "Fixes for the problems that come up most often, written as steps.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "How it works", path: "/how-it-works" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "How it works" },
        ]}
        eyebrow="How it works"
        title="Upload once."
        accent="Get a set of finished clips."
        lede="There are five steps, and you only make decisions in three of them. This page walks through each one, then shows what happens to the recording in between."
        actions={[
          { label: "See the packs", href: "/pricing" },
          { label: "Browse the features", href: "/features" },
        ]}
        aside={<PipelineIllustration />}
      />

      <Section
        id="walkthrough"
        eyebrow="Walkthrough"
        title="Five steps,"
        accent="start to download."
        lede="Step through them here. Each one shows the screen it describes."
      >
        <Walkthrough />
      </Section>

      <Section
        id="inside"
        eyebrow="Under the hood"
        title="What happens"
        accent="while the job runs."
        lede="You do not have to do anything during this part. It is here because knowing what the tool is reading makes it easier to judge the clips it returns."
      >
        <CardGrid columns={3}>
          {INSIDE.map((stage) => (
            <Tile key={stage.title} className="flex flex-col">
              <IconBadge>{stage.icon}</IconBadge>
              <h3 className="mt-5 text-xl text-ink">{stage.title}</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">{stage.body}</p>
            </Tile>
          ))}
        </CardGrid>
        <Callout title="Why speech matters" className="mt-6">
          <p>
            Every stage after transcription works from words. That is the
            difference between a tool that finds moments and one that cuts on a
            timer: a timer does not know whether a sentence finished. If your
            recording is mostly music or silence, there is nothing to find — and
            Zybble would rather fail cleanly than hand you arbitrary slices.
          </p>
        </Callout>
      </Section>

      <Section
        id="inputs"
        eyebrow="Responsibilities"
        title="What each stage needs"
        accent="from you."
        lede="Three of the five stages ask for a decision. The other two run on their own."
      >
        <DataTable caption={INPUTS.caption} columns={INPUTS.columns} rows={INPUTS.rows} />
      </Section>

      <Section
        id="failures"
        eyebrow="Honest limits"
        title="The four ways"
        accent="a job goes wrong."
        lede="None of these are surprises if you know about them first."
      >
        <CardGrid columns={2}>
          {FAILURES.map((failure, index) => (
            <Tile key={failure.title} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-white text-base font-semibold tabular-nums text-violet">
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl text-ink">{failure.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-body">{failure.body}</p>
              </div>
            </Tile>
          ))}
        </CardGrid>
        <p className="mt-6 text-base text-body">
          More detail, with fixes, is in the{" "}
          <Link href="/help-center" className="zy-link">
            Help Center
          </Link>
          .
        </p>
      </Section>

      <Section
        id="checklist"
        eyebrow="Before you start"
        title="A five-point check"
        accent="for your first recording."
        lede="If you can answer yes to all five, the first job will tell you what you need to know about the tool."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-5">
          <Tile>
            <ol className="flex flex-col gap-4">
              {CHECKLIST.map((item, index) => (
                <li key={item} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill bg-violet-light text-xs font-semibold tabular-nums text-violet">
                    {index + 1}
                  </span>
                  <span className="text-base leading-relaxed text-body">{item}</span>
                </li>
              ))}
            </ol>
          </Tile>
          <Tile tone="violet" className="flex flex-col justify-between">
            <div>
              <Pill tone="violet">One-time packs</Pill>
              <h3 className="mt-4 text-xl text-ink">The first run costs one credit per started minute</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                A 30-minute standard recording is 30 credits, as long as its
                clips add up to no more than 30 minutes. The Starter pack is $9
                for 100 credits, so you can run three half-hour recordings
                before deciding anything else.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm text-muted">
              <Upload className="size-4 text-violet" aria-hidden="true" />
              <span>No subscription, no renewal.</span>
            </div>
          </Tile>
        </div>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions about the process.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <RelatedLinks links={RELATED} />

      <CtaBand
        title="Run it on a recording"
        accent="you already have."
        body="Pick the episode or interview you know best — you will be able to tell quickly whether the clips are the ones you would have chosen."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Estimate your credits", href: "/tools/video-repurposing-calculator" }}
      />
    </>
  );
}
