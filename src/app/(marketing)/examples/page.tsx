import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ArrowLink,
  Band,
  Head,
  Marks,
  NextLinks,
  Note,
  PageTitle,
  Sheet,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import {
  CaptionPreview,
  SourceTimeline,
  type Moment,
} from "@/components/site/ExamplesInteractive";
import {
  ClipAnatomyFigure,
  ReframeModesFigure,
} from "@/components/site/figures-examples";
import { ClipCarousel } from "@/components/marketing/ClipCarousel";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  title: "ZYBBLE Examples — AI Clips From Long Videos",
  description:
    "Explore examples of AI generated podcast, interview and short video clips with vertical framing and captions created from long form recordings.",
  keywords:
    "AI video examples, podcast clip examples, interview video clips, video repurposing examples",
  path: "/examples",
});

const PODCAST_MOMENTS: Moment[] = [
  {
    id: "p1",
    from: 7,
    to: 10,
    start: "03:12",
    end: "03:41",
    length: "0:29",
    title: "The story that sets up the problem",
    why: "It opens with a concrete situation rather than an introduction, and it ends on a sentence that needs no follow-up. A viewer who has never heard the show can follow it.",
    line: "Nobody told us the second year would be harder.",
  },
  {
    id: "p2",
    from: 27,
    to: 31,
    start: "11:48",
    end: "12:31",
    length: "0:43",
    title: "The one claim the episode makes",
    why: "The guest states a position and gives the reason in the same breath. It is the passage most likely to be argued with in the comments, which is the point.",
    line: "The cost is not the tool. It is the rework.",
  },
  {
    id: "p3",
    from: 44,
    to: 47,
    start: "19:02",
    end: "19:27",
    length: "0:25",
    title: "A short, self-contained answer",
    why: "Short enough to watch to the end on a first scroll, and it answers a question the viewer already has.",
    line: "Write it down once, then cut it three ways.",
  },
  {
    id: "p4",
    from: 64,
    to: 68,
    start: "27:40",
    end: "28:19",
    length: "0:39",
    title: "The turn in the conversation",
    why: "The host pushes back and the guest changes position. A disagreement reads as a story even without context.",
    line: "I used to think the opposite, until this.",
  },
  {
    id: "p5",
    from: 84,
    to: 86,
    start: "36:05",
    end: "36:24",
    length: "0:19",
    title: "The line worth quoting",
    why: "One sentence, delivered cleanly. It works as a clip on its own and as the hook for a longer one.",
    line: "Consistency is a design decision.",
  },
];

const INTERVIEW_MOMENTS: Moment[] = [
  {
    id: "i1",
    from: 12,
    to: 16,
    start: "05:20",
    end: "06:02",
    length: "0:42",
    title: "The answer that does not need the question",
    why: "The guest restates the question before answering, so the clip is complete without the interviewer's voice. That is what makes an interview clip travel.",
    line: "The honest answer is that we got it wrong first.",
  },
  {
    id: "i2",
    from: 38,
    to: 42,
    start: "16:44",
    end: "17:31",
    length: "0:47",
    title: "A specific example with a number in it",
    why: "Concrete detail does the work: one project, one decision, one result. Nothing has to be taken on trust.",
    line: "One client, eleven weeks, one change.",
  },
  {
    id: "i3",
    from: 71,
    to: 74,
    start: "31:10",
    end: "31:38",
    length: "0:28",
    title: "The part where the guest laughs",
    why: "A change of register breaks the pattern of a talking-head interview. It reads as a person rather than a position.",
    line: "That was not in the plan at all.",
  },
];

const WEBINAR_MOMENTS: Moment[] = [
  {
    id: "w1",
    from: 9,
    to: 13,
    start: "04:15",
    end: "05:02",
    length: "0:47",
    title: "The framing before the demo",
    why: "Webinars often bury the useful part behind slides. This is the passage where the presenter says what the problem actually is, in plain language.",
    line: "Most teams do this in the wrong order.",
  },
  {
    id: "w2",
    from: 46,
    to: 50,
    start: "22:30",
    end: "23:14",
    length: "0:44",
    title: "The answer to the question everyone asked",
    why: "A question from the audience, answered directly. The clip carries its own context because the question is repeated aloud.",
    line: "Yes — and here is what it costs.",
  },
  {
    id: "w3",
    from: 82,
    to: 85,
    start: "41:05",
    end: "41:33",
    length: "0:28",
    title: "The takeaway from the close",
    why: "The summary near the end is usually the densest thirty seconds of a webinar. It is also the part most attendees would want to send to a colleague.",
    line: "Three things to take away.",
  },
];

