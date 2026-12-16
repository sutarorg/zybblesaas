import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { FORMATS } from "@/content/formats";
import {
  CAPABILITY_LIST,
  FEATURES_FAQ,
  FEATURES_HERO,
  FEATURES_RELATED,
  NOT_DOING,
  SETTINGS_TABLE,
  SOURCE_LIMITS,
} from "@/content/pages/features";
import {
  ArrowLink,
  Band,
  FaqList,
  Head,
  Ledger,
  Marks,
  NextLinks,
  Note,
  PageTitle,
  Sheet,
  SpecTable,
  Standfirst,
  Trail,
} from "@/components/site/primitives";
import { FeatureExplorer } from "@/components/site/FeatureExplorer";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";
import {
  Broadcast,
  Cap,
  Messages,
  Mic,
  Presentation,
  Users,
} from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "ZYBBLE Features — AI Highlights, Captions and Exports",
  description:
    "Explore AI highlight detection, multiple clip generation, automatic captions, speaker focused framing and flexible video exports in one simple workflow.",
  keywords:
    "AI video editing features, AI highlight detection, automatic captions, video reframing, video clip generation",
  path: "/features",
});

const FORMAT_ICONS = {
  mic: Mic,
  messages: Messages,
  presentation: Presentation,
  users: Users,
  cap: Cap,
  broadcast: Broadcast,
} as const;

const FLOW = [
  {
    step: "Upload",
    title: "One long recording",
    body: "A file, or a link to a video you have the right to use.",
  },
  {
    step: "Settings",
    title: "The frame and the captions",
    body: "Every control has a default. A first job needs none of them.",
  },
  {
    step: "Clips",
    title: "Finished files",
    body: "Preview each clip, then download what you want to keep.",
  },
];

const OUTPUTS = [
  {
    file: "clip-01.mp4",
    name: "MP4",
    body: "The clip itself, at the aspect ratio you chose, with captions burned in when you asked for them.",
  },
  {
    file: "clip-01.jpg",
    name: "Poster image",
    body: "A frame taken from the clip, for the thumbnail a platform asks for before the video plays.",
  },
  {
    file: "clip-01.srt",
    name: "SRT",
    body: "The caption text with timings, for platforms and editors that take a sidecar subtitle file.",
  },
  {
    file: "clip-01.vtt",
    name: "VTT",
    body: "The same captions in the WebVTT format, used by web players and several social platforms.",
  },
];

const WORKS_WELL = [
  "Clear speech, one or more voices, recorded in a quiet room.",
  "A speaker who stays roughly in one place, so a vertical crop can follow them.",
  "Moments that already stand alone: a story, a claim, an answer, a turn.",
];

const DOES_NOT = [
  "Music videos, silent footage and montage edits — there is no speech to find.",
  "Heavily crosstalked audio, or a recording where nobody finishes a sentence.",
  "Footage you do not have the right to use. A public link is not permission.",
];

