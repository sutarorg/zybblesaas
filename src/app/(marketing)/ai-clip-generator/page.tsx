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
  Note,
  PageTitle,
  SpecTable,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import { PromptBuilder } from "@/components/site/PromptBuilder";
import { MomentsFigure } from "@/components/site/figures";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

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

const TRIES = [
  {
    title: "Widen the length range",
    body: "If clips keep ending mid-thought, the longest setting is too low. Raise it to 90 seconds and let the short ones stay short.",
  },
  {
    title: "Ask for double",
    body: "If half the set is unusable, ask for twice as many next time. For a standard source the cost is the same and the reviewing takes a few more minutes.",
  },
  {
    title: "Name what to skip",
    body: "“Skip sponsor reads and housekeeping” removes the passages you would never post anyway, which leaves more room for the ones you would.",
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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "AI clip generator" }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <Eyebrow>AI clip generator</Eyebrow>
            <PageTitle
              lead="Tell it what a good clip is."
              trail="It finds the rest."
              className="mt-5"
            />
            <Standfirst className="mt-6">
              The generator has six controls and one optional prompt. This page
              explains what each one changes, gives you starting settings for
              four kinds of recording, and helps you write a prompt in under a
              minute.
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="#prompt" size="lg" withArrow>
                Build a prompt
              </ButtonLink>
              <ButtonLink href="/features#controls" variant="secondary" size="lg">
                See the settings
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <MomentsFigure />
          </div>
        </div>
      </Band>

      {/* ---- What it looks for ---- */}
      <Band tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>What it looks for</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              Six kinds of moment that survive being cut out.
            </h2>
            <p className="text-copy mt-4 text-body">
              A clip works when it does not need the rest of the recording.
              These are the shapes that usually qualify.
            </p>
          </div>
          <Steps
            items={MOMENT_TYPES.map((moment) => (
              <>
                <h3 className="text-xl font-semibold text-ink">{moment.title}</h3>
                <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                  {moment.body}
                </p>
              </>
            ))}
          />
        </div>
      </Band>

      {/* ---- Prompt ---- */}
      <Band tone="canvas">
        <Head
          id="prompt"
          kicker="Prompt"
          title="Write a prompt in three choices."
          lede="The prompt field takes up to 500 characters of plain language. Pick what you are looking for, the tone, and what to skip; the prompt is composed for you."
        />
        <div className="mt-10 lg:mt-14">
          <PromptBuilder />
        </div>
      </Band>

      {/* ---- Recipes ---- */}
      <Band tone="surface">
        <Head
          kicker="Recipes"
          title="Starting settings for four recordings."
          lede="These are starting points, not rules. Change one thing at a time and keep what works."
        />
        <SpecTable
          className="mt-10 lg:mt-14"
          caption={RECIPES.caption}
          columns={RECIPES.columns}
          rows={RECIPES.rows}
        />
        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="border-t border-line pt-5">
            <h3 className="text-xl font-semibold text-ink">
              Why the frame differs by recording
            </h3>
            <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
              A two-person interview shot at a table reframes well to 9:16
              because the speakers are close together. A webinar where the
              presenter is a small rectangle beside a slide deck does not — for
              those, keep the original 16:9 frame or use 4:5 and turn reframing
              off.
            </p>
          </div>
          <div className="border-t border-line pt-5">
            <h3 className="text-xl font-semibold text-ink">
              Why the lengths differ
            </h3>
            <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
              A story needs room to finish: 30 to 60 seconds. A single claim
              does not: 15 to 45. The shortest and longest settings bound every
              clip, so a wide range lets short and long moments through, and a
              narrow range forces a uniform length.
            </p>
          </div>
        </div>
      </Band>

      {/* ---- Limits ---- */}
      <Band tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-start lg:gap-16">
          <div>
            <Head
              kicker="Limits"
              title="What the generator cannot do."
              lede="Knowing the edges is what makes the output predictable."
            />
            <ul className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2">
              {LIMITS.map((limit) => (
                <li key={limit.title} className="border-t border-line pt-5">
                  <h3 className="text-xl font-semibold text-ink">{limit.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-body">
                    {limit.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <Note label="One pass, one frame" className="lg:mt-24">
            <p>
              A job produces one aspect ratio. If you need the same moment in
              9:16 and 4:5, run the job twice. That is a second charge — not
              because Zybble wants a second charge, but because a second pass
              over the recording is a second job.
            </p>
          </Note>
        </div>
      </Band>

      {/* ---- Getting better results ---- */}
      <Band tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>Getting better results</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              Three things to try before you change tools.
            </h2>
            <p className="mt-6 max-w-measure text-base leading-relaxed text-body">
              The{" "}
              <Link href="/blog/how-ai-video-clipping-works" className="zy-link">
                explainer on how AI clipping works
              </Link>{" "}
              goes into what the generator is actually reading.
            </p>
          </div>
          <Steps
            items={TRIES.map((item) => (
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

      <Band tone="canvas">
        <FaqList
          id="faq"
          title="Questions about the generator."
          items={FAQ.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            Six controls,
            <br />
            <span className="font-normal text-white/70">
              one recording, a set of clips.
            </span>
          </>
        }
        body="The first job teaches you more than this page can. The Starter pack is $9 for 100 credits — a hundred minutes of source video."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "See the features", href: "/features" }}
      />
    </>
  );
}
