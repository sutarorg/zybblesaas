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
  DoDont,
  PageHero,
  RelatedLinks,
  Section,
  Tile,
} from "@/components/pages/kit";
import { PodcastIllustration, WaveformIllustration } from "@/components/pages/illustrations";

export const metadata: Metadata = pageMetadata({
  title: "AI Podcast Clip Maker",
  description:
    "Turn full podcast episodes and interviews into engaging short clips with AI highlight selection, speaker focused framing and automatic captions.",
  keywords:
    "AI podcast clip maker, podcast clipping software, podcast shorts generator, podcast highlights",
  path: "/podcast-clip-maker",
});

const SETTINGS = {
  caption: "Podcast settings, and why each one",
  columns: ["Setting", "Starting value", "Why"],
  rows: [
    ["Clips", "8 to 12 per hour of episode", "Enough to choose from without reviewing for an hour"],
    ["Shortest", "20 seconds", "Shorter than this and a story has no room to land"],
    ["Longest", "60 seconds", "A podcast clip is a complete thought, not a teaser"],
    ["Aspect ratio", "9:16", "The standard for short-form; 4:5 if the show is video-first on a feed"],
    ["Reframing", "Auto", "Follows whoever is speaking between the two chairs"],
    ["Captions", "Bold or karaoke", "Podcasts are listened to muted far more often than they are watched"],
    ["Prompt", "“Stories, strong opinions, and answers that restate the question”", "The three things that travel from a conversation"],
  ],
};

const MOMENTS = [
  {
    title: "The origin story",
    body: "Why someone started, lost or changed something. It has a beginning and an end, so it survives the cut.",
  },
  {
    title: "The disagreement",
    body: "Two people who do not quite agree, being polite about it. The tension carries the clip.",
  },
  {
    title: "The tactical answer",
    body: "A specific thing to do, said in plain language. This is the clip people send to a colleague.",
  },
  {
    title: "The confession",
    body: "A mistake, admitted. It is the most human thirty seconds in most episodes.",
  },
  {
    title: "The prediction",
    body: "A claim about what will happen, with a reason. It invites a reply, which is the point.",
  },
  {
    title: "The laugh",
    body: "A change of register. It breaks the pattern of a talking-head clip and makes the speakers people rather than positions.",
  },
];

const FAQ = [
  {
    question: "Can I use an audio-only episode?",
    answer:
      "Zybble needs a video file. If you record video alongside the audio, use that. If you only have audio, a static image with the waveform is a common way to make a video file — but a still frame gives the reframing nothing to follow, so choose centre or none and expect a plain result.",
  },
  {
    question: "How do I stop clips ending mid-sentence?",
    answer:
      "Raise the longest length so the cut has room to finish the thought, and ask for more clips so a truncated one can be discarded. A clip that ends on a comma is not a clip.",
  },
  {
    question: "Two speakers, one vertical frame — what should I choose?",
    answer:
      "Auto reframing, which follows whoever is speaking. If the two are seated far apart, the crop will have to jump; in that case 4:5 or 1:1 holds both people better than 9:16.",
  },
  {
    question: "Should I cut the intro and outro?",
    answer:
      "Yes, with the prompt. “Skip introductions, housekeeping and sponsor reads” is the single most useful line to add, because those passages are never the clip.",
  },
  {
    question: "How many clips will an hour-long episode give me?",
    answer:
      "Up to twenty, if you ask for twenty. How many are worth posting depends on the episode. A dense conversation may yield a dozen; a scripted monologue may yield three.",
  },
];

const RELATED = [
  {
    label: "How to make podcast clips",
    href: "/blog/how-to-make-podcast-clips",
    description: "A step-by-step guide from episode to posted clip.",
  },
  {
    label: "Multiple clips from one podcast",
    href: "/blog/multiple-clips-from-one-podcast",
    description: "How to plan a batch so one episode fills a week.",
  },
  {
    label: "Examples",
    href: "/examples",
    description: "A worked example of a 42-minute episode with five moments marked.",
  },
];

