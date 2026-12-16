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
  NextLinks,
  Note,
  PageTitle,
  SpecTable,
  Standfirst,
  Steps,
  Trail,
} from "@/components/site/primitives";
import {
  SegmentMapFigure,
  SlideLayoutFigure,
} from "@/components/site/figures-usecases";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Section";

export const metadata: Metadata = pageMetadata({
  title: "Turn Webinars Into Short Clips With AI",
  description:
    "Repurpose webinar recordings into short videos for audience engagement, content marketing, lead nurturing and reusable sales resources with AI.",
  keywords:
    "webinar to clips, webinar video repurposing, AI webinar clipping, webinar highlights",
  path: "/webinar-to-clips",
});

const SEGMENTS = {
  caption: "A typical 60-minute webinar, by clip potential",
  columns: ["Segment", "Typical length", "Clip potential", "What to do"],
  rows: [
    ["Housekeeping and agenda", "3–5 min", "None", "Exclude in the prompt"],
    ["The framing talk", "5–10 min", "High", "The plain-language problem statement is usually the best clip"],
    ["Slides with narration", "20–30 min", "Mixed", "Keep only passages where the speaker explains rather than reads"],
    ["Product demo", "10–15 min", "Low for speech, high for picture", "Use 16:9 and treat the clip as a screen recording"],
    ["Audience Q&A", "10–15 min", "Very high", "Questions are restated aloud, so each answer is self-contained"],
    ["Close and recap", "3–5 min", "High", "The recap is the densest summary in the whole recording"],
  ],
};

const PLAN = [
  {
    title: "Export the recording with the speaker visible",
    body: "Most webinar tools record a layout with slides and a small camera tile. If you can choose, record the speaker larger — or record a separate camera feed. A tile the size of a postage stamp cannot be cropped into a vertical clip.",
  },
  {
    title: "Pick the frame after you look at the layout",
    body: "Speaker on camera, full size: 9:16 with auto reframing. Slides with a small tile: 16:9 with reframing off, or 4:5 if the slides are legible at that size. Decide by what the viewer needs to see, not by what is fashionable.",
  },
  {
    title: "Aim the prompt at explanations and Q&A",
    body: "“Plain-language explanations and answers to audience questions; skip slide reading and housekeeping” removes the two least useful kinds of passage in one line.",
  },
  {
    title: "Ask for ten and keep four",
    body: "A 60-minute standard webinar costs 60 credits whatever the count, as long as the clips add up to no more than an hour. The Q&A and the recap usually supply the keepers; the demo supplies the screen recordings.",
  },
  {
    title: "Use the clips where the audience already is",
    body: "The framing talk and the Q&A answers work as short-form video. The demo is better as a 16:9 clip embedded on a page or in an email, where the detail is legible.",
  },
];

const PICTURE = [
  {
    title: "Speaker full-frame",
    body: "Use 9:16 with auto reframing. The slide content is lost, so the speaker has to carry the meaning — which is true of any good short clip.",
  },
  {
    title: "Slides with a small tile",
    body: "Use 16:9 and turn reframing off. The clip is a short screen recording with captions, which is a perfectly good asset for a help page, an email or a community post.",
  },
  {
    title: "Both, if you can",
    body: "Some webinar tools record the camera separately. If yours does, run the camera feed at 9:16 and the composite at 16:9. Two jobs, two charges — and two genuinely different assets.",
  },
];

const USES = [
  {
    title: "Short-form feeds",
    body: "The framing talk and the Q&A answers, at 9:16 with bold captions. These introduce the topic to people who have never heard of you.",
  },
  {
    title: "The follow-up email",
    body: "One clip per question you were asked most. A 16:9 demo clip answers a question better than a paragraph of text.",
  },
  {
    title: "Sales and support pages",
    body: "The recap, embedded next to the thing it describes. It is the clearest explanation of the product you have, because it is unscripted.",
  },
];

const FAQ = [
  {
    question: "The presenter is a tiny rectangle next to the slides. What can I do?",
    answer:
      "Cropping that tile to 9:16 gives a low-resolution, tightly framed picture. Better options: keep 16:9 so the slides stay legible, use 4:5 if the slide content is simple, or re-record the key explanation with the camera full-frame. Zybble cannot add resolution that is not in the source.",
  },
  {
    question: "Are slides readable in a vertical clip?",
    answer:
      "Usually not. A slide designed for a 16:9 screen loses its meaning when cropped. If the slide carries the message, export at 16:9. If the speaker carries the message, crop to the speaker and let the captions carry the words.",
  },
  {
    question: "What about the Q&A section?",
    answer:
      "It is the best part of a webinar for clipping. Questions are usually repeated aloud before they are answered, so each answer is a complete clip. Ask for more clips than you think you need and expect the Q&A to supply most of the keepers.",
  },
  {
    question: "Can I clip a webinar that was recorded without the audience questions?",
    answer:
      "Yes, but you lose the most portable material. Without the question, an answer often starts with a pronoun — “it depends on the size” — and needs the question to make sense. The prompt can ask for “answers that restate the question”, which helps when the speaker does that naturally.",
  },
  {
    question: "How long should a webinar clip be?",
    answer:
      "Explanations need 30 to 60 seconds; a single crisp answer can be 15 to 30. Set the range to 20–60 seconds and let the material decide.",
  },
];