const ANATOMY = [
  {
    title: "The first second",
    body: "A clip starts on a sentence, not on a greeting. If the first words are “so, yeah”, the cut is in the wrong place.",
  },
  {
    title: "The speaker",
    body: "Supported reframing keeps the person talking inside the vertical frame. Check that it did — a crop cannot fix someone who left the shot.",
  },
  {
    title: "The captions",
    body: "They sit inside the area a platform does not cover with its own buttons. Read them for errors before you post; burned-in text cannot be edited afterwards.",
  },
  {
    title: "The last line",
    body: "A good clip ends on a finished thought. If it stops mid-sentence, it will feel like an advert for a longer video, which is the opposite of what you want.",
  },
];

const CHECKS = [
  "The first second gives a reason to keep watching.",
  "The clip makes sense to someone who has not heard the rest of the recording.",
  "The last line is a complete sentence.",
  "The speaker stays in frame for the whole clip.",
  "Every caption word is right, including names and numbers.",
  "Nothing private is in the picture or the audio — a screen share, a phone number, a client's name.",
];

const RELATED = [
  {
    label: "How it works",
    href: "/how-it-works",
    description: "The five stages from upload to download, with what happens at each.",
  },
  {
    label: "Podcast clip maker",
    href: "/podcast-clip-maker",
    description: "What to change in your settings when the source is an audio-first show.",
  },
  {
    label: "How to add captions",
    href: "/blog/how-to-add-captions-to-short-videos",
    description: "A longer read on caption styles, placement and the mistakes that cost views.",
  },
];

