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
  NumberedSteps,
  PageHero,
  RelatedLinks,
  Section,
  Tile,
} from "@/components/pages/kit";
import { ReframeIllustration, WebinarIllustration } from "@/components/pages/illustrations";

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

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "Webinar to clips" },
        ]}
        eyebrow="Webinar to clips"
        title="Sixty minutes of slides."
        accent="Four clips worth sending."
        lede="A webinar is built for the people who attended live. The rest of the audience will only ever see the parts that travel: the plain-language framing, the answers to audience questions and the recap. This page is about finding those parts."
        actions={[
          { label: "See a worked example", href: "/examples" },
          { label: "See the packs", href: "/pricing" },
        ]}
        aside={<WebinarIllustration />}
      />

      <Section
        eyebrow="Where the clips are"
        title="A webinar, segment by segment."
        lede="The same recording contains passages that clip well, passages that clip badly and passages nobody wants."
      >
        <DataTable caption={SEGMENTS.caption} columns={SEGMENTS.columns} rows={SEGMENTS.rows} />
        <Callout title="The Q&A is the gold" className="mt-6">
          <p>
            An audience question is the viewer’s own question, spoken aloud. The
            answer that follows is complete in a way that almost nothing else in
            a webinar is. If you only clip one part, clip that one — and ask for
            more clips than you need, because Q&A answers vary a lot in quality.
          </p>
        </Callout>
      </Section>

      <Section
        eyebrow="The plan"
        title="Five decisions"
        accent="before the job runs."
        lede="Four of them are about the picture, which is the part webinars get wrong."
      >
        <NumberedSteps items={PLAN} />
      </Section>

      <Section
        eyebrow="The picture problem"
        title="Slides or speaker?"
        accent="You usually cannot have both."
        lede="A vertical crop of a slide deck is illegible. A vertical crop of a small camera tile is soft. Choosing the frame is choosing which of those problems you would rather have."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-5">
          <Tile tone="white">
            <ReframeIllustration />
          </Tile>
          <div className="flex flex-col gap-4">
            <Tile>
              <h3 className="text-xl text-ink">Speaker full-frame</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                Use 9:16 with auto reframing. The slide content is lost, so the
                speaker has to carry the meaning — which is true of any good
                short clip.
              </p>
            </Tile>
            <Tile>
              <h3 className="text-xl text-ink">Slides with a small tile</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                Use 16:9 and turn reframing off. The clip is a short screen
                recording with captions, which is a perfectly good asset for a
                help page, an email or a community post.
              </p>
            </Tile>
            <Tile>
              <h3 className="text-xl text-ink">Both, if you can</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                Some webinar tools record the camera separately. If yours does,
                run the camera feed at 9:16 and the composite at 16:9. Two jobs,
                two charges — and two genuinely different assets.
              </p>
            </Tile>
          </div>
        </div>
      </Section>

      <Section
        eyebrow="After the clips"
        title="Where webinar clips"
        accent="do the most work."
        lede="They are not only for short-form feeds. The same file is useful in three places."
      >
        <CardGrid columns={3}>
          <Tile>
            <h3 className="text-xl text-ink">Short-form feeds</h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              The framing talk and the Q&A answers, at 9:16 with bold captions.
              These introduce the topic to people who have never heard of you.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">The follow-up email</h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              One clip per question you were asked most. A 16:9 demo clip answers
              a question better than a paragraph of text.
            </p>
          </Tile>
          <Tile>
            <h3 className="text-xl text-ink">Sales and support pages</h3>
            <p className="mt-2 text-base leading-relaxed text-body">
              The recap, embedded next to the thing it describes. It is the
              clearest explanation of the product you have, because it is
              unscripted.
            </p>
          </Tile>
        </CardGrid>
        <p className="mt-6 text-base text-body">
          More on this in{" "}
          <Link href="/blog/how-to-repurpose-webinars" className="zy-link">
            how to repurpose webinars
          </Link>
          .
        </p>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions about webinar clips.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <RelatedLinks links={RELATED} />

      <CtaBand
        title="The last webinar"
        accent="is already recorded."
        body="Upload it, aim the prompt at explanations and Q&A, and ask for ten clips. Sixty minutes of standard source costs 60 credits."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Read the webinar guide", href: "/blog/how-to-repurpose-webinars" }}
      />
    </>
  );
}