const RELATED = [
  {
    label: "How to repurpose webinars",
    href: "/blog/how-to-repurpose-webinars",
    description: "A full guide to choosing, cutting and using webinar clips.",
  },
  {
    label: "Video aspect ratio calculator",
    href: "/tools/video-aspect-ratio-calculator",
    description: "See what a 16:9 source becomes at 9:16, 4:5 and 1:1.",
  },
  {
    label: "For agencies",
    href: "/for-agencies",
    description: "Running client webinars through a repeatable workflow.",
  },
];

export default function WebinarToClipsPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Webinar to clips", path: "/webinar-to-clips" },
          ]),
        ])}
      />

      {/* ---- Opening ---- */}
      <Band as="header" pad="tight" className="pt-8 sm:pt-12 lg:pt-16">
        <Trail items={[{ label: "Home", href: "/" }, { label: "Webinar to clips" }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
          <div>
            <Eyebrow>Webinar to clips</Eyebrow>
            <PageTitle
              lead="Sixty minutes of slides."
              trail="Four clips worth sending."
              className="mt-5"
            />
            <Standfirst className="mt-6">
              A webinar is built for the people who attended live. The rest of
              the audience will only ever see the parts that travel: the
              plain-language framing, the answers to audience questions and the
              recap. This page is about finding those parts.
            </Standfirst>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/examples" size="lg" withArrow>
                See a worked example
              </ButtonLink>
              <ButtonLink href="/pricing" variant="secondary" size="lg">
                See the packs
              </ButtonLink>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:max-w-none">
            <SegmentMapFigure />
          </div>
        </div>
      </Band>

      {/* ---- Where the clips are ---- */}
      <Band tone="surface">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-end lg:gap-16">
          <Head
            kicker="Where the clips are"
            title="A webinar, segment by segment."
            lede="The same recording contains passages that clip well, passages that clip badly and passages nobody wants."
          />
          <Note label="The Q&A is the gold">
            <p>
              An audience question is the viewer’s own question, spoken aloud.
              The answer that follows is complete in a way that almost nothing
              else in a webinar is. If you only clip one part, clip that one —
              and ask for more clips than you need, because Q&A answers vary a
              lot in quality.
            </p>
          </Note>
        </div>
        <SpecTable
          className="mt-10 lg:mt-14"
          caption={SEGMENTS.caption}
          columns={SEGMENTS.columns}
          rows={SEGMENTS.rows}
        />
      </Band>

      {/* ---- The plan ---- */}
      <Band tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Eyebrow>The plan</Eyebrow>
            <h2 className="text-feature mt-4 text-ink">
              Five decisions before the job runs.
            </h2>
            <p className="text-copy mt-4 text-body">
              Four of them are about the picture, which is the part webinars
              get wrong.
            </p>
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

      {/* ---- The picture problem ---- */}
      <Band tone="surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-16">
          <div>
            <Head
              kicker="The picture problem"
              title="Slides or speaker? You usually cannot have both."
              lede="A vertical crop of a slide deck is illegible. A vertical crop of a small camera tile is soft. Choosing the frame is choosing which of those problems you would rather have."
            />
            <dl className="mt-10 border-t border-line">
              {PICTURE.map((item) => (
                <div key={item.title} className="border-b border-line py-5">
                  <dt className="text-xl font-semibold text-ink">{item.title}</dt>
                  <dd className="mt-2 max-w-measure text-base leading-relaxed text-body">
                    {item.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mx-auto w-full max-w-[30rem] lg:sticky lg:top-28 lg:max-w-none">
            <SlideLayoutFigure />
          </div>
        </div>
      </Band>

      {/* ---- After the clips ---- */}
      <Band tone="canvas">
        <Head
          kicker="After the clips"
          title="Where webinar clips do the most work."
          lede="They are not only for short-form feeds. The same file is useful in three places."
        />
        <ul className="mt-10 grid gap-8 border-t border-line pt-8 lg:mt-14 lg:grid-cols-3 lg:gap-12">
          {USES.map((use) => (
            <li key={use.title}>
              <h3 className="text-xl font-semibold text-ink">{use.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-body">{use.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-measure text-base leading-relaxed text-body">
          More on this in{" "}
          <Link href="/blog/how-to-repurpose-webinars" className="zy-link">
            how to repurpose webinars
          </Link>
          .
        </p>
      </Band>

      <Band tone="surface">
        <FaqList
          id="faq"
          title="Questions about webinar clips."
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
            The last webinar
            <br />
            <span className="font-normal text-white/70">is already recorded.</span>
          </>
        }
        body="Upload it, aim the prompt at explanations and Q&A, and ask for ten clips. Sixty minutes of standard source costs 60 credits."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{
          label: "Read the webinar guide",
          href: "/blog/how-to-repurpose-webinars",
        }}
      />
    </>
  );
}