export default function ExamplesPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Examples", path: "/examples" },
          ]),
        ])}
      />

      {/* ---- Opening: short, because the clips come first ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Examples" }]} />
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow>Examples</Eyebrow>
            <PageTitle
              lead="What a finished clip"
              trail="actually looks like."
              className="mt-5"
            />
          </div>
          <div>
            <Standfirst>
              Not a grid of thumbnails — a walk through which moments get cut
              from a long recording, why those moments work, and what to check
              before any of them goes out.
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
        </div>
      </Band>

      {/* ---- The ten clips ---- */}
      <Band id="sample-clips" tone="canvas" pad="tight" className="pt-2 sm:pt-4">
        <Head
          kicker="Sample clips"
          title="Ten finished clips."
          lede="Ten clips cut from long recordings, each one captioned and framed vertically. Select a clip to play it."
        />
        <div className="mt-8">
          <ClipCarousel />
        </div>
      </Band>

      {/* ---- Four parts of a clip ---- */}
      <Band id="anatomy" tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-center lg:gap-16">
          <div className="mx-auto w-full max-w-[22rem] rounded-card bg-white p-5">
            <ClipAnatomyFigure />
          </div>
          <div>
            <Head
              kicker="Anatomy"
              title="Four parts of a clip that decide whether it is watched."
              lede="A short clip has almost no room to be vague. These four are where the difference is made."
            />
            <Steps
              className="mt-8"
              items={ANATOMY.map((part) => (
                <>
                  <h3 className="text-xl font-semibold text-ink">{part.title}</h3>
                  <p className="mt-2 max-w-measure text-base leading-relaxed text-body">
                    {part.body}
                  </p>
                </>
              ))}
            />
          </div>
        </div>
      </Band>

      {/* ---- Three recordings, with their moments ---- */}
      <Band id="worked-examples" tone="canvas">
        <Head
          kicker="Worked examples"
          title="Three recordings, with their moments marked."
          lede="Select a marked segment to read what it holds. The timestamps are illustrative: they show the shape of a result, not a measurement of one."
        />
        <div className="mt-10 flex flex-col gap-6 lg:mt-14 lg:gap-8">
          <SourceTimeline
            sourceLabel="A podcast episode, one host and one guest"
            sourceLength="42:10"
            moments={PODCAST_MOMENTS}
          />
          <SourceTimeline
            sourceLabel="An interview, two speakers"
            sourceLength="44:00"
            moments={INTERVIEW_MOMENTS}
          />
          <SourceTimeline
            sourceLabel="A webinar with a slide deck"
            sourceLength="50:00"
            moments={WEBINAR_MOMENTS}
          />
        </div>
        <Note label="What the three have in common" className="mt-10 max-w-[52rem]">
          <p>
            None of the marked moments is a greeting, a piece of housekeeping or
            a transition. Each one is a complete thought that a stranger could
            follow. That is the only test worth applying to a clip: does it
            still make sense to someone who was not in the room?
          </p>
        </Note>
      </Band>

      {/* ---- Captions ---- */}
      <Band id="captions" tone="surface">
        <Head
          kicker="Captions"
          title="Three caption styles, and when each one fits."
          lede="Captions are chosen before the job runs and burned into the picture. Pick the style that matches how the speaker talks."
        />
        <div className="mt-10 lg:mt-14">
          <CaptionPreview />
        </div>
      </Band>

      {/* ---- Reframing ---- */}
      <Band id="reframe" tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div className="rounded-tile bg-surface p-5 sm:p-8">
            <div className="rounded-card bg-white p-4 sm:p-6">
              <ReframeModesFigure />
            </div>
          </div>
          <div>
            <Head
              kicker="Reframing"
              title="The same moment, in a different frame."
              lede="Most long recordings are shot for a wide screen. A vertical clip is a crop of that frame, chosen so the speaker stays the subject."
            />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <h3 className="text-lg font-semibold text-ink">When it works</h3>
                <p className="mt-2 text-base leading-relaxed text-body">
                  One speaker who stays roughly in one place, or two speakers
                  sitting close together. The crop has something to follow, so
                  the vertical frame still looks like it was shot that way.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-ink">When it does not</h3>
                <p className="mt-2 text-base leading-relaxed text-body">
                  A speaker who walks the room, a wide shot of a panel, or a
                  screen share with a small webcam in the corner. No crop can
                  fix those; run the job at 16:9 instead and keep the original
                  frame.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Band>

      {/* ---- Before you post ---- */}
      <Band id="before-you-post" tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start lg:gap-16">
          <div>
            <Head
              kicker="Before you post"
              title="Six things to check on every clip."
              lede="Zybble does not post for you, so this is the last gate. It takes less than a minute per clip."
            />
            <Sheet tone="white" className="mt-8">
              <Marks items={CHECKS} />
            </Sheet>
          </div>
          <Sheet tone="tint" className="lg:mt-24">
            <h3 className="text-xl font-semibold text-ink">
              If a clip fails the check
            </h3>
            <p className="mt-3 text-base leading-relaxed text-body">
              Do not try to rescue it with a different caption. Change the thing
              that was wrong — the prompt, the length range, the number of
              clips — and run the job again. A second pass over the same
              recording costs the same as the first.
            </p>
            <p className="mt-4 text-base leading-relaxed text-body">
              The{" "}
              <Link href="/tools/clip-duration-calculator" className="zy-link">
                clip duration calculator
              </Link>{" "}
              is useful when the problem is length rather than content.
            </p>
          </Sheet>
        </div>
      </Band>

      <Band tone="canvas" pad="tight">
        <NextLinks links={RELATED} />
      </Band>

      <Band tone="ink">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow tone="onDark">Your turn</Eyebrow>
            <h2 className="text-section mt-5 text-white">
              Your recording will have its own moments.
            </h2>
            <p className="text-copy mt-5 max-w-[38rem] text-white/75">
              The examples above are illustrations. The only way to see what
              yours contains is to run it: one credit for each started minute of
              source.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <ButtonLink href="/pricing" variant="onDark" size="lg" withArrow>
              See the packs
            </ButtonLink>
            <ArrowLink href="/how-it-works" tone="onDark">
              Read how it works
            </ArrowLink>
          </div>
        </div>
      </Band>
    </>
  );
}
