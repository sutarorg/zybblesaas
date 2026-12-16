import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  Band,
  ClosingBand,
  FaqList,
  Head,
  NextLinks,
  Note,
  PageTitle,
  Sheet,
  SpecTable,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import { LongToShortFigure } from "@/components/site/figures-usecases";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  title: "AI Video Repurposing Tool for Long Videos",
  description:
    "Repurpose podcasts, interviews, webinars and long recordings into multiple short vertical videos with AI highlight detection, captions and reframing.",
  keywords:
    "AI video repurposing, AI video repurposing software, long form video repurposing, automatic video clipping",
  path: "/ai-video-repurposing",
});

const NOT_THREE_THINGS = [
  {
    title: "It is not a new video",
    body: "Nothing is invented. Every clip is a passage from the recording you uploaded, with a new frame and captions. The words are the words that were spoken.",
  },
  {
    title: "It is not a highlight reel",
    body: "A highlight reel needs the whole video to make sense. A repurposed clip does not: it is chosen because it survives being lifted out of context.",
  },
  {
    title: "It is not posting",
    body: "Zybble produces the files. What you publish, where, and when stays with you — which is the part that needs a human anyway.",
  },
];

const MANUAL_VS = {
  caption: "The same job, done by hand and done by Zybble",
  columns: ["Step", "By hand", "With Zybble"],
  rows: [
    ["Watch the whole recording", "Every minute, including the parts you skip", "Every minute, once"],
    ["Decide where a clip starts and ends", "By judgement, one at a time", "By judgement, applied to the whole transcript"],
    ["Crop to a vertical frame", "Keyframes on a timeline", "A setting: auto, centre or none"],
    ["Add captions", "Transcribe, then type or align by hand", "Generated from the speech and burned in"],
    ["Export", "Per clip, per ratio", "MP4, poster, SRT and VTT with every clip"],
    ["Post", "Upload to each platform", "Still yours to do — Zybble does not post"],
  ],
};

const WORKFLOW = [
  {
    title: "Start with a recording that is already worth hearing",
    body: "Repurposing multiplies what is there. It cannot make a dull conversation interesting, and it should not try. The best sources are unscripted and specific: an interview, a Q&A, a debate, a working session.",
  },
  {
    title: "Say what you are looking for",
    body: "A short prompt — “find the moments where someone gives a concrete example” — steers the selection far better than re-running with the same settings. Keep it under 500 characters and in plain language.",
  },
  {
    title: "Ask for more clips than you need",
    body: "For a standard source the number of clips does not change the cost unless the clips add up to more than the source, so ask for ten or fifteen and keep the four that work. Choosing is faster than re-running.",
  },
  {
    title: "Review against one test",
    body: "Does the clip make sense to someone who was not there? If it needs the previous five minutes, it is not a clip.",
  },
  {
    title: "Post the same clip in more than one place",
    body: "A 9:16 clip fits Shorts, Reels and TikTok without change. Use the 4:5 or 1:1 version for a feed, and the 16:9 version where the original frame matters.",
  },
  {
    title: "Keep a note of what worked",
    body: "The kinds of moments that hold attention in your niche are knowable. After a few rounds you will know which prompt and length range produce keepers, and the process gets faster.",
  },
];

const GOOD_SOURCES = [
  {
    title: "Unscripted speech",
    body: "People thinking out loud repeat themselves, hesitate and correct — which is exactly the texture that makes a short clip feel real rather than rehearsed.",
  },
  {
    title: "More than one voice",
    body: "A second person asks the question the viewer is thinking. Two-speaker clips also give the reframing something to follow.",
  },
  {
    title: "Specifics",
    body: "Numbers, names, dates and examples. A clip that says “we cut costs by a third” travels further than one that says “we saved money”.",
  },
  {
    title: "A clear point of view",
    body: "A claim someone is willing to defend gives the clip a spine. Agreement is pleasant; a position is memorable.",
  },
];

const POOR_SOURCES = [
  {
    title: "Scripted, read-aloud video",
    body: "Every sentence is the same weight, so nothing stands out. The result is a set of clips that all sound alike.",
  },
  {
    title: "Music and montage",
    body: "There is no speech to transcribe, so there is nothing for detection to work from. The job fails rather than guessing.",
  },
  {
    title: "Recordings where the picture matters more than the words",
    body: "A product demo, a dance, a recipe. Short clips of these need an editor's eye, not a transcript.",
  },
  {
    title: "Footage you do not have the right to use",
    body: "Repurposing someone else's video does not make it yours. A public link is not permission.",
  },
];

