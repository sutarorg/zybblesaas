import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ArrowLink,
  Band,
  FaqList,
  Head,
  Marks,
  NextLinks,
  Note,
  PageTitle,
  Sheet,
  SpecTable,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import { Walkthrough } from "@/components/site/Walkthrough";
import { STAGES } from "@/components/site/walkthrough-stages";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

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
    title: "Transcription",
    body: "The speech in the recording is turned into text with timings. Everything after this works from that text, which is why a recording with no speech has nothing for Zybble to find.",
  },
  {
    title: "Moment detection",
    body: "The transcript is read for passages that stand on their own — a complete thought, a story, a clear claim, an answer that does not need the question. Your prompt, if you wrote one, narrows the search.",
  },
  {
    title: "Cutting",
    body: "Each moment becomes a clip between your shortest and longest lengths. The cut starts and ends on the spoken sentence rather than on a fixed grid.",
  },
  {
    title: "Reframing",
    body: "The frame is cropped to the aspect ratio you chose. In auto mode the crop follows the speaker; in centre mode it stays on the middle of the frame; with reframing off, the whole frame is kept.",
  },
  {
    title: "Captioning",
    body: "Captions are laid over the picture in the style you picked, and the same text is written out as SRT and VTT. Nothing is added to the words that were spoken.",
  },
  {
    title: "Packaging",
    body: "Each clip is rendered as an MP4 with a poster image taken from it. That is the whole output: files, ready to download.",
  },
];

