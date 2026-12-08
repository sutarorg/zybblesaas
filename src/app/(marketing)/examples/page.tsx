import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  Callout,
  CheckList,
  CtaBand,
  PageHero,
  RelatedLinks,
  Section,
  Tile,
} from "@/components/pages/kit";
import {
  CaptionPreview,
  SourceTimeline,
  type Moment,
} from "@/components/pages/ExamplesInteractive";
import { ClipCarousel } from "@/components/marketing/ClipCarousel";
import {
  ClipAnatomyIllustration,
  ReframeIllustration,
} from "@/components/pages/illustrations";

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
    description: "The five steps from upload to download, with the screen for each.",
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

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Examples" },
        ]}
        eyebrow="Examples"
        title="What a finished clip"
        accent="actually looks like."
        lede="Not a grid of thumbnails — a walk through which moments get cut from a long recording, why those moments work, and what to check before any of them goes out."
        actions={[
          { label: "See how it works", href: "/how-it-works" },
          { label: "See the packs", href: "/pricing" },
        ]}
        aside={<ClipAnatomyIllustration />}
      />

      <Section
        id="anatomy"
        eyebrow="Anatomy"
        title="Four parts of a clip"
        accent="that decide whether it is watched."
        lede="A short clip has almost no room to be vague. These four are where the difference is made."
      >
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          {ANATOMY.map((part, index) => (
            <Tile key={part.title} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-white text-base font-semibold tabular-nums text-violet">
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl text-ink">{part.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-body">{part.body}</p>
              </div>
            </Tile>
          ))}
        </div>
      </Section>

      <Section
        id="sample-clips"
        eyebrow="Sample clips"
        title="Ten finished clips,"
        accent="straight from the carousel."
        lede="The same row that runs on the home page: ten clips cut from long recordings, each one captioned and framed vertically. Select a clip to play it."
      >
        <ClipCarousel />
      </Section>

      <Section
        id="worked-examples"
        eyebrow="Worked examples"
        title="Three recordings,"
        accent="with their moments marked."
        lede="Select a marked segment to read what it holds. The timestamps are illustrative: they show the shape of a result, not a measurement of one."
      >
        <div className="flex flex-col gap-4 lg:gap-5">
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
        <Callout title="What the three have in common" className="mt-6">
          <p>
            None of the marked moments is a greeting, a piece of housekeeping or
            a transition. Each one is a complete thought that a stranger could
            follow. That is the only test worth applying to a clip: does it still
            make sense to someone who was not in the room?
          </p>
        </Callout>
      </Section>

      <Section
        id="captions"
        eyebrow="Captions"
        title="Three caption styles,"
        accent="and when each one fits."
        lede="Captions are chosen before the job runs and burned into the picture. Pick the style that matches how the speaker talks."
      >
        <CaptionPreview />
      </Section>

      <Section
        id="reframe"
        eyebrow="Reframing"
        title="The same moment,"
        accent="in a different frame."
        lede="Most long recordings are shot for a wide screen. A vertical clip is a crop of that frame, chosen so the speaker stays the subject."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-5">
          <Tile tone="white">
            <ReframeIllustration />
          </Tile>
          <div className="flex flex-col gap-4">
            <Tile>
              <h3 className="text-xl text-ink">When it works</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                One speaker who stays roughly in one place, or two speakers
                sitting close together. The crop has something to follow, so the
                vertical frame still looks like it was shot that way.
              </p>
            </Tile>
            <Tile>
              <h3 className="text-xl text-ink">When it does not</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                A speaker who walks the room, a wide shot of a panel, or a screen
                share with a small webcam in the corner. No crop can fix those;
                run the job at 16:9 instead and keep the original frame.
              </p>
            </Tile>
          </div>
        </div>
      </Section>

      <Section
        id="before-you-post"
        eyebrow="Before you post"
        title="Six things to check"
        accent="on every clip."
        lede="Zybble does not post for you, so this is the last gate. It takes less than a minute per clip."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-5">
          <Tile>
            <CheckList items={CHECKS} />
          </Tile>
          <Tile tone="violet">
            <h3 className="text-xl text-ink">If a clip fails the check</h3>
            <p className="mt-2.5 text-base leading-relaxed text-body">
              Do not try to rescue it with a different caption. Change the thing
              that was wrong — the prompt, the length range, the number of clips
              — and run the job again. A second pass over the same recording
              costs the same as the first.
            </p>
            <p className="mt-4 text-base leading-relaxed text-body">
              The{" "}
              <Link href="/tools/clip-duration-calculator" className="zy-link">
                clip duration calculator
              </Link>{" "}
              is useful when the problem is length rather than content.
            </p>
          </Tile>
        </div>
      </Section>

      <RelatedLinks links={RELATED} />

      <CtaBand
        title="Your recording will"
        accent="have its own moments."
        body="The examples above are illustrations. The only way to see what yours contains is to run it: one credit for each started minute of source."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read how it works", href: "/how-it-works" }}
      />
    </>
  );
}