const ECONOMICS = [
  {
    value: "60",
    label: "credits for a one-hour recording",
    body: "Whether you ask for three clips or twenty, as long as the clips add up to no more than an hour. The Starter pack covers one hour and forty minutes.",
  },
  {
    value: "0",
    label: "credits for a failed job",
    body: "A job that fails, is cancelled, or returns no clips releases the whole reservation back to your balance.",
  },
  {
    value: "1",
    label: "pass over the recording",
    body: "You do not pay per clip, per ratio or per download. A second aspect ratio is a second job, because it is a second pass.",
  },
];

const FAQ = [
  {
    question: "Is repurposing the same as editing?",
    answer:
      "No. Editing decides what a video is; repurposing decides which parts of an existing video become something else. Zybble does the second and none of the first, which is why it has no timeline.",
  },
  {
    question: "Will the clips be the same every time I run the same video?",
    answer:
      "Not necessarily. Selection is a judgement about the content, and a different prompt, length range or clip count will produce a different set. Treat a re-run as a second pass, not a retry.",
  },
  {
    question: "How many clips should I ask for?",
    answer:
      "More than you intend to post. A job is charged the greater of its source minutes and the total minutes of its clips, so for a standard source the only cost of asking for fifteen instead of five is the time you spend reviewing. From a one-hour recording, ten to fifteen is a reasonable request.",
  },
  {
    question: "Does Zybble post the clips for me?",
    answer:
      "No. It does not publish, schedule or connect to any social account. You download the files and post them wherever you like.",
  },
  {
    question: "Can I repurpose a recording I did not make?",
    answer:
      "Only if you have the right to use it — a licence, permission, or ownership. Zybble cannot check that for you, and the responsibility is yours.",
  },
];

const RELATED = [
  {
    label: "AI clip generator",
    href: "/ai-clip-generator",
    description: "The settings, prompts and recipes for getting better clips out of the same recording.",
  },
  {
    label: "Long video to Shorts",
    href: "/long-video-to-shorts",
    description: "The three-minute rule, the 9:16 frame and a plan for a two-hour livestream.",
  },
  {
    label: "Podcast clip maker",
    href: "/podcast-clip-maker",
    description: "What changes when the source is an audio-first show with two speakers.",
  },
  {
    label: "Webinar to clips",
    href: "/webinar-to-clips",
    description: "How to find the useful parts of a slide-heavy recording.",
  },
  {
    label: "For creators",
    href: "/for-content-creators",
    description: "A week of posts from one recording, on a one-time pack.",
  },
  {
    label: "For agencies",
    href: "/for-agencies",
    description: "Running several clients through one workflow, and what Zybble does not have for teams.",
  },
];

