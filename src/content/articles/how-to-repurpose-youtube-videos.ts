import type { Article } from "./types";

const article: Article = {
  slug: "how-to-repurpose-youtube-videos",
  title: "How to Repurpose YouTube Videos Into Shorts",
  description:
    "How to turn your own long-form YouTube videos into Shorts: importing by link, the three-minute rule, choosing moments, titles, thumbnails and a posting rhythm.",
  category: "Guide",
  lede: "Your long-form catalogue already contains the Shorts. The work is choosing the moments, framing them vertically and writing a title that does not need the original video.",
  published: "2026-12-03",
  updated: "2026-12-03",
  readingMinutes: 9,
  body: [
    {
      type: "p",
      text: "A channel with a hundred long videos has a hundred episodes' worth of short-form material sitting in it. Most of it has never been cut, because cutting it means watching it again. This guide is about getting Shorts out of a long-form catalogue without re-watching everything — and without falling into the traps that get channels in trouble.",
    },
    {
      type: "takeaways",
      items: [
        "Only clip videos you own or have the right to use. A public link is not permission.",
        "Shorts are vertical, 1080 × 1920, and under three minutes. Zybble's longest clip is 90 seconds.",
        "Choose moments that do not need the original video: a claim, a story, an answer, a number.",
        "The Short needs its own title and cover. Do not reuse the long video's.",
        "Post a few a week, not a dozen a day. A rhythm beats a burst.",
      ],
    },
    {
      type: "h2",
      id: "rights",
      text: "Start with rights, not with links",
    },
    {
      type: "p",
      text: "The easiest way to get a channel in trouble is to clip someone else's video because it was easy to download. Importing by link is a convenience for videos you own, and a link being public does not make the content yours.",
    },
    {
      type: "ul",
      items: [
        "**Your own videos.** Clip freely. They are yours.",
        "**Videos you have a licence to use.** Check that the licence covers derivative works and short-form distribution, not just embedding.",
        "**Interviews you conducted.** You usually have the right to publish the interview; ask about short-form clips specifically, in writing.",
        "**Anything else.** Do not clip it. There is no shortage of material you do have the right to use.",
      ],
    },
    {
      type: "p",
      text: "Zybble can import a YouTube, TikTok or Twitch link, or a direct link to a video file, and it cannot check your rights. That responsibility is yours.",
    },
    {
      type: "h2",
      id: "specs",
      text: "What a Short needs",
    },
    {
      type: "table",
      caption: "Short-form specifications",
      columns: ["Platform", "Frame", "Maximum length", "Note"],
      rows: [
        ["YouTube Shorts", "1080 × 1920 (9:16)", "3 minutes", "Anything longer is published as a regular video"],
        ["Instagram Reels", "1080 × 1920 (9:16)", "Longer uploads accepted", "Reels over 3 minutes are not recommended for reach"],
        ["TikTok", "1080 × 1920 (9:16)", "Around 10 minutes", "Other ratios are accepted but letterboxed"],
      ],
    },
    {
      type: "p",
      text: "One vertical export under three minutes works on all three. That is the whole compatibility problem, and it is solved by the export setting rather than by any editing. The figures above were checked on 1 December 2026; platforms change them, so treat them as a snapshot. The [clip duration calculator](/tools/clip-duration-calculator) checks a length against each one.",
    },
    {
      type: "h2",
      id: "choosing",
      text: "Choosing moments from a long video",
    },
    {
      type: "p",
      text: "A long-form video is edited to flow as a whole: it has an introduction, a structure, callbacks and a conclusion. A Short cannot use any of that. It needs a passage that is complete in itself.",
    },
    {
      type: "table",
      caption: "Long-form formats and what they yield",
      columns: ["Long-form format", "Best moments", "Watch out for"],
      rows: [
        ["Talking-head essay", "Claims with reasons; the strongest sentence", "Passages that refer to “the last point”"],
        ["Interview", "Answers that restate the question", "Answers that open with a pronoun"],
        ["Tutorial", "A complete step, or the mistake to avoid", "Steps that need the previous step"],
        ["Livestream replay", "Answers to chat questions; the unexpected", "Housekeeping and “can everyone hear me”"],
        ["Panel", "Disagreements and turns", "A wide shot that will not crop"],
      ],
    },
    {
      type: "p",
      text: "The stranger test applies: would this make sense to someone who has never seen the channel? If it needs the previous minute, it is not a Short. Ask for more clips than you need and discard the ones that fail — [multiple clips from one podcast](/blog/multiple-clips-from-one-podcast) has the batching arithmetic, which is the same for any long video.",
    },
    {
      type: "h2",
      id: "framing",
      text: "Framing: the crop is the decision",
    },
    {
      type: "p",
      text: "Long-form video is 16:9. A Short is 9:16. Something has to go, and choosing what goes is the whole framing decision.",
    },
    {
      type: "ul",
      items: [
        "**A single speaker who stays in place.** Auto reframing follows them. This is the easy case.",
        "**Two speakers close together.** Auto reframing still works; the crop moves between them.",
        "**A wide shot, a stage, a room.** No crop holds it. Use 16:9 and accept letterboxing, or 4:5 for a taller feed frame.",
        "**Screen recordings and demos.** Keep 16:9. A vertical crop of a screen share is illegible.",
        "**Vertical source.** Nothing to crop: use centre or none and leave the frame alone.",
      ],
    },
    {
      type: "p",
      text: "Zybble produces one frame per job. If you want the same moment at 9:16 and 4:5, run the job twice — each run is a full pass over the recording and is charged as one. The [aspect ratio calculator](/tools/video-aspect-ratio-calculator) shows what a 16:9 source becomes at each ratio before you decide.",
    },
    {
      type: "h2",
      id: "titles",
      text: "Titles, covers and the first second",
    },
    {
      type: "p",
      text: "A Short is judged before it is understood. Three things decide whether someone stays, and none of them are produced by the clip generator.",
    },
    {
      type: "ol",
      items: [
        "**The first second of the clip.** It should start on a sentence that gives a reason to stay — a question, a claim, a number, the beginning of a story. If it opens with “so, yeah”, the cut is in the wrong place.",
        "**The title.** Write a new one. The long video's title describes the whole video; a Short's title describes one idea. Keep it short and concrete.",
        "**The cover.** Zybble returns a poster frame from the clip. Choose or design a cover that is legible on a phone, with the subject's face visible and no text the platform will crop.",
      ],
    },
    {
      type: "p",
      text: "Captions are the fourth: they are burned in, so they work with the sound off. Read them before posting, because a wrong word in burned-in text cannot be fixed. [How to add captions to short videos](/blog/how-to-add-captions-to-short-videos) covers styles and placement.",
    },
    {
      type: "h2",
      id: "rhythm",
      text: "A rhythm, not a burst",
    },
    {
      type: "p",
      text: "The temptation with a back catalogue is to publish everything at once. It rarely works: the algorithm does not reward a flood, and the audience does not forgive filler. Three Shorts a week, chosen from the best moments of the catalogue, is a sustainable rhythm — and it leaves spares for a quiet week.",
    },
    {
      type: "p",
      text: "A practical way to start: pick ten videos, run each once, keep the two best clips from each, and schedule them over two months. That is twenty Shorts from material you already made, for the cost of processing ten videos. Credits do not expire, so the batch can be spread over as long as you like. The [repurposing calculator](/tools/video-repurposing-calculator) turns a schedule into a credit estimate.",
    },
    {
      type: "h2",
      id: "mistakes",
      text: "Mistakes to avoid",
    },
    {
      type: "ul",
      items: [
        "**Clipping videos you do not own.** The fastest way to lose a channel.",
        "**Reusing the long video's title and description.** They describe a different thing.",
        "**Posting the intro.** The first minute of a long video is almost never a Short.",
        "**Forcing vertical on a screen share.** Illegible slides help nobody.",
        "**Skipping the caption read.** One wrong name is enough.",
        "**Publishing a week of clips in one day.** It reads as a dump, not a rhythm.",
      ],
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "For the mechanics, start with [how it works](/how-it-works). For the Shorts-specific plan on a long recording, see [long video to Shorts](/long-video-to-shorts). And if you are deciding between tools, the [comparison of AI video repurposing tools](/blog/best-ai-video-repurposing-tools) sets out what to compare and why.",
    },
  ],
  faqs: [
    {
      question: "Can I import a YouTube video by link?",
      answer:
        "Yes — Zybble accepts a YouTube, TikTok or Twitch link, or a direct link to a video file. The link must be to a video you own or have the right to use; Zybble cannot verify that, and the responsibility is yours.",
    },
    {
      question: "How long can a Short be?",
      answer:
        "Up to three minutes on YouTube. Zybble's longest clip is 90 seconds, so everything it produces is inside the limit on every short-form platform.",
    },
    {
      question: "Should I link the Short back to the long video?",
      answer:
        "It can help, if the Short leaves the viewer wanting the full version. Use the long video's title and description for context there, not as the Short's own title.",
    },
    {
      question: "How many Shorts should I make from one long video?",
      answer:
        "Ask for ten to fifteen and post the two or three that stand alone. For a standard source the cost follows the length of the source, so a larger set costs nothing but reviewing time.",
    },
    {
      question: "Does Zybble upload Shorts to my channel?",
      answer:
        "No. It does not connect to YouTube or any other account, and it does not publish or schedule. You download the MP4 and upload it yourself.",
    },
  ],
  related: [
    {
      label: "Long video to Shorts",
      href: "/long-video-to-shorts",
      description: "The frame, the limit and a plan for a two-hour recording.",
    },
    {
      label: "How to add captions to short videos",
      href: "/blog/how-to-add-captions-to-short-videos",
      description: "Styles, placement, accuracy and the sidecar files.",
    },
    {
      label: "Video aspect ratio calculator",
      href: "/tools/video-aspect-ratio-calculator",
      description: "What a 16:9 source becomes at 9:16, 4:5 and 1:1.",
    },
  ],
};

export default article;
