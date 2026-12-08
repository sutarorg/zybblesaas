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
  NumberedSteps,
  PageHero,
  RelatedLinks,
  Section,
  Tile,
} from "@/components/pages/kit";
import { BacklogIllustration } from "@/components/pages/illustrations";

export const metadata: Metadata = pageMetadata({
  title: "AI Video Repurposing Tool for Long Videos",
  description:
    "Repurpose podcasts, interviews, webinars and long recordings into multiple short vertical videos with AI highlight detection, captions and reframing.",
  keywords:
    "AI video repurposing, AI video repurposing software, long form video repurposing, automatic video clipping",
  path: "/ai-video-repurposing",
});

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

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "AI video repurposing" },
        ]}
        eyebrow="AI video repurposing"
        title="The recording is finished."
        accent="The clips are not."
        lede="Repurposing means taking one long video and cutting the parts that stand on their own into short, captioned clips. Done by hand it is a second full day of work. This page explains what Zybble automates, what it leaves to you, and what kind of recording makes it worthwhile."
        actions={[
          { label: "See how it works", href: "/how-it-works" },
          { label: "See the packs", href: "/pricing" },
        ]}
        aside={<BacklogIllustration />}
      />

      <Section
        eyebrow="The idea"
        title="One recording,"
        accent="several short videos."
        lede="A long video is written for one audience on one occasion. The same material contains a dozen smaller pieces, each of which could be a complete short video for a different person on a different day."
      >
        <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">It is not a new video</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              Nothing is invented. Every clip is a passage from the recording you
              uploaded, with a new frame and captions. The words are the words
              that were spoken.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">It is not a highlight reel</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              A highlight reel needs the whole video to make sense. A repurposed
              clip does not: it is chosen because it survives being lifted out of
              context.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">It is not posting</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              Zybble produces the files. What you publish, where, and when stays
              with you — which is the part that needs a human anyway.
            </p>
          </Tile>
        </div>
      </Section>

      <Section
        eyebrow="By hand vs by tool"
        title="The same job,"
        accent="six steps either way."
        lede="Nothing in the left-hand column is creative. That is why it is the part a tool can take."
      >
        <DataTable caption={MANUAL_VS.caption} columns={MANUAL_VS.columns} rows={MANUAL_VS.rows} />
        <Callout title="What stays manual" className="mt-6">
          <p>
            Deciding whether a clip is good, writing a caption for the post,
            choosing a thumbnail, and publishing. Those four need someone who
            knows the audience. Zybble does not try to guess them.
          </p>
        </Callout>
      </Section>

      <Section
        eyebrow="Workflow"
        title="Six habits"
        accent="that make repurposing pay."
        lede="None of them require a new tool. They are the difference between a folder of clips and a publishing rhythm."
      >
        <NumberedSteps items={WORKFLOW} />
      </Section>

      <Section
        eyebrow="Source material"
        title="What repurposes well,"
        accent="and what does not."
        lede="The tool reads speech, so the recording's character decides the result more than any setting."
      >
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">Good sources</h3>
            <div className="mt-4 flex flex-col gap-4">
              {GOOD_SOURCES.map((item) => (
                <div key={item.title}>
                  <h4 className="text-base font-semibold text-ink">{item.title}</h4>
                  <p className="mt-1 text-base leading-relaxed text-body">{item.body}</p>
                </div>
              ))}
            </div>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">Poor sources</h3>
            <div className="mt-4 flex flex-col gap-4">
              {POOR_SOURCES.map((item) => (
                <div key={item.title}>
                  <h4 className="text-base font-semibold text-ink">{item.title}</h4>
                  <p className="mt-1 text-base leading-relaxed text-body">{item.body}</p>
                </div>
              ))}
            </div>
          </Tile>
        </div>
      </Section>

      <Section
        eyebrow="The economics"
        title="What it costs"
        accent="to repurpose an hour."
        lede="One credit for each started minute of the source, or the total minutes of the clips if they come to more."
      >
        <CardGrid columns={3}>
          <Tile>
            <p className="text-4xl font-semibold tracking-[-0.03em] tabular-nums text-ink">60</p>
            <p className="mt-2 text-base font-medium text-ink">credits for a one-hour recording</p>
            <p className="mt-1.5 text-sm leading-relaxed text-body">
              Whether you ask for three clips or twenty, as long as the clips
              add up to no more than an hour. The Starter pack covers one hour
              and forty minutes.
            </p>
          </Tile>
          <Tile>
            <p className="text-4xl font-semibold tracking-[-0.03em] tabular-nums text-ink">0</p>
            <p className="mt-2 text-base font-medium text-ink">credits for a failed job</p>
            <p className="mt-1.5 text-sm leading-relaxed text-body">
              A job that fails, is cancelled, or returns no clips releases the
              whole reservation back to your balance.
            </p>
          </Tile>
          <Tile>
            <p className="text-4xl font-semibold tracking-[-0.03em] tabular-nums text-ink">1</p>
            <p className="mt-2 text-base font-medium text-ink">pass over the recording</p>
            <p className="mt-1.5 text-sm leading-relaxed text-body">
              You do not pay per clip, per ratio or per download. A second
              aspect ratio is a second job, because it is a second pass.
            </p>
          </Tile>
        </CardGrid>
        <p className="mt-6 text-base text-body">
          The{" "}
          <Link href="/tools/video-repurposing-calculator" className="zy-link">
            repurposing calculator
          </Link>{" "}
          turns a publishing schedule into a credit estimate.
        </p>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions about repurposing.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <RelatedLinks
        title="Where to go next"
        lede="The pages below go deeper on a format, a platform or a kind of team."
        links={RELATED}
      />

      <CtaBand
        title="Start with the recording"
        accent="you know best."
        body="Not your best one — the one you can judge. You will know within one job whether the clips are the ones you would have chosen."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read how it works", href: "/how-it-works" }}
      />
    </>
  );
}
