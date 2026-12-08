import type { Article } from "./types";

const article: Article = {
  slug: "how-to-make-podcast-clips",
  title: "How to Make Podcast Clips That Stand Alone",
  description:
    "How to make short clips from a podcast episode: which moments to cut, the settings for two speakers, framing, captions, and what to do with audio-only shows.",
  category: "Guide",
  lede: "A podcast episode is not a clip. The difference is whether a stranger can follow it — and a few decisions about length, frame and captions decide that.",
  published: "2026-12-03",
  updated: "2026-12-03",
  readingMinutes: 9,
  body: [
    {
      type: "p",
      text: "Most episodes contain more usable material than their creators expect. The problem is not a shortage of moments; it is that finding them means listening to an hour of audio with a notepad, and then spending another hour cutting, cropping and captioning. This guide is about the decisions that make the difference between a folder of clips and a set people actually watch.",
    },
    {
      type: "takeaways",
      items: [
        "Cut moments that survive being lifted out: stories, disagreements, tactical answers, confessions, predictions, laughs.",
        "Use a length range of about 20 to 60 seconds, and ask for more clips than you will post.",
        "Two speakers close together reframe well to 9:16; two speakers far apart are better at 4:5 or 1:1.",
        "Add “skip introductions, housekeeping and sponsor reads” to your prompt. It is the single most useful line.",
        "If you only have audio, pair it with a still image — and expect the captions to do the work.",
      ],
    },
    {
      type: "h2",
      id: "what-to-cut",
      text: "What to cut from an episode",
    },
    {
      type: "p",
      text: "A good podcast clip is a short conversation that happens to have been recorded inside a longer one. Six shapes come up again and again, and a good set has variety rather than six of the same.",
    },
    {
      type: "table",
      caption: "Six kinds of podcast moment",
      columns: ["Moment", "How to spot it", "Why it travels"],
      rows: [
        ["The origin story", "Why someone started, lost or changed something", "A beginning and an end in thirty seconds"],
        ["The disagreement", "Two people who do not quite agree, being polite", "The tension carries the clip"],
        ["The tactical answer", "A specific thing to do, in plain language", "It is the clip people send to a colleague"],
        ["The confession", "A mistake, admitted", "The most human part of most episodes"],
        ["The prediction", "A claim about what will happen, with a reason", "It invites a reply"],
        ["The laugh", "A change of register", "It makes the speakers people rather than positions"],
      ],
    },
    {
      type: "p",
      text: "What never works: the cold open, the housekeeping, the sponsor read, the “we will be right back”, and any answer that begins with a pronoun pointing back at something the viewer will not hear. A [prompt](/ai-clip-generator#prompt) that names those is worth more than any other single setting.",
    },
    {
      type: "h2",
      id: "settings",
      text: "Settings that suit a two-speaker show",
    },
    {
      type: "table",
      caption: "Starting settings for a podcast",
      columns: ["Setting", "Start with", "Why"],
      rows: [
        ["Clips", "8 to 12 per hour", "Enough to choose from without reviewing for an hour"],
        ["Shortest", "20 seconds", "Shorter than this and a story has no room to land"],
        ["Longest", "60 seconds", "A clip is a complete thought, not a teaser"],
        ["Aspect ratio", "9:16", "The short-form standard; 4:5 if the show is feed-first"],
        ["Reframing", "Auto", "Follows whoever is speaking"],
        ["Captions", "Bold or karaoke", "Podcasts are often watched muted"],
        ["Prompt", "Stories, strong opinions, and answers that restate the question", "The three things that travel"],
      ],
    },
    {
      type: "p",
      text: "The full range of every control is listed in [the feature reference](/features#controls). If your first set is weak, change one thing at a time: widen the length range, ask for more clips, or aim the prompt. Changing all three at once teaches you nothing about which one mattered.",
    },
    {
      type: "h2",
      id: "frame",
      text: "Framing two people in a vertical clip",
    },
    {
      type: "p",
      text: "This is where podcast clips are most often lost. A vertical crop of a two-shot keeps one person and half of the other. Whether that works depends on how the show is shot.",
    },
    {
      type: "ul",
      items: [
        "**Seated close together, both in a single camera frame.** Auto reframing can follow the speaker and the crop still looks intentional.",
        "**Far apart, or on separate cameras.** The crop has to jump between them. 4:5 or 1:1 holds more width and reads better; 16:9 keeps everything.",
        "**One host on camera, a remote guest on a screen.** Treat it like a webinar: the remote guest's tile is often too small to crop. See [webinar to clips](/webinar-to-clips).",
        "**Audio only.** There is no picture to crop. See below.",
      ],
    },
    {
      type: "callout",
      title: "Check the frame before you check anything else",
      text: "Watch three seconds of each clip with the sound off. If you cannot tell who is talking, or the speaker's head is at the edge of the frame, no caption style will save it. Change the reframing setting or the ratio and run again.",
    },
    {
      type: "h2",
      id: "audio-only",
      text: "If you only have the audio",
    },
    {
      type: "p",
      text: "A video file is required. Many shows pair the audio with a still image and a waveform to make one, and that works — the transcript is what drives selection, so the clips will still be well chosen. But the picture never moves, so there is nothing for reframing to follow. Choose centre reframing or none, and expect the captions to carry the clip.",
    },
    {
      type: "p",
      text: "Two things make an audio-only clip better. First, a caption style that is legible and large, since it is the only moving element. Second, a still that is not a logo on a flat background: a photo of the speakers, or the episode artwork at a size that reads on a phone. [How to add captions to short videos](/blog/how-to-add-captions-to-short-videos) covers the options in detail.",
    },
    {
      type: "h2",
      id: "length",
      text: "How long a podcast clip should be",
    },
    {
      type: "p",
      text: "Long enough to finish the thought. A single claim can be fifteen seconds; a story with a proper ending needs forty-five. Set a range rather than a fixed length, and resist the temptation to chase a number you have heard somewhere. The [clip duration calculator](/tools/clip-duration-calculator) is useful for checking a length against each platform's limit.",
    },
    {
      type: "p",
      text: "The one hard limit is three minutes: anything longer is not a Short, and Reels over three minutes are not recommended for reach. Zybble's longest clip is 90 seconds, so every clip it produces is inside the limit with room to spare.",
    },
    {
      type: "h2",
      id: "batch",
      text: "Batch the work",
    },
    {
      type: "p",
      text: "The most useful habit is to run an episode the same day it is published, while you still remember what was good. Reviewing takes minutes when the context is fresh and a second listen when it is not. [Multiple clips from one podcast](/blog/multiple-clips-from-one-podcast) sets out a full batch plan, including how many clips to request for an episode of a given length.",
    },
    {
      type: "h2",
      id: "before-posting",
      text: "Before you post",
    },
    {
      type: "ul",
      items: [
        "The first second gives a reason to stay — a question, a claim, a number, the start of a story.",
        "The last line finishes the thought. A clip that stops on a comma is an advert for the episode.",
        "The captions are right, especially names, numbers and the show's jargon.",
        "The speaker is in frame for the whole clip.",
        "Nothing private is in the picture or the audio.",
      ],
    },
    {
      type: "p",
      text: "Zybble does not post for you, so this is the last gate. It takes less than a minute per clip, and it is the difference between a clip you are proud of and one you delete a week later.",
    },
    {
      type: "h2",
      id: "mistakes",
      text: "Mistakes to avoid",
    },
    {
      type: "ul",
      items: [
        "**Clipping the cold open.** It is almost never self-contained, however good the energy is.",
        "**A fixed 30-second length.** It truncates exactly the stories that needed longer.",
        "**Forcing 9:16 on a wide two-shot.** A square or a taller feed frame is a better answer.",
        "**Posting every clip.** Ten a day is noise. Three good ones a week is a rhythm.",
        "**Re-cutting instead of re-choosing.** A weak set means the request was wrong, not the cutter.",
      ],
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "The [podcast clip maker page](/podcast-clip-maker) has the same settings with a worked example of a 42-minute episode. For the mechanics of the whole process, see [how it works](/how-it-works); for what the automated part is reading, see [how AI video clipping works](/blog/how-ai-video-clipping-works).",
    },
  ],
  faqs: [
    {
      question: "How many clips should I make from one episode?",
      answer:
        "Ask for eight to twelve per hour and post the three or four that pass review. A job is charged the greater of its source minutes and the total minutes of its clips, so for a standard source asking for more costs nothing extra — only a few more minutes of watching.",
    },
    {
      question: "Can I use an audio-only podcast episode?",
      answer:
        "You need a video file. Pair the audio with a still image and a waveform to make one. The selection will still work because it is driven by the transcript, but reframing has nothing to follow, so use centre or none.",
    },
    {
      question: "What if my clips keep ending mid-sentence?",
      answer:
        "Raise the longest clip length so a complete thought has room to finish, ask for more clips so a truncated one can be discarded, and add a prompt that favours complete answers.",
    },
    {
      question: "Two speakers, one vertical frame — what should I choose?",
      answer:
        "Auto reframing if they are seated close together. If they are far apart, use 4:5 or 1:1, which hold more width, or keep 16:9 and let the platform letterbox the clip.",
    },
    {
      question: "Should I clip episodes from my back catalogue?",
      answer:
        "Yes — it is the cheapest content you own. The episodes are finished, they are specific, and in most cases nobody has cut them. Ten hours of back catalogue is 600 credits, one Studio pack.",
    },
  ],
  related: [
    {
      label: "Multiple clips from one podcast",
      href: "/blog/multiple-clips-from-one-podcast",
      description: "A batch plan that turns one episode into a week of posts.",
    },
    {
      label: "Podcast clip maker",
      href: "/podcast-clip-maker",
      description: "Settings, moment types and what helps at recording time.",
    },
    {
      label: "Examples",
      href: "/examples",
      description: "A 42-minute episode with five moments marked, and why each one works.",
    },
  ],
};

export default article;