export default function AiVideoRepurposingPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "AI video repurposing", path: "/ai-video-repurposing" },
          ]),
        ])}
      />

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail
          items={[{ label: "Home", href: "/" }, { label: "AI video repurposing" }]}
        />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <Eyebrow>AI video repurposing</Eyebrow>
            <PageTitle
              lead="The recording is finished."
              trail="The clips are not."
              className="mt-5"
            />
            <Standfirst className="mt-6">
              Repurposing means taking one long video and cutting the parts
              that stand on their own into short, captioned clips. Done by hand
              it is a second full day of work. This page explains what Zybble
              automates, what it leaves to you, and what kind of recording
              makes it worthwhile.
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/how-it-works" size="lg" withArrow>
                See how it works
              </ButtonLink>
              <ButtonLink href="/pricing" variant="secondary" size="lg">
                See the packs
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <LongToShortFigure />
          </div>
        </div>
      </Band>

      {/* ---- The idea ---- */}
      <Band tone="surface">
        <Head
          kicker="The idea"
          title="One recording, several short videos."
          lede="A long video is written for one audience on one occasion. The same material contains a dozen smaller pieces, each of which could be a complete short video for a different person on a different day."
        />
        <ul className="mt-10 grid gap-8 border-t border-line pt-8 lg:mt-14 lg:grid-cols-3 lg:gap-12">
          {NOT_THREE_THINGS.map((item) => (
            <li key={item.title}>
              <h3 className="text-xl font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-body">{item.body}</p>
            </li>
          ))}
        </ul>
      </Band>

      {/* ---- By hand vs by tool ---- */}
      <Band tone="canvas">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-end lg:gap-16">
          <Head
            kicker="By hand vs by tool"
            title="The same job, six steps either way."
            lede="Nothing in the “By hand” column is creative. That is why it is the part a tool can take."
          />
          <Note label="What stays manual">
            <p>
              Deciding whether a clip is good, writing a caption for the post,
              choosing a thumbnail, and publishing. Those four need someone who
              knows the audience. Zybble does not try to guess them.
            </p>
          </Note>
        </div>
        <SpecTable
          className="mt-10 lg:mt-14"
          caption={MANUAL_VS.caption}
          columns={MANUAL_VS.columns}
          rows={MANUAL_VS.rows}
        />
      </Band>

      {/* ---- Workflow ---- */}
      <Band tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>Workflow</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              Six habits that make repurposing pay.
            </h2>
            <p className="text-copy mt-4 text-body">
              None of them require a new tool. They are the difference between
              a folder of clips and a publishing rhythm.
            </p>
          </div>
          <Steps
            items={WORKFLOW.map((item) => (
              <>
                <h3 className="text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                  {item.body}
                </p>
              </>
            ))}
          />
        </div>
      </Band>

      {/* ---- Source material ---- */}
      <Band tone="canvas">
        <Head
          kicker="Source material"
          title="What repurposes well, and what does not."
          lede="The tool reads speech, so the recording's character decides the result more than any setting."
        />
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-2 lg:gap-16">
          <section aria-labelledby="good-sources">
            <h3 id="good-sources" className="text-xl font-semibold text-ink">
              Good sources
            </h3>
            <dl className="mt-4 border-t border-line">
              {GOOD_SOURCES.map((item) => (
                <div key={item.title} className="border-b border-line py-4">
                  <dt className="text-base font-semibold text-ink">{item.title}</dt>
                  <dd className="mt-1 text-base leading-relaxed text-body">
                    {item.body}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="poor-sources">
            <h3 id="poor-sources" className="text-xl font-semibold text-ink">
              Poor sources
            </h3>
            <dl className="mt-4 border-t border-line">
              {POOR_SOURCES.map((item) => (
                <div key={item.title} className="border-b border-line py-4">
                  <dt className="text-base font-semibold text-ink">{item.title}</dt>
                  <dd className="mt-1 text-base leading-relaxed text-body">
                    {item.body}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </Band>

      {/* ---- The economics ---- */}
      <Band tone="surface">
        <Head
          kicker="The economics"
          title="What it costs to repurpose an hour."
          lede="One credit for each started minute of the source, or the total minutes of the clips if they come to more."
        />
        <ul className="mt-10 grid gap-8 border-t border-line pt-8 lg:mt-14 lg:grid-cols-3 lg:gap-12">
          {ECONOMICS.map((item) => (
            <li key={item.label}>
              <p className="text-5xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
                {item.value}
              </p>
              <h3 className="mt-3 text-lg font-medium text-ink">{item.label}</h3>
              <p className="mt-2 text-base leading-relaxed text-body">{item.body}</p>
            </li>
          ))}
        </ul>
        <Sheet tone="white" className="mt-12 max-w-[52rem]">
          <p className="text-copy text-body">
            The{" "}
            <Link href="/tools/video-repurposing-calculator" className="zy-link">
              repurposing calculator
            </Link>{" "}
            turns a publishing schedule into a credit estimate.
          </p>
        </Sheet>
      </Band>

      <Band tone="canvas">
        <FaqList
          id="faq"
          title="Questions about repurposing."
          items={FAQ.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      <Band tone="canvas" pad="tight">
        <NextLinks
          title="Where to go next"
          links={RELATED}
        />
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            Start with the recording
            <br />
            <span className="font-normal text-white/70">you know best.</span>
          </>
        }
        body="Not your best one — the one you can judge. You will know within one job whether the clips are the ones you would have chosen."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read how it works", href: "/how-it-works" }}
      />
    </>
  );
}
