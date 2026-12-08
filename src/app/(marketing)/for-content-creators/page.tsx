import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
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
import { BacklogIllustration, CreatorIllustration } from "@/components/pages/illustrations";

export const metadata: Metadata = pageMetadata({
  title: "AI Video Repurposing for Content Creators",
  description:
    "Turn podcasts, interviews and long videos into multiple short clips without manually editing every moment and spend more time creating content.",
  keywords:
    "AI tools for content creators, video repurposing for creators, creator video editing, short form content",
  path: "/for-content-creators",
});

const WEEK = {
  caption: "One 60-minute recording, one possible week",
  columns: ["Day", "What goes out", "Where it came from"],
  rows: [
    ["Monday", "The framing clip: why the topic matters", "The opening section of the recording"],
    ["Tuesday", "The story", "A moment with a beginning and an end"],
    ["Wednesday", "The tactical answer", "A how-to passage, cut to the steps"],
    ["Thursday", "The disagreement or the turn", "Where the conversation changed direction"],
    ["Friday", "The short claim", "One sentence, delivered cleanly"],
    ["Weekend", "A recap, or the best of the week again", "The close of the recording"],
  ],
};

const CADENCE = {
  caption: "Publishing cadence, credits and cost",
  columns: ["What you run", "Credits", "Cheapest pack", "Cost"],
  rows: [
    ["One hour a month", "60", "Starter ($9, 100 credits)", "$9"],
    ["One hour a week", "About 260 a month", "Creator ($19) plus Starter ($9)", "$28"],
    ["Two hours a week", "About 520 a month", "Studio ($39, 600 credits)", "$39"],
    ["A back catalogue of 10 hours", "600", "Studio ($39, 600 credits)", "$39"],
  ],
};

const ROUTINE = [
  {
    title: "Record once, long",
    body: "One 45-to-60-minute conversation or monologue gives you more raw material than a week of short recordings. Long form is also where the unscripted moments come from.",
  },
  {
    title: "Run it the same day",
    body: "While you still remember what was good, run the job and review the clips. The context is fresh, so judging takes minutes instead of a second listen.",
  },
  {
    title: "Keep four, schedule three",
    body: "Ask for ten or twelve. Keep the four that pass the test, and post three of them. The fourth is your spare for a week that goes wrong.",
  },
  {
    title: "Write the post text yourself",
    body: "Zybble does not write captions for the post, and it should not: the line that makes someone stop is a human line. One sentence per clip is enough.",
  },
  {
    title: "Post the same file in more than one place",
    body: "A 9:16 clip is valid on Shorts, Reels and TikTok. The frame is the same; the caption and cover are different. That is a few minutes of work, not a new production.",
  },
];

const NOT_FOR = [
  "Writing the post, the title or the hook. Those need your voice.",
  "Posting, scheduling or queuing. Zybble has no account access at all.",
  "Designing a thumbnail. It gives you a poster frame; the design is yours.",
  "Telling you what your audience wants. It finds what stands alone, not what will perform.",
  "Replacing a camera, a microphone or a quiet room.",
];

const FAQ = [
  {
    question: "Is one credit a minute of the video I upload or of the clips I get?",
    answer:
      "Of the video you upload, unless the clips add up to more. A job is charged the greater of its source minutes and the total minutes of the clips it returns, so a 60-minute standard recording costs 60 credits whether it yields two usable clips or fifteen. That is why asking for more clips than you need usually costs nothing extra.",
  },
  {
    question: "Do I need to post every day?",
    answer:
      "No. Consistency matters more than frequency, and three good clips a week beats six mediocre ones. The table above is a plan, not a rule.",
  },
  {
    question: "What if I do not have a video of my recording?",
    answer:
      "Zybble needs a video file. If you record audio only, you can pair it with a still image and a waveform — the clips will be plain, but the captions and the selection still work.",
  },
  {
    question: "Is there a free plan?",
    answer:
      "No. There are three one-time packs, starting at $9 for 100 credits. There is no trial tier and no monthly plan, so there is nothing to cancel.",
  },
  {
    question: "What happens to my credits if I take a break?",
    answer:
      "Nothing. Credits do not expire and there is no renewal, so an account you do not use costs nothing and keeps its balance.",
  },
];