export default function FeaturesPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Features", path: "/features" },
          ]),
        ])}
      />

      {/* ---- Opening: what goes in, what comes out ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Features" }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow>{FEATURES_HERO.eyebrow}</Eyebrow>
            <PageTitle
              lead={FEATURES_HERO.title}
              trail={FEATURES_HERO.accent}
              className="mt-5"
            />
          </div>
          <div>
            <Standfirst>{FEATURES_HERO.lede}</Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              {FEATURES_HERO.actions.map((action, index) => (
                <ButtonLink
                  key={action.href}
                  href={action.href}
                  variant={index === 0 ? "primary" : "secondary"}
                  size="lg"
                  withArrow={index === 0}
                >
                  {action.label}
                </ButtonLink>
              ))}
            </div>
          </div>
        </div>

        <ol className="mt-12 grid gap-px overflow-hidden rounded-tile bg-line sm:mt-16 lg:grid-cols-3">
          {FLOW.map((item, index) => (
            <li key={item.step} className="flex flex-col bg-surface p-6 sm:p-8">
              <span className="text-sm font-semibold text-violet">
                {index + 1}. {item.step}
              </span>
              <span className="mt-6">
                <FlowDrawing index={index} />
              </span>
              <h2 className="mt-6 text-xl font-semibold text-ink">{item.title}</h2>
              <p className="mt-2 text-base leading-relaxed text-body">{item.body}</p>
            </li>
          ))}
        </ol>
      </Band>

      {/* ---- The six experiences ---- */}
      <Band id="capabilities" tone="canvas">
        <Head
          kicker="What happens"
          title="Six things happen to every recording."
          lede="Each one is a decision you make before the job starts, not a black box you find out about afterwards. Open one to see what it reads and what you control."
        />
        <div className="mt-10 lg:mt-14">
          <FeatureExplorer items={CAPABILITY_LIST} />
        </div>
      </Band>

      {/* ---- The controls, with their real ranges ---- */}
      <Band id="controls" tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-start lg:gap-14">
          <div>
            <Head
              kicker="Settings"
              title="The controls you get before a job starts."
              lede="These are the actual ranges the upload screen accepts. Nothing here is a plan tier — every account has the same controls."
            />
            <SpecTable
              className="mt-10"
              caption={SETTINGS_TABLE.caption}
              columns={SETTINGS_TABLE.columns}
              rows={SETTINGS_TABLE.rows}
            />
          </div>

          <div className="flex flex-col gap-8 lg:pt-16">
            <div>
              <h3 className="text-xl font-semibold text-ink">
                {SOURCE_LIMITS.caption}
              </h3>
              <Ledger
                className="mt-4"
                rows={SOURCE_LIMITS.rows.map(([limit, value, why]) => ({
                  label: limit,
                  value: (
                    <>
                      <span className="block font-medium">{value}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted">
                        {why}
                      </span>
                    </>
                  ),
                }))}
              />
            </div>
            <Note label="The estimate is shown before you confirm">
              <p>
                The upload screen works out what the job will cost from the
                length of the source and the clips you ask for — one credit for
                each started minute, or the clip minutes if they come to more —
                and shows it before anything is processed. The credits held for
                the job are released down to what it used.
              </p>
            </Note>
          </div>
        </div>
      </Band>

      {/* ---- What a clip returns ---- */}
      <Band id="outputs" tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <Head
            kicker="Output"
            title="What comes back for every clip."
            lede="Four files per clip. Download what you need and post it yourself."
          />
          <ul className="border-t border-line">
            {OUTPUTS.map((output) => (
              <li
                key={output.name}
                className="grid gap-2 border-b border-line py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-8"
              >
                <div>
                  <h3 className="text-lg font-semibold text-ink">{output.name}</h3>
                  <p className="font-mono text-sm text-muted">{output.file}</p>
                </div>
                <p className="text-base leading-relaxed text-body">{output.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      {/* ---- What the tool is for, and what it is not ---- */}
      <Band id="formats" tone="surface">
        <Head
          kicker="Source material"
          title="Built for recordings where people talk."
          lede="Highlight detection reads speech, so the closer a recording is to a conversation, the better it works."
        />
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          {FORMATS.map((format) => {
            const Icon = FORMAT_ICONS[format.icon];
            return (
              <li key={format.id} className="flex items-center gap-2.5 text-lg text-ink">
                <Icon className="size-5 text-violet" />
                {format.label}
              </li>
            );
          })}
        </ul>

        <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-12">
          <section aria-labelledby="features-works">
            <h3 id="features-works" className="text-xl font-semibold text-ink">
              What works well
            </h3>
            <Marks items={WORKS_WELL} className="mt-4" />
          </section>
          <section aria-labelledby="features-does-not">
            <h3 id="features-does-not" className="text-xl font-semibold text-ink">
              What does not
            </h3>
            <Marks items={DOES_NOT} tone="cross" className="mt-4" />
          </section>
          {/* The id is the anchor this section has always had. */}
          <section id="not-doing" aria-labelledby="features-not-done">
            <h3 id="features-not-done" className="text-xl font-semibold text-ink">
              What is not done, on purpose
            </h3>
            <Marks
              tone="cross"
              className="mt-4"
              items={NOT_DOING.map((item) => (
                <>
                  <strong className="font-semibold text-ink">{item.title}.</strong>{" "}
                  {item.body}
                </>
              ))}
            />
          </section>
        </div>

        <Sheet tone="white" className="mt-12 max-w-[52rem]">
          <p className="text-copy text-body">
            The result is a folder of finished clips. What you do with them is
            your decision, and Zybble is not in the middle of it.
          </p>
          <ArrowLink href="/how-it-works" className="mt-3">
            See the five stages a recording passes through
          </ArrowLink>
        </Sheet>
      </Band>

      <Band tone="canvas">
        <FaqList
          id="faq"
          title="Questions about the features."
          items={FEATURES_FAQ.map((item) => ({
            question: item.question,
            answer: <p>{item.answer}</p>,
          }))}
        />
      </Band>

      <Band tone="canvas" pad="tight">
        <NextLinks links={FEATURES_RELATED} />
      </Band>

      <Band tone="ink">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
          <div>
            <Eyebrow tone="onDark">Try it</Eyebrow>
            <h2 className="text-section mt-5 text-white">
              Try it on a recording you already have.
            </h2>
            <p className="text-copy mt-5 max-w-[38rem] text-white/75">
              The Starter pack is $9 for 100 credits — enough for a 100-minute
              standard source. One credit covers a started minute of video, as
              long as the clips add up to no more than the source.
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

/** The three-step strip under the title: upload, settings, clips. */
function FlowDrawing({ index }: { index: number }) {
  const stroke = "#6745f5";
  const ink = "#101013";
  const grey = "#d6d6db";
  if (index === 0) {
    return (
      <svg viewBox="0 0 240 96" className="h-auto w-full max-w-[15rem]" aria-hidden="true">
        <rect x="1" y="1" width="238" height="94" rx="12" fill="#ffffff" stroke={grey} strokeDasharray="6 5" />
        <path d="M120 20v30m-10-10 10 10 10-10" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="70" y="60" width="100" height="10" rx="5" fill="#ececef" />
        <rect x="70" y="60" width="62" height="10" rx="5" fill={stroke} />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 240 96" className="h-auto w-full max-w-[15rem]" aria-hidden="true">
        {[22, 48, 74].map((y, row) => (
          <g key={y}>
            <rect x="8" y={y - 4} width="224" height="8" rx="4" fill="#ececef" />
            <rect x="8" y={y - 4} width={[120, 60, 170][row]} height="8" rx="4" fill={ink} />
            <circle cx={[128, 68, 178][row]} cy={y} r="9" fill="#ffffff" stroke={stroke} strokeWidth="2.5" />
          </g>
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 96" className="h-auto w-full max-w-[15rem]" aria-hidden="true">
      {[34, 96, 158].map((x, clip) => (
        <g key={x}>
          <rect x={x} y="6" width="48" height="84" rx="8" fill="#ffffff" stroke={grey} />
          <circle cx={x + 24} cy="34" r="10" fill="#c9c9d2" />
          <rect x={x + 8} y="62" width="32" height="5" rx="2.5" fill={ink} />
          <rect x={x + 14} y="71" width="20" height="5" rx="2.5" fill={clip === 1 ? stroke : "#d6d6db"} />
        </g>
      ))}
    </svg>
  );
}
