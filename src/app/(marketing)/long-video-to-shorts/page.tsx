import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { PLATFORM_SPECS, PLATFORM_SPECS_VERIFIED_ON } from "@/content/platforms";
import {
  Accordion,
  Callout,
  CardGrid,
  CheckList,
  CtaBand,
  DataTable,
  NumberedSteps,
  PageHero,
  RelatedLinks,
  Section,
  Tile,
} from "@/components/pages/kit";
import { DevicesIllustration } from "@/components/pages/illustrations";

export const metadata: Metadata = pageMetadata({
  title: "Turn Long Videos Into Shorts With AI",
  description:
    "Convert long landscape recordings into vertical short videos with AI speaker focused reframing, highlight selection and captions for short form platforms.",
  keywords:
    "long video to Shorts, long video to short clips, YouTube Shorts maker, vertical video converter",
  path: "/long-video-to-shorts",
});

const SPECS = {
  caption: `Short-form platform specifications, verified ${PLATFORM_SPECS_VERIFIED_ON}`,
  columns: ["Platform", "Frame", "Maximum length", "In practice"],
  rows: PLATFORM_SPECS.map((spec) => [
    spec.platform,
    `${spec.resolution} (${spec.ratio})`,
    spec.maxLength,
    spec.practicalNote,
  ]),
};

const PLAN = [
  {
    title: "Split anything longer than three hours",
    body: "Zybble accepts files up to 48 hours but processes only the first three. Cut a longer livestream into parts first; each part is its own job.",
  },
  {
    title: "Ask for more Shorts than you will post",
    body: "A two-hour standard recording costs 120 credits whether you ask for five Shorts or twenty, as long as the Shorts add up to no more than two hours. Ask for fifteen, post the six that work.",
  },
  {
    title: "Keep the range under three minutes",
    body: "Set the longest clip to 90 seconds or less. Everything Zybble produces is inside every platform's limit, with room for a pause at the end.",
  },
  {
    title: "Choose 9:16 and auto reframing",
    body: "Shorts are vertical and full-screen. Auto reframing follows the speaker; if the source is a wide shot with no single subject, use 16:9 and let the platform letterbox it rather than cropping to nothing.",
  },
  {
    title: "Pick captions that survive a small screen",
    body: "Bold captions are the safest on a phone. Karaoke suits fast speech; minimal suits a frame that already carries the message.",
  },
  {
    title: "Watch the first second",
    body: "A Short is judged before it is understood. If the clip opens on “so, yeah”, it is the wrong cut — change the length range or the prompt and run again.",
  },
];

const GOOD_SHORTS = [
  "One idea, finished. The last sentence lands rather than trailing off.",
  "A reason to stay in the first second: a question, a claim, a number, a story starting.",
  "A voice that sounds like a person. Unscripted speech beats a read script.",
  "Captions that are readable without sound, because most people scroll muted.",
  "A frame with one subject. Two speakers at opposite edges do not fit a vertical crop.",
];

const BAD_SHORTS = [
  "Anything that needs the previous minute to make sense.",
  "A clip that ends on a question with no answer.",
  "Housekeeping: “before we start”, “let me share my screen”, “can everyone hear me”.",
  "A passage that is mostly the speaker reading a slide.",
  "A moment that only works if you already like the speaker.",
];

const FAQ = [
  {
    question: "Can a Short be longer than three minutes?",
    answer:
      "Not on YouTube — anything over three minutes is published as a regular video. Zybble's longest clip is 90 seconds, so every clip it produces is inside the limit on every short-form platform.",
  },
  {
    question: "Should I post the same clip to Shorts, Reels and TikTok?",
    answer:
      "The 1080 × 1920 frame is the same on all three, so the file works everywhere. The caption, hashtags and cover image are different per platform, and those are yours to write.",
  },
  {
    question: "What if my video is shot vertically already?",
    answer:
      "Then 9:16 is the original frame and there is nothing to crop. Choose centre reframing or none so the picture is left alone.",
  },
  {
    question: "How many Shorts can one long video produce?",
    answer:
      "Up to twenty per job. How many are usable depends on the recording: a dense two-hour interview contains far more than a scripted talk. The number you set is a maximum, not a promise.",
  },
  {
    question: "Does Zybble upload the Shorts to my channel?",
    answer:
      "No. It does not connect to any account or publish anything. You download the MP4 and upload it yourself.",
  },
];

const RELATED = [
  {
    label: "Clip duration calculator",
    href: "/tools/clip-duration-calculator",
    description: "Check a length in seconds and frames against each platform's limit.",
  },
  {
    label: "Video aspect ratio calculator",
    href: "/tools/video-aspect-ratio-calculator",
    description: "Work out the crop, the scale and the letterbox for any target frame.",
  },
  {
    label: "How to repurpose YouTube videos",
    href: "/blog/how-to-repurpose-youtube-videos",
    description: "A longer guide to choosing and posting Shorts from a long-form catalogue.",
  },
];