const RELATED = [
  {
    label: "Podcast clip maker",
    href: "/podcast-clip-maker",
    description: "Settings and moment types for two-speaker shows.",
  },
  {
    label: "Long video to Shorts",
    href: "/long-video-to-shorts",
    description: "The frame, the limit and the plan for a two-hour recording.",
  },
  {
    label: "Repurposing calculator",
    href: "/tools/video-repurposing-calculator",
    description: "Turn your publishing rhythm into a credit estimate.",
  },
];

export default function ForContentCreatorsPage() {
  return (
    <>
      <JsonLd
        json={graph([
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "For content creators", path: "/for-content-creators" },
          ]),
        ])}
      />

      <PageHero
        crumb={[
          { label: "Home", href: "/" },
          { label: "For content creators" },
        ]}
        eyebrow="For creators"
        title="You already made the content."
        accent="Now it can do more than one job."
        lede="If you record anything long — a podcast, an interview, a livestream, a course — the raw material for weeks of short posts is already on your drive. This page is a routine for getting it out, with real numbers."
        actions={[
          { label: "See the numbers", href: "#cadence" },
          { label: "See the packs", href: "/pricing" },
        ]}
        aside={<CreatorIllustration />}
      />

      <Section
        eyebrow="The week"
        title="One recording,"
        accent="six posts."
        lede="This is a plan, not a promise. A recording with six distinct moments can fill a week; a scripted talk may fill two days."
      >
        <DataTable caption={WEEK.caption} columns={WEEK.columns} rows={WEEK.rows} />
        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-5">
          <Tile tone="white">
            <BacklogIllustration />
          </Tile>
          <Tile className="flex flex-col justify-between">
            <div>
              <h3 className="text-xl text-ink">The test for each one</h3>
              <p className="mt-2.5 text-base leading-relaxed text-body">
                Would this make sense to someone who has never heard of you? If
                the answer is no, the clip is a teaser, not a post — and teasers
                are the reason people unfollow.
              </p>
            </div>
            <CheckList
              items={[
                "Starts on a sentence, not a greeting",
                "One idea, finished",
                "Readable with the sound off",
                "Ends where the thought ends",
              ]}
              className="mt-6"
            />
          </Tile>
        </div>
      </Section>

      <Section
        id="cadence"
        eyebrow="The numbers"
        title="What a publishing rhythm costs."
        lede="Credits follow the length of what you upload. The table assumes one credit per started minute of standard source and shows the cheapest way to cover each rhythm."
      >
        <DataTable caption={CADENCE.caption} columns={CADENCE.columns} rows={CADENCE.rows} />
        <Callout title="The back catalogue is the cheapest content you own" className="mt-6">
          <p>
            Ten hours of old episodes cost 600 credits — one Studio pack, $39.
            They are finished, they are specific, and in most cases nobody has
            cut them. If you are starting from zero, start there rather than
            recording something new.
          </p>
        </Callout>
      </Section>

      <Section
        eyebrow="The routine"
        title="Five habits"
        accent="that keep it sustainable."
        lede="The goal is a process you will still be doing in three months, not a burst followed by silence."
      >
        <NumberedSteps items={ROUTINE} />
      </Section>

      <Section
        eyebrow="The boundary"
        title="What Zybble does not do"
        accent="for a creator."
        lede="It is a clip-making tool. These five stay with you, on purpose."
      >
        <CardGrid columns={2}>
          {NOT_FOR.map((item) => (
            <Tile key={item}>
              <p className="text-base leading-relaxed text-body">{item}</p>
            </Tile>
          ))}
        </CardGrid>
        <p className="mt-6 text-base text-body">
          If you are deciding whether the tool is worth it, the honest answer is
          that it replaces the watching, cutting, cropping and captioning — the
          hours — and none of the thinking. The{" "}
          <Link href="/ai-video-repurposing" className="zy-link">
            repurposing overview
          </Link>{" "}
          sets out that split step by step.
        </p>
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions from creators.">
        <Accordion items={FAQ} className="max-w-[56rem]" />
      </Section>

      <RelatedLinks links={RELATED} />

      <CtaBand
        title="Start with the episode"
        accent="you can judge."
        body="Not your best one — the one you remember well enough to know whether the clips are right. One credit per started minute, and the credits do not expire."
        primary={{ label: "See the packs", href: "/pricing" }}
        secondary={{ label: "Estimate your credits", href: "/tools/video-repurposing-calculator" }}
      />
    </>
  );
}
