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
  PageHero,
  Pill,
  Section,
  Tile,
} from "@/components/pages/kit";
import { PromptBuilder } from "@/components/pages/PromptBuilder";
import { TimelineCutIllustration } from "@/components/pages/illustrations";

export const metadata: Metadata = pageMetadata({
  title: "AI Clip Generator for Video Highlights",
  description:
    "Upload long recordings and let AI identify meaningful highlights, create short clips, process conversations and add captions for social media.",
  keywords:
    "AI clip generator, automatic video clip maker, AI highlight generator, podcast clip generator",
  path: "/ai-clip-generator",
});

const RECIPES = {
  caption: "Starting settings for four kinds of recording",
  columns: ["Recording", "Clips", "Shortest / longest", "Frame", "Prompt"],
  rows: [
    ["Two-person interview", "10", "20 s / 60 s", "9:16, auto", "Answers that restate the question first"],
    ["Solo podcast or monologue", "8", "15 s / 45 s", "9:16, centre", "Stories and strong opinions"],
    ["Webinar with slides", "6", "30 s / 60 s", "16:9 or 4:5, none", "Plain-language explanations, not slide reading"],
    ["Course or tutorial", "10", "20 s / 90 s", "16:9 or 9:16, auto", "Complete steps that stand alone"],
  ],
};

const MOMENT_TYPES = [
  {
    title: "The story",
    body: "A situation, a turn and an outcome. It is the most portable kind of clip because it carries its own context.",
  },
  {
    title: "The claim",
    body: "A position with a reason attached. People share these to agree or to argue, and both are useful.",
  },
  {
    title: "The answer",
    body: "A question restated aloud, then answered. Interviews are full of these, and they are the easiest clips to follow cold.",
  },
  {
    title: "The number",
    body: "A specific figure with what it refers to. Specifics are remembered; adjectives are not.",
  },
  {
    title: "The mistake",
    body: "Something that went wrong and what changed because of it. It is honest in a way that advice is not.",
  },
  {
    title: "The turn",
    body: "A moment where someone changes their mind, or the conversation changes direction. It reads as a story even when nothing else is explained.",
  },
];

const LIMITS = [
  {
    title: "It reads words, not pictures",
    body: "A great visual moment with no speech will not be found. Detection is driven by the transcript.",
  },
  {
    title: "It cannot tell you what your audience likes",
    body: "It finds the passages that stand alone. Whether those are the ones your audience cares about is something only you know.",
  },
  {
    title: "It does not edit",
    body: "No trimming, no reordering, no b-roll, no colour. If a clip needs a different start, change the settings and run again.",
  },
  {
    title: "It does not write",
    body: "Captions come from the speech. There is no hook text, no title card and no description for the post.",
  },
];

const FAQ = [
  {
    question: "What is the best number of clips to ask for?",
    answer:
      "More than you will post. For a standard source the cost does not change unless the clips add up to more than the source, so the question is how much reviewing you are willing to do. For a one-hour recording, ten to fifteen is a sensible request; for a twenty-minute one, five to eight.",
  },
  {
    question: "Should I write a prompt for every job?",
    answer:
      "Only when you are looking for something specific. Without a prompt Zybble looks for moments that stand on their own, which is the right default. A prompt is most useful on a second pass, when the first set missed what you wanted.",
  },
  {
    question: "What happens if the recording has fewer good moments than the number I asked for?",
    answer:
      "You get what could be found. The number you choose is a maximum, not a quota — Zybble will not pad a set with weak moments to reach it.",
  },
  {
    question: "Can I generate clips in more than one language?",
    answer:
      "You can set the spoken language or let Zybble detect it. Nine languages are selectable: English, Spanish, French, German, Portuguese, Italian, Dutch, Hindi and Japanese. Captions are produced in the language that is spoken; Zybble does not translate them.",
  },
  {
    question: "Can I run the same video again with different settings?",
    answer:
      "Yes. Each run is a new job and is charged as one, because each is a full pass over the recording.",
  },
];