const INPUTS = {
  caption: "What each stage needs from you",
  columns: ["Stage", "Who decides", "What you provide", "What you get back"],
  rows: [
    ["Upload", "You", "A video file, or a link to a video you have the right to use", "The source length, and a cost estimate"],
    ["Settings", "You", "Clip count, lengths, aspect ratio, reframing, caption style, optional prompt", "A job ready to confirm"],
    ["Cost", "You", "Confirmation", "Credits held for the job, shown before it starts"],
    ["Processing", "The job", "Nothing", "Clips, rendered in the background"],
    ["Review and download", "You", "A decision on each clip", "MP4, poster image, SRT and VTT for each clip"],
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

      {/* ---- Opening, with who decides what ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "How it works" }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow>How it works</Eyebrow>
            <PageTitle
              lead="Upload once."
              trail="Get a set of finished clips."
              className="mt-5"
            />
            <Standfirst className="mt-6">
              There are five stages, and you only make decisions in four of
              them. This page walks through each one, then shows what happens to
              the recording in between.
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/pricing" size="lg" withArrow>
                See the packs
              </ButtonLink>
              <ButtonLink href="/features" variant="secondary" size="lg">
                Browse the features
              </ButtonLink>
            </div>
          </div>

          <div className="rounded-tile bg-surface p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-ink">Who decides what</h2>
            <ol className="mt-4 divide-y divide-line">
              {STAGES.map((stage, index) => (
                <li
                  key={stage.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <span className="text-base text-body">
                    <span className="mr-3 text-sm tabular-nums text-muted">
                      {index + 1}
                    </span>
                    {stage.label}
                  </span>
                  <span
                    className={
                      stage.who === "you"
                        ? "text-sm font-semibold text-violet"
                        : "text-sm text-muted"
                    }
                  >
                    {stage.who === "you" ? "You" : "The job"}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Band>

      {/* ---- The walkthrough ---- */}
      <Band id="walkthrough" tone="canvas">
        <Head
          kicker="Walkthrough"
          title="Five stages, start to download."
          lede="Step through them here. Each one shows what happens at that point in the job."
        />
        <div className="mt-10 lg:mt-14">
          <Walkthrough />
        </div>
      </Band>

      {/* ---- Behind the scenes ---- */}
      <Band id="inside" tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Head
              kicker="Under the hood"
              title="What happens while the job runs."
              lede="You do not have to do anything during this part. It is here because knowing what the tool is reading makes it easier to judge the clips it returns."
            />
            <Note label="Why speech matters" className="mt-8">
              <p>
                Every stage after transcription works from words. That is the
                difference between a tool that finds moments and one that cuts
                on a timer: a timer does not know whether a sentence finished.
                If your recording is mostly music or silence, there is nothing
                to find — and Zybble would rather fail cleanly than hand you
                arbitrary slices.
              </p>
            </Note>
          </div>
          <ol className="border-t border-line">
            {INSIDE.map((stage, index) => (
              <li
                key={stage.title}
                className="grid gap-2 border-b border-line py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6"
              >
                <span
                  aria-hidden="true"
                  className="text-sm font-semibold tabular-nums text-violet"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-xl font-semibold text-ink">{stage.title}</h3>
                  <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                    {stage.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Band>

      {/* ---- Responsibilities ---- */}
      <Band id="inputs" tone="canvas">
        <Head
          kicker="Responsibilities"
          title="What each stage needs from you."
          lede="Four of the five stages ask for a decision. The other one runs on its own."
        />
        <SpecTable
          className="mt-10 max-w-[64rem]"
          caption={INPUTS.caption}
          columns={INPUTS.columns}
          rows={INPUTS.rows}
        />
      </Band>

      {/* ---- Failure cases ---- */}
      <Band id="failures" tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-16">
          <Head
            kicker="Honest limits"
            title="The four ways a job goes wrong."
            lede="None of these are surprises if you know about them first."
          >
            <p className="mt-6 text-base leading-relaxed text-body">
              More detail, with fixes, is in the{" "}
              <Link href="/help-center" className="zy-link">
                Help Center
              </Link>
              .
            </p>
          </Head>
          <Steps
            items={FAILURES.map((failure) => (
              <>
                <h3 className="text-xl font-semibold text-ink">{failure.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                  {failure.body}
                </p>
              </>
            ))}
          />
        </div>
      </Band>

      {/* ---- Before you start ---- */}
      <Band id="checklist" tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-start lg:gap-16">
          <div>
            <Head
              kicker="Before you start"
              title="A five-point check for your first recording."
              lede="If you can answer yes to all five, the first job will tell you what you need to know about the tool."
            />
            <Sheet tone="white" className="mt-8">
              <Marks items={CHECKLIST} />
            </Sheet>
          </div>
          <Sheet tone="tint" className="lg:mt-24">
            <p className="text-sm font-semibold text-violet">One-time packs</p>
            <h3 className="mt-3 text-xl font-semibold text-ink">
              The first run costs one credit per started minute
            </h3>
            <p className="mt-3 text-base leading-relaxed text-body">
              A 30-minute standard recording is 30 credits, as long as its clips
              add up to no more than 30 minutes. The Starter pack is $9 for 100
              credits, so you can run three half-hour recordings before
              deciding anything else.
            </p>
            <p className="mt-5 text-sm text-muted">No subscription, no renewal.</p>
          </Sheet>
        </div>
      </Band>

      <Band tone="canvas" pad="tight">
        <FaqList
          id="faq"
          title="Questions about the process."
          items={FAQ.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      <Band tone="canvas" pad="tight">
        <NextLinks links={RELATED} />
      </Band>

      <Band tone="ink">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow tone="onDark">First run</Eyebrow>
            <h2 className="text-section mt-5 text-white">
              Run it on a recording you already have.
            </h2>
            <p className="text-copy mt-5 max-w-[38rem] text-white/75">
              Pick the episode or interview you know best — you will be able to
              tell quickly whether the clips are the ones you would have chosen.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <ButtonLink href="/pricing" variant="onDark" size="lg" withArrow>
              See the packs
            </ButtonLink>
            <ArrowLink href="/tools/video-repurposing-calculator" tone="onDark">
              Estimate your credits
            </ArrowLink>
          </div>
        </div>
      </Band>
    </>
  );
}
