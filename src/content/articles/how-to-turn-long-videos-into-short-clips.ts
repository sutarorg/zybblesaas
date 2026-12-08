import type { Article } from "./types";

const article: Article = {
  slug: "how-to-turn-long-videos-into-short-clips",
  title: "How to Turn Long Videos Into Short Clips (Step by Step)",
  description:
    "A practical method for turning one long video into short clips worth posting: choosing moments, cutting, framing, captioning, reviewing and exporting.",
  category: "Guide",
  lede: "The work is not cutting. It is deciding what deserves to be cut — and then being disciplined about the frame, the length and the captions.",
  published: "2026-12-03",
  updated: "2026-12-03",
  readingMinutes: 9,
  body: [
    {
      type: "p",
      text: "A long video is written for one audience on one occasion. The same recording usually contains a dozen shorter pieces that would work on their own: a story, a clear claim, an answer to a question, a change of mind. Turning the first into the second is a mechanical process with a few judgement calls in it, and almost all of the time goes on the mechanics.",
    },
    {
      type: "p",
      text: "This guide walks through the whole process, in the order the decisions are actually made. It works whether you cut by hand or use a tool such as [Zybble](/features) to do the mechanical part.",
    },
    {
      type: "takeaways",
      items: [
        "Choose moments that survive being lifted out of context, not the loudest or most dramatic ones.",
        "Decide the frame before you cut: vertical is a crop, and a crop cannot fix a bad camera position.",
        "Set a length range rather than a fixed length, so a short claim and a long story can both survive.",
        "Read every caption before posting. Burned-in text cannot be corrected afterwards.",
        "Ask for more clips than you need. Choosing is cheaper than re-cutting.",
      ],
    },
    {
      type: "h2",
      id: "worth-clipping",
      text: "Start with a recording worth clipping",
    },
    {
      type: "p",
      text: "Repurposing multiplies what is already there. It cannot make a dull conversation interesting, and a tool that tries is worse than useless because it produces clips that look like content and read like filler. Three things make a long recording a good source.",
    },
    {
      type: "ul",
      items: [
        "**Speech that was not read from a script.** Unscripted talk has texture: people hesitate, repeat, correct themselves and change their minds. That is what makes a short clip feel like a person rather than a press release.",
        "**Specifics.** Numbers, names, dates, examples. A clip that says “we cut costs by a third” travels; a clip that says “we saved money” does not.",
        "**More than one point of view.** A second voice asks the question the viewer is thinking, and disagreement gives a clip a spine.",
      ],
    },
    {
      type: "p",
      text: "Recordings that clip badly are usually scripted, music-led, or mostly picture: a product demo with no narration, a montage, a brand film. There is nothing wrong with those — they simply need an editor rather than a transcript.",
    },
    {
      type: "h2",
      id: "choose-moments",
      text: "Step 1: Look for moments, not highlights",
    },
    {
      type: "p",
      text: "The most common mistake is treating a clip as a highlight: the loudest laugh, the most dramatic sentence, the part that felt important while you were watching. A highlight needs the surrounding video to make sense. A clip does not. The test is simple and it is the only one that matters: **would this make sense to someone who was not in the room?**",
    },
    {
      type: "p",
      text: "Six kinds of passage usually pass that test.",
    },
    {
      type: "table",
      caption: "Kinds of moment that stand alone",
      columns: ["Kind", "What it looks like", "Why it survives"],
      rows: [
        ["The story", "A situation, a turn, an outcome", "It carries its own context"],
        ["The claim", "A position with the reason attached", "People share it to agree or to argue"],
        ["The answer", "A question restated aloud, then answered", "The question is inside the clip"],
        ["The number", "A specific figure and what it refers to", "Specifics are remembered"],
        ["The mistake", "Something that went wrong and what changed", "It is honest in a way advice is not"],
        ["The turn", "Someone changes their mind mid-conversation", "It reads as a story without explanation"],
      ],
    },
    {
      type: "p",
      text: "What does not pass: introductions, housekeeping, sponsor reads, agenda items, transitions (“moving on to the next topic”), and anything that begins with a pronoun referring back to something the viewer will not hear. Those are the passages to leave out, and a [prompt](/ai-clip-generator#prompt) is the easiest way to say so.",
    },
    {
      type: "h2",
      id: "frame",
      text: "Step 2: Decide the frame before you cut",
    },
    {
      type: "p",
      text: "Most long recordings are shot for a wide screen. A short clip for a phone is vertical. That means a crop, and a crop is a decision about what to lose. Decide it before you cut, because it changes which moments are usable at all.",
    },
    {
      type: "table",
      caption: "The four frames and what each one is for",
      columns: ["Frame", "Size", "Use it for", "Watch out for"],
      rows: [
        ["9:16", "1080 × 1920", "Shorts, Reels, TikTok", "A speaker who leaves the shot; two speakers far apart"],
        ["4:5", "1080 × 1350", "Taller feed video", "Less height than a full-screen vertical"],
        ["1:1", "1080 × 1080", "Square feed posts", "Wastes the top and bottom of a vertical frame"],
        ["16:9", "1920 × 1080", "The original frame, embeds", "Letterboxed on short-form platforms"],
      ],
    },
    {
      type: "p",
      text: "A crop can follow a speaker who stays roughly in one place. It cannot rescue a wide panel shot, a presenter walking the room, or a screen share with a webcam in the corner. For those, keep 16:9 and accept that the clip is a short screen recording rather than a vertical video. See [the reframing examples](/examples#reframe) for what works and what does not.",
    },
    {
      type: "h2",
      id: "length",
      text: "Step 3: Set a length range, not a length",
    },
    {
      type: "p",
      text: "A single claim needs fifteen seconds. A story with a proper ending needs fifty. If you fix the length, one of those will be damaged. Set a range instead, and let the material decide where inside it a clip lands.",
    },
    {
      type: "p",
      text: "Two rules of thumb: keep the top of the range under three minutes, because that is the limit for a YouTube Short and the practical limit for reach on Reels; and keep the bottom of the range long enough for a sentence to finish — under about ten seconds, almost nothing has room to land. The [clip duration calculator](/tools/clip-duration-calculator) converts any length into seconds and frames and checks it against each platform.",
    },
    {
      type: "callout",
      title: "Where a clip should start and end",
      text: "Start on the first word of the thought, not on the breath before it or the “so” that introduces it. End on the last word of the thought. A clip that opens with a greeting or stops on a comma is a teaser for the long video, and teasers are why people unfollow.",
    },
    {
      type: "h2",
      id: "captions",
      text: "Step 4: Caption for the muted scroll",
    },
    {
      type: "p",
      text: "Short-form video is often watched with the sound off, on a phone, in a queue. Captions are what make a clip work in that setting, so they are not a finishing touch — they are part of the clip. Three decisions matter: the style, the placement and the accuracy.",
    },
    {
      type: "ul",
      items: [
        "**Style.** Heavy type for a phone at arm's length; a word-by-word highlight for fast speech; a quiet single line when the picture already carries the message. [The three caption styles](/examples#captions) are shown side by side.",
        "**Placement.** Keep captions inside the area a platform does not cover with its own buttons and text. The bottom fifth of a vertical frame is usually occupied.",
        "**Accuracy.** Captions are generated from speech, and the errors cluster on names, numbers and jargon. Read them. A wrong word in burned-in text is a wrong word in the video.",
      ],
    },
    {
      type: "p",
      text: "Where a platform accepts a separate subtitle file, the same captions can also be delivered as [SRT or VTT](/blog/how-to-add-captions-to-short-videos). Those can be corrected in a text editor; the burned-in version cannot.",
    },
    {
      type: "h2",
      id: "review",
      text: "Step 5: Review with one test",
    },
    {
      type: "p",
      text: "Review is where most of the quality comes from, and it is fast if you are ruthless. Watch each clip once and ask four questions.",
    },
    {
      type: "ol",
      items: [
        "Does the first second give a reason to stay?",
        "Does it make sense to someone who has never heard of you?",
        "Is the speaker in frame the whole way through?",
        "Does the last line finish the thought?",
      ],
    },
    {
      type: "p",
      text: "If any answer is no, discard the clip. Do not try to rescue it with a different caption or a tighter crop — the fault is in the cut, and the remedy is a different moment or a different set of settings. This is also why it pays to produce more clips than you intend to post: the reviewing is cheap, the re-cutting is not.",
    },
    {
      type: "h2",
      id: "export",
      text: "Step 6: Export once, post everywhere it fits",
    },
    {
      type: "p",
      text: "Export the clip, a poster frame for the thumbnail, and the caption files. Then post. A 9:16 clip is valid on Shorts, Reels and TikTok without any change, so the only per-platform work is the text you write and the cover you choose.",
    },
    {
      type: "p",
      text: "Write one sentence of post text per clip — not a summary, a reason to watch. And keep the caption file next to the video: six months later it is the difference between finding the quote and re-watching an hour of footage.",
    },
    {
      type: "h2",
      id: "by-hand-or-tool",
      text: "Doing it by hand, or with a tool",
    },
    {
      type: "p",
      text: "Every step above can be done manually, and for a single clip it is often quicker. The arithmetic changes with volume: an hour-long recording yields perhaps eight usable clips, and each one means watching, cutting, cropping, captioning and exporting.",
    },
    {
      type: "table",
      caption: "The same job, done by hand and done with a tool",
      columns: ["Step", "By hand", "With a tool"],
      rows: [
        ["Find the moments", "Watch the whole recording", "One pass over the transcript"],
        ["Cut", "One clip at a time", "All clips at once, within your length range"],
        ["Crop to vertical", "Keyframes on a timeline", "A setting: follow the speaker, centre, or none"],
        ["Captions", "Transcribe, then align by hand", "Generated and burned in, plus SRT and VTT"],
        ["Export", "Per clip, per ratio", "MP4, poster and caption files with every clip"],
        ["Decide what is good", "You", "You"],
        ["Write the post", "You", "You"],
      ],
    },
    {
      type: "p",
      text: "What a tool does not do is judge. It cannot tell you which moments your audience cares about, and it should not write the line that makes someone stop. [How AI clipping works](/blog/how-ai-video-clipping-works) explains what the automated part is actually reading, which makes its output easier to predict.",
    },
    {
      type: "h2",
      id: "worked-example",
      text: "A worked example",
    },
    {
      type: "p",
      text: "A 42-minute podcast episode, one host and one guest. The request is ten clips between 20 and 60 seconds, 9:16, captions on, with a prompt asking for stories, specific numbers and answers that restate the question. Five survive review.",
    },
    {
      type: "table",
      caption: "Five clips from a 42-minute episode",
      columns: ["Clip", "Length", "What it is", "Why it works"],
      rows: [
        ["1", "0:29", "The story that sets up the problem", "Opens on a situation, ends on a finished sentence"],
        ["2", "0:43", "The one claim the episode makes", "A position with its reason in the same breath"],
        ["3", "0:25", "A short, self-contained answer", "Short enough to finish on a first scroll"],
        ["4", "0:39", "The turn in the conversation", "The host pushes back and the guest changes position"],
        ["5", "0:19", "The line worth quoting", "One sentence, delivered cleanly"],
      ],
    },
    {
      type: "p",
      text: "The five rejected clips are not bad. Two are housekeeping that slipped past the prompt, two end before the thought does, and one needs the previous minute to make sense. None of them would have been fixed by a different caption. [More worked examples](/examples) show the same process on an interview and a webinar.",
    },
    {
      type: "h2",
      id: "mistakes",
      text: "Mistakes that cost you the result",
    },
    {
      type: "ul",
      items: [
        "**Clipping the intro.** The first minute of a recording is almost never a clip, however good the energy is.",
        "**Fixing the length.** A uniform 30 seconds makes every clip feel the same and cuts the best ones off early.",
        "**Forcing a vertical frame.** If the subject does not fit a crop, the answer is 16:9, not a tighter crop.",
        "**Skipping the caption read.** One wrong name is enough to lose the trust of the person it belongs to.",
        "**Posting everything.** Ten clips a day is not a strategy. Three good ones a week is.",
        "**Re-cutting instead of re-choosing.** If a set is weak, change what you asked for and run a second pass.",
      ],
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "If you are starting from a podcast, [how to make podcast clips](/blog/how-to-make-podcast-clips) covers the settings that suit two speakers. If your source is a webinar, read [how to repurpose webinars](/blog/how-to-repurpose-webinars) first — the frame decision is different. And if you are choosing a tool, the [cost guide](/blog/ai-video-repurposing-cost-guide) compares the two billing models with real numbers.",
    },
  ],
  faqs: [
    {
      question: "How many clips should I take from one long video?",
      answer:
        "As many as the recording supports, up to twenty per job. A dense hour-long interview may contain a dozen usable moments; a scripted talk may contain two. Produce more than you will post and choose from the set — the cost of a job is the greater of the length of the source and the total length of the clips, so for a standard source the number of clips does not change it unless the clips add up to more than the source.",
    },
    {
      question: "Should clips be vertical?",
      answer:
        "For Shorts, Reels and TikTok, yes: 1080 × 1920 is the frame all three use. For a feed post, 4:5 or 1:1 can be better, and for an embed or a screen recording, keep 16:9. The frame follows the subject, not the fashion.",
    },
    {
      question: "How long should a short clip be?",
      answer:
        "Long enough to finish the thought, and under three minutes for every short-form platform. In practice, 15 to 60 seconds covers most material, with a range rather than a fixed length so short claims and long stories both survive.",
    },
    {
      question: "Can I do this without a tool?",
      answer:
        "Yes. For one or two clips, cutting by hand is often faster. The tools earn their place at volume, where the watching, cropping and captioning would otherwise take longer than the recording.",
    },
    {
      question: "What if the recording has no speech?",
      answer:
        "There is nothing to clip. Highlight detection works from the transcript, so music videos, silent footage and montage edits have no moments to find. An automated tool will fail rather than guess; a human editor is the right answer for those.",
    },
  ],
  related: [
    {
      label: "How AI video clipping works",
      href: "/blog/how-ai-video-clipping-works",
      description: "What the automated part reads, and why it sometimes misses.",
    },
    {
      label: "Examples",
      href: "/examples",
      description: "Three recordings with their moments marked, and what to check before posting.",
    },
    {
      label: "How it works",
      href: "/how-it-works",
      description: "The five steps from upload to download, with the screen for each.",
    },
  ],
};

export default article;
