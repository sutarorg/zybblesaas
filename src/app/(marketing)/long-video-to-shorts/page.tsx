import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { PLATFORM_SPECS, PLATFORM_SPECS_VERIFIED_ON } from "@/content/platforms";
import {
  Band,
  ClosingBand,
  FaqList,
  Head,
  Marks,
  NextLinks,
  Note,
  PageTitle,
  SpecTable,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import { ShortsFrameFigure } from "@/components/site/figures-usecases";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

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

const FIGURES = [
  {
    value: "120",
    label: "credits for two hours",
    body: "One credit per started minute, as long as the Shorts add up to no more than the source.",
  },
  {
    value: "20",
    label: "Shorts per job, at most",
    body: "The number you choose is a ceiling. A thin recording returns fewer.",
  },
  {
    value: "90 s",
    label: "longest clip Zybble makes",
    body: "Comfortably inside the three-minute limit on every platform.",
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

const FORMATS = [
  {
    title: "Livestream replays",
    body: "Unscripted, long, and full of answers to questions the audience asked in the chat.",
  },
  {
    title: "Interviews",
    body: "The question is usually restated in the answer, which makes each clip self-contained.",
  },
  {
    title: "Panel discussions",
    body: "Disagreement is a story. Use centre reframing, because a wide panel shot has no single subject.",
  },
  {
    title: "Video essays",
    body: "Dense with claims. Ask for more clips than usual and keep the ones that state a position.",
  },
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

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail
          items={[{ label: "Home", href: "/" }, { label: "Long video to Shorts" }]}
        />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <Eyebrow>Long video to Shorts</Eyebrow>
            <PageTitle
              lead="Two hours in."
              trail="A week of Shorts out."
              className="mt-5"
            />
            <Standfirst className="mt-6">
              Shorts are vertical, under three minutes, and judged in the first
              second. This page covers the frame, the limit, the kinds of
              moment that work, and a plan for turning one long recording into
              a set of Shorts you can actually post.
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/how-it-works" size="lg" withArrow>
                See how it works
              </ButtonLink>
              <ButtonLink
                href="/tools/video-repurposing-calculator"
                variant="secondary"
                size="lg"
              >
                Estimate the credits
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <ShortsFrameFigure />
          </div>
        </div>
      </Band>

      {/* ---- Specifications ---- */}
      <Band tone="surface">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-end lg:gap-16">
          <Head
            kicker="Specifications"
            title="The frame and the limit are the same everywhere."
            lede="One 1080 × 1920 file under three minutes is accepted by all three short-form platforms. That is the whole compatibility problem, and it is solved by the export setting."
          />
          <Note label="Platforms change these numbers">
            <p>
              The figures were checked on {PLATFORM_SPECS_VERIFIED_ON}. Limits
              move without notice, so treat them as a snapshot. The practical
              rule — one vertical export under three minutes — has been stable
              for long enough to build on.
            </p>
          </Note>
        </div>
        <SpecTable
          className="mt-10 lg:mt-14"
          caption={SPECS.caption}
          columns={SPECS.columns}
          rows={SPECS.rows}
        />
      </Band>

      {/* ---- The plan ---- */}
      <Band tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>The plan</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              From a two-hour recording to a set of Shorts.
            </h2>
            <p className="text-copy mt-4 text-body">
              Six decisions. The first four are made before the job starts; the
              last two are made while reviewing.
            </p>
            <ul className="mt-10 border-t border-line">
              {FIGURES.map((item) => (
                <li
                  key={item.label}
                  className="grid gap-2 border-b border-line py-4 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-6"
                >
                  <span className="text-2xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
                    {item.value}
                  </span>
                  <span>
                    <span className="block text-base font-medium text-ink">
                      {item.label}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">
                      {item.body}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <Steps
            items={PLAN.map((item) => (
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

      {/* ---- Selection ---- */}
      <Band tone="surface">
        <Head
          kicker="Selection"
          title="What makes a good Short, and what does not."
          lede="The same recording can produce a dozen keepers or none. The difference is almost always in which moments get cut."
        />
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-2 lg:gap-16">
          <section aria-labelledby="keep">
            <h3 id="keep" className="text-xl font-semibold text-ink">
              Keep
            </h3>
            <Marks items={GOOD_SHORTS} className="mt-4" />
          </section>
          <section aria-labelledby="leave">
            <h3 id="leave" className="text-xl font-semibold text-ink">
              Leave
            </h3>
            <Marks items={BAD_SHORTS} tone="cross" className="mt-4" />
          </section>
        </div>
      </Band>

      {/* ---- Formats ---- */}
      <Band tone="canvas">
        <Head
          kicker="Formats"
          title="Which long videos make the best Shorts."
          lede="Anything with speech works. These four tend to produce the most usable clips per hour."
        />
        <ul className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-10">
          {FORMATS.map((format) => (
            <li key={format.title}>
              <h3 className="text-xl font-semibold text-ink">{format.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-body">
                {format.body}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-measure text-base leading-relaxed text-body">
          For sources where the picture is the point — a screen share, a demo —
          read{" "}
          <Link href="/webinar-to-clips" className="zy-link">
            webinar to clips
          </Link>
          .
        </p>
      </Band>

      <Band tone="surface">
        <FaqList
          id="faq"
          title="Questions about Shorts."
          items={FAQ.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      <Band tone="surface" pad="tight">
        <NextLinks links={RELATED} />
      </Band>

      <ClosingBand
        kicker="Next step"
        title={
          <>
            One long video.
            <br />
            <span className="font-normal text-white/70">
              A set of Shorts, ready to post.
            </span>
          </>
        }
        body="Upload the recording, choose 9:16, and review what comes back. One credit per started minute of source — 100 credits for $9."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{
          label: "Check a clip length",
          href: "/tools/clip-duration-calculator",
        }}
      />
    </>
  );
}