export default function AiClipGeneratorPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "AI clip generator", path: "/ai-clip-generator" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "AI clip generator" },
        ]}
        eyebrow="AI clip generator"
        title="Tell it what a good clip is."
        accent="It finds the rest."
        lede="The generator has six controls and one optional prompt. This page explains what each one changes, gives you starting settings for four kinds of recording, and helps you write a prompt in under a minute."
        actions={[
          { label: "Build a prompt", href: "#prompt" },
          { label: "See the settings", href: "/features#controls" },
        ]}
        aside={<TimelineCutIllustration />}
      />

      <Section
        eyebrow="What it looks for"
        title="Six kinds of moment"
        accent="that survive being cut out."
        lede="A clip works when it does not need the rest of the recording. These are the shapes that usually qualify."
      >
        <CardGrid columns={3}>
          {MOMENT_TYPES.map((moment, index) => (
            <Tile key={moment.title}>
              <span className="flex size-9 items-center justify-center rounded-card bg-white text-sm font-semibold tabular-nums text-violet">
                {index + 1}
              </span>
              <h3 className="mt-4 text-xl text-ink">{moment.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-body">{moment.body}</p>
            </Tile>
          ))}
        </CardGrid>
      </Section>

      <Section
        id="prompt"
        eyebrow="Prompt"
        title="Write a prompt"
        accent="in three choices."
        lede="The prompt field takes up to 500 characters of plain language. Pick what you are looking for, the tone, and what to skip; the prompt is composed for you."
      >
        <PromptBuilder />
      </Section>

      <Section
        eyebrow="Recipes"
        title="Starting settings"
        accent="for four recordings."
        lede="These are starting points, not rules. Change one thing at a time and keep what works."
      >
        <DataTable caption={RECIPES.caption} columns={RECIPES.columns} rows={RECIPES.rows} />
        <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">Why the frame differs by recording</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              A two-person interview shot at a table reframes well to 9:16 because
              the speakers are close together. A webinar where the presenter is a
              small rectangle beside a slide deck does not — for those, keep the
              original 16:9 frame or use 4:5 and turn reframing off.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">Why the lengths differ</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              A story needs room to finish: 30 to 60 seconds. A single claim does
              not: 15 to 45. The shortest and longest settings bound every clip,
              so a wide range lets short and long moments through, and a narrow
              range forces a uniform length.
            </p>
          </Tile>
        </div>
      </Section>

      <Section
        eyebrow="Limits"
        title="What the generator"
        accent="cannot do."
        lede="Knowing the edges is what makes the output predictable."
      >
        <CardGrid columns={2}>
          {LIMITS.map((limit) => (
            <Tile key={limit.title}>
              <h3 className="text-xl text-ink">{limit.title}</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">{limit.body}</p>
            </Tile>
          ))}
        </CardGrid>
        <Callout title="One pass, one frame" className="mt-6">
          <p>
            A job produces one aspect ratio. If you need the same moment in 9:16
            and 4:5, run the job twice. That is a second charge — not because
            Zybble wants a second charge, but because a second pass over the
            recording is a second job.
          </p>
        </Callout>
      </Section>

      <Section
        eyebrow="Getting better results"
        title="Three things to try"
        accent="before you change tools."
      >
        <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
          <Tile>
            <Pill tone="violet">Try 1</Pill>
            <h3 className="mt-4 text-xl text-ink">Widen the length range</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              If clips keep ending mid-thought, the longest setting is too low.
              Raise it to 90 seconds and let the short ones stay short.
            </p>
          </Tile>
          <Tile>
            <Pill tone="violet">Try 2</Pill>
            <h3 className="mt-4 text-xl text-ink">Ask for double</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              If half the set is unusable, ask for twice as many next time. For
              a standard source the cost is the same and the reviewing takes a
              few more minutes.
            </p>
          </Tile>
          <Tile>
            <Pill tone="violet">Try 3</Pill>
            <h3 className="mt-4 text-xl text-ink">Name what to skip</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              “Skip sponsor reads and housekeeping” removes the passages you would
              never post anyway, which leaves more room for the ones you would.
            </p>
          </Tile>
        </div>
        <p className="mt-6 text-base text-body">
          The{" "}
          <Link href="/blog/how-ai-video-clipping-works" className="zy-link">
            explainer on how AI clipping works
          </Link>{" "}
          goes into what the generator is actually reading.
        </p>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions about the generator.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <CtaBand
        title="Six controls,"
        accent="one recording, a set of clips."
        body="The first job teaches you more than this page can. The Starter pack is $9 for 100 credits — a hundred minutes of source video."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "See the features", href: "/features" }}
      />
    </>
  );
}