export default function PodcastClipMakerPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Podcast clip maker", path: "/podcast-clip-maker" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Podcast clip maker" },
        ]}
        eyebrow="Podcast clip maker"
        title="Every episode already contains"
        accent="its own best clips."
        lede="An hour of conversation holds a handful of moments that would work as short videos on their own. This page is about finding them consistently: the settings that suit a two-speaker show, the six kinds of moment worth cutting, and what to do if you only have the audio."
        actions={[
          { label: "See a worked example", href: "/examples" },
          { label: "See the packs", href: "/pricing" },
        ]}
        aside={<PodcastIllustration />}
      />

      <Section
        eyebrow="The shape of a podcast clip"
        title="It starts on a sentence"
        accent="and ends on one."
        lede="A podcast clip is not a preview of the episode. It is a short conversation that happens to have been recorded inside a longer one."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-5">
          <Tile tone="white">
            <WaveformIllustration />
          </Tile>
          <div className="flex flex-col gap-4">
            <Tile>
              <h3 className="text-xl text-ink">Start</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                On the first word of the thought, not on the breath before it or
                the “so” that introduces it. A listener decides in about a second
                whether to stay.
              </p>
            </Tile>
            <Tile>
              <h3 className="text-xl text-ink">Middle</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                One idea. If the speaker changes subject halfway, the clip should
                have ended at the change.
              </p>
            </Tile>
            <Tile>
              <h3 className="text-xl text-ink">End</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                On the last word of the thought. A clip that stops early feels
                like an advert for the episode, which is the opposite of what you
                want.
              </p>
            </Tile>
          </div>
        </div>
      </Section>

      <Section
        eyebrow="Settings"
        title="Starting settings"
        accent="for a podcast."
        lede="These suit a two-person video podcast. Change one at a time and keep what improves the set."
      >
        <DataTable caption={SETTINGS.caption} columns={SETTINGS.columns} rows={SETTINGS.rows} />
      </Section>

      <Section
        eyebrow="Selection"
        title="Six moments"
        accent="worth cutting."
        lede="They are not all in every episode. A good set has variety, not six of the same."
      >
        <CardGrid columns={3}>
          {MOMENTS.map((moment, index) => (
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
        eyebrow="Recording"
        title="What helps before"
        accent="you upload anything."
        lede="A few minutes of care at recording time saves a lot of clipping later."
      >
        <DoDont
          doesTitle="At the recording"
          dontTitle="What costs you clips"
          does={[
            "Record video with both speakers in frame, seated close enough to share a vertical crop.",
            "Leave a beat between topics. The pause is where a clean cut lives.",
            "Restate the question before answering — it makes the answer portable.",
            "Keep the room quiet. Transcription accuracy drives everything downstream.",
            "Record at a normal bitrate; a 5 GB limit is generous for an hour of talk.",
          ]}
          donts={[
            "A wide shot with the speakers at opposite edges: no crop holds both.",
            "Talking over each other. Crosstalk has no clean sentence to cut on.",
            "Music beds under speech. It is audible in the transcript and in the clip.",
            "A cold open that runs into housekeeping before the first real topic.",
            "Cutting the only take. Record the story twice if it matters.",
          ]}
        />
        <Callout title="If you only have the audio" className="mt-6">
          <p>
            A video file is required. Many shows pair the audio with a still
            image and a waveform to make one. That works, but the result is a
            clip of a picture that never moves: choose centre reframing or none,
            and expect the captions to do the work. The{" "}
            <Link href="/blog/how-to-add-captions-to-short-videos" className="zy-link">
              guide to captions
            </Link>{" "}
            is worth reading for exactly this case.
          </p>
        </Callout>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions about podcast clips.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <RelatedLinks links={RELATED} />

      <CtaBand
        title="Your back catalogue"
        accent="is already recorded."
        body="The episodes you published a year ago are the cheapest content you own: they are finished, they are specific, and nobody has cut them yet. One credit per started minute."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read the podcast guide", href: "/blog/how-to-make-podcast-clips" }}
      />
    </>
  );
}
