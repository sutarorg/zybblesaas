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
  Accordion,
  Callout,
  CardGrid,
  CtaBand,
  DataTable,
  FeatureCard,
  PageHero,
  RelatedLinks,
  Section,
  Tile,
} from "@/components/pages/kit";
import { FeatureExplorer } from "@/components/pages/FeatureExplorer";
import {
  Captions,
  Clip,
  Close,
  Crop,
  Download,
  FileVideo,
  ImageIcon,
  Mic,
  Scroll,
  Sparkle,
} from "@/components/ui/Icons";
import { TimelineCutIllustration } from "@/components/pages/illustrations";

export const metadata: Metadata = pageMetadata({
  title: "ZYBBLE Features — AI Highlights, Captions and Exports",
  description:
    "Explore AI highlight detection, multiple clip generation, automatic captions, speaker focused framing and flexible video exports in one simple workflow.",
  keywords:
    "AI video editing features, AI highlight detection, automatic captions, video reframing, video clip generation",
  path: "/features",
});

const OUTPUTS = [
  {
    icon: <FileVideo className="size-5" />,
    title: "MP4",
    body: "The clip itself, at the aspect ratio you chose, with captions burned in when you asked for them.",
  },
  {
    icon: <ImageIcon className="size-5" />,
    title: "Poster image",
    body: "A frame taken from the clip, for the thumbnail a platform asks for before the video plays.",
  },
  {
    icon: <Scroll className="size-5" />,
    title: "SRT",
    body: "The caption text with timings, for platforms and editors that take a sidecar subtitle file.",
  },
  {
    icon: <Captions className="size-5" />,
    title: "VTT",
    body: "The same captions in the WebVTT format, used by web players and several social platforms.",
  },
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

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Features" },
        ]}
        eyebrow={FEATURES_HERO.eyebrow}
        title={FEATURES_HERO.title}
        accent={FEATURES_HERO.accent}
        lede={FEATURES_HERO.lede}
        actions={FEATURES_HERO.actions}
        aside={<TimelineCutIllustration />}
      />

      <Section
        id="capabilities"
        eyebrow="Capabilities"
        title="Six things happen"
        accent="to every recording."
        lede="Each one is a decision you make before the job starts, not a black box you find out about afterwards."
      >
        <FeatureExplorer items={CAPABILITY_LIST} />
      </Section>

      <Section
        id="controls"
        eyebrow="Settings"
        title="The controls you get"
        accent="before a job starts."
        lede="These are the actual ranges the upload screen accepts. Nothing here is a plan tier — every account has the same controls."
      >
        <DataTable
          caption={SETTINGS_TABLE.caption}
          columns={SETTINGS_TABLE.columns}
          rows={SETTINGS_TABLE.rows}
        />

        <div className="mt-10 lg:mt-14">
          <DataTable
            caption={SOURCE_LIMITS.caption}
            columns={SOURCE_LIMITS.columns}
            rows={SOURCE_LIMITS.rows}
          />
        </div>

        <Callout title="The estimate is shown before you confirm" className="mt-6">
          <p>
            The upload screen works out what the job will cost from the length
            of the source and the clips you ask for — one credit for each
            started minute, or the clip minutes if they come to more — and
            shows it before anything is processed. The credits held for the job
            are released down to what it used.
          </p>
        </Callout>
      </Section>

      <Section
        id="outputs"
        eyebrow="Output"
        title="What comes back"
        accent="for every clip."
        lede="Four files per clip. Download what you need and post it yourself."
      >
        <CardGrid columns={4}>
          {OUTPUTS.map((output) => (
            <FeatureCard
              key={output.title}
              icon={output.icon}
              title={output.title}
              body={output.body}
            />
          ))}
        </CardGrid>
      </Section>

      <Section
        id="formats"
        eyebrow="Source material"
        title="Built for recordings"
        accent="where people talk."
        lede="Highlight detection reads speech, so the closer a recording is to a conversation, the better it works."
      >
        <ul className="flex flex-wrap gap-3">
          {FORMATS.map((format) => (
            <li
              key={format.id}
              className="flex items-center gap-2.5 rounded-pill bg-surface px-5 py-3 text-base font-medium text-ink"
            >
              <Mic className="size-4 text-violet" aria-hidden="true" />
              {format.label}
            </li>
          ))}
        </ul>
        <div className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-5">
          <Tile>
            <h3 className="text-xl text-ink">What works well</h3>
            <ul className="mt-4 flex flex-col gap-3 text-base leading-relaxed text-body">
              <li className="flex items-start gap-3">
                <Sparkle className="mt-1 size-4 shrink-0 text-violet" aria-hidden="true" />
                <span>Clear speech, one or more voices, recorded in a quiet room.</span>
              </li>
              <li className="flex items-start gap-3">
                <Crop className="mt-1 size-4 shrink-0 text-violet" aria-hidden="true" />
                <span>A speaker who stays roughly in one place, so a vertical crop can follow them.</span>
              </li>
              <li className="flex items-start gap-3">
                <Clip className="mt-1 size-4 shrink-0 text-violet" aria-hidden="true" />
                <span>Moments that already stand alone: a story, a claim, an answer, a turn.</span>
              </li>
            </ul>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">What does not</h3>
            <ul className="mt-4 flex flex-col gap-3 text-base leading-relaxed text-body">
              <li className="flex items-start gap-3">
                <Close className="mt-1 size-4 shrink-0 text-muted" aria-hidden="true" />
                <span>Music videos, silent footage and montage edits — there is no speech to find.</span>
              </li>
              <li className="flex items-start gap-3">
                <Close className="mt-1 size-4 shrink-0 text-muted" aria-hidden="true" />
                <span>Heavily crosstalked audio, or a recording where nobody finishes a sentence.</span>
              </li>
              <li className="flex items-start gap-3">
                <Close className="mt-1 size-4 shrink-0 text-muted" aria-hidden="true" />
                <span>Footage you do not have the right to use. A public link is not permission.</span>
              </li>
            </ul>
          </Tile>
        </div>
      </Section>

      <Section
        id="not-doing"
        eyebrow="The boundary"
        title="What Zybble deliberately"
        accent="does not do."
        lede="A tool that tries to do everything does none of it well. These four are on purpose, not on a roadmap."
      >
        <CardGrid columns={2}>
          {NOT_DOING.map((item) => (
            <Tile key={item.title} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-surface-2 text-muted">
                <Close className="size-5" />
              </span>
              <div>
                <h3 className="text-xl text-ink">{item.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-body">{item.body}</p>
              </div>
            </Tile>
          ))}
        </CardGrid>
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-tile bg-surface px-6 py-5">
          <Download className="size-5 text-violet" aria-hidden="true" />
          <p className="text-base text-body">
            The result is a folder of finished clips. What you do with them is
            your decision, and Zybble is not in the middle of it.
          </p>
        </div>
      </Section>

      <Section
        id="faq"
        eyebrow="FAQ"
        title="Questions about the features."
        align="left"
      >
        <Accordion items={FEATURES_FAQ} className="max-w-[56rem]" />
      </Section>

      <RelatedLinks links={FEATURES_RELATED} />

      <CtaBand
        title="Try it on a recording"
        accent="you already have."
        body="The Starter pack is $9 for 100 credits — enough for a 100-minute standard source. One credit covers a started minute of video, as long as the clips add up to no more than the source."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read how it works", href: "/how-it-works" }}
      />
    </>
  );
}