export default function LongVideoToShortsPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Long video to Shorts", path: "/long-video-to-shorts" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Long video to Shorts" },
        ]}
        eyebrow="Long video to Shorts"
        title="Two hours in."
        accent="A week of Shorts out."
        lede="Shorts are vertical, under three minutes, and judged in the first second. This page covers the frame, the limit, the kinds of moment that work, and a plan for turning one long recording into a set of Shorts you can actually post."
        actions={[
          { label: "See how it works", href: "/how-it-works" },
          { label: "Estimate the credits", href: "/tools/video-repurposing-calculator" },
        ]}
        aside={<DevicesIllustration />}
      />

      <Section
        eyebrow="Specifications"
        title="The frame and the limit"
        accent="are the same everywhere."
        lede="One 1080 × 1920 file under three minutes is accepted by all three short-form platforms. That is the whole compatibility problem, and it is solved by the export setting."
      >
        <DataTable caption={SPECS.caption} columns={SPECS.columns} rows={SPECS.rows} />
        <Callout title="Platforms change these numbers" className="mt-6">
          <p>
            The figures above were checked on {PLATFORM_SPECS_VERIFIED_ON}. Limits
            move without notice, so treat them as a snapshot. The practical rule
            — one vertical export under three minutes — has been stable for long
            enough to build on.
          </p>
        </Callout>
      </Section>

      <Section
        eyebrow="The plan"
        title="From a two-hour recording"
        accent="to a set of Shorts."
        lede="Six decisions. The first four are made before the job starts; the last two are made while reviewing."
      >
        <NumberedSteps items={PLAN} />
        <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:gap-5">
          <Tile>
            <p className="text-4xl font-semibold tracking-[-0.03em] tabular-nums text-ink">120</p>
            <p className="mt-2 text-base font-medium text-ink">credits for two hours</p>
            <p className="mt-1.5 text-sm leading-relaxed text-body">
              One credit per started minute, as long as the Shorts add up to
              no more than the source.
            </p>
          </Tile>
          <Tile>
            <p className="text-4xl font-semibold tracking-[-0.03em] tabular-nums text-ink">20</p>
            <p className="mt-2 text-base font-medium text-ink">Shorts per job, at most</p>
            <p className="mt-1.5 text-sm leading-relaxed text-body">
              The number you choose is a ceiling. A thin recording returns fewer.
            </p>
          </Tile>
          <Tile>
            <p className="text-4xl font-semibold tracking-[-0.03em] tabular-nums text-ink">90 s</p>
            <p className="mt-2 text-base font-medium text-ink">longest clip Zybble makes</p>
            <p className="mt-1.5 text-sm leading-relaxed text-body">
              Comfortably inside the three-minute limit on every platform.
            </p>
          </Tile>
        </div>
      </Section>

      <Section
        eyebrow="Selection"
        title="What makes a good Short,"
        accent="and what does not."
        lede="The same recording can produce a dozen keepers or none. The difference is almost always in which moments get cut."
      >
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">Keep</h3>
            <CheckList items={GOOD_SHORTS} className="mt-4" />
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">Leave</h3>
            <CheckList items={BAD_SHORTS} className="mt-4" />
          </Tile>
        </div>
      </Section>

      <Section
        eyebrow="Formats"
        title="Which long videos"
        accent="make the best Shorts."
        lede="Anything with speech works. These four tend to produce the most usable clips per hour."
      >
        <CardGrid columns={4}>
          <Tile>
            <h3 className="text-xl text-ink">Livestream replays</h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              Unscripted, long, and full of answers to questions the audience
              asked in the chat.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">Interviews</h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              The question is usually restated in the answer, which makes each
              clip self-contained.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">Panel discussions</h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              Disagreement is a story. Use centre reframing, because a wide panel
              shot has no single subject.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">Video essays</h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              Dense with claims. Ask for more clips than usual and keep the ones
              that state a position.
            </p>
          </Tile>
        </CardGrid>
        <p className="mt-6 text-base text-body">
          For sources where the picture is the point — a screen share, a demo —
          read{" "}
          <Link href="/webinar-to-clips" className="zy-link">
            webinar to clips
          </Link>
          .
        </p>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions about Shorts.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <RelatedLinks links={RELATED} />

      <CtaBand
        title="One long video."
        accent="A set of Shorts, ready to post."
        body="Upload the recording, choose 9:16, and review what comes back. One credit per started minute of source — 100 credits for $9."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Check a clip length", href: "/tools/clip-duration-calculator" }}
      />
    </>
  );
}
