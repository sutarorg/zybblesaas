import type { Article } from "./types";

const article: Article = {
  slug: "how-ai-video-clipping-works",
  title: "How AI Video Clipping Works: Transcripts, Moments and Reframing",
  description:
    "An explanation of what an AI clip generator actually does with your video: transcription, finding self-contained moments, cutting, reframing and captioning.",
  category: "Explainer",
  lede: "An AI clip generator does not watch your video the way you do. It reads a transcript, looks for passages that survive being lifted out, and then does geometry to the picture.",
  published: "2026-12-03",
  updated: "2026-12-03",
  readingMinutes: 10,
  body: [
    {
      type: "p",
      text: "“AI video clipping” sounds like a model watching your video and deciding what is interesting. That is not quite what happens, and the difference matters: it explains why speech is essential, why a prompt changes the result, and why the output is sometimes wrong in ways a human editor would not be.",
    },
    {
      type: "p",
      text: "This explainer follows a recording through the stages a tool such as [Zybble](/how-it-works) performs, in the order they happen. Nothing here is a trade secret; it is the ordinary pipeline, described plainly so you can predict what it will do with your material.",
    },
    {
      type: "takeaways",
      items: [
        "Everything starts with a transcript. No speech, no clips.",
        "Selection looks for self-contained passages: complete thoughts that do not need the rest of the recording.",
        "A prompt narrows what counts as a good moment; it does not edit or rewrite anything.",
        "Reframing is a crop chosen per clip, not a re-shoot — it can only work with what was in the frame.",
        "Captions come from the same transcript, so a transcription error appears in the picture and in the SRT and VTT files.",
      ],
    },
    {
      type: "h2",
      id: "pipeline",
      text: "The pipeline, end to end",
    },
    {
      type: "table",
      caption: "Stages of an AI clip generator",
      columns: ["Stage", "Input", "Output", "Typical failure"],
      rows: [
        ["Transcription", "The audio track", "Text with timings", "Crosstalk, accents, jargon, music under speech"],
        ["Moment detection", "The transcript, your prompt", "A list of start and end points", "A passage that needs the previous minute"],
        ["Cutting", "Start and end points, your length range", "Clips", "A cut in the middle of a sentence"],
        ["Reframing", "The clip, the target aspect ratio", "A cropped frame", "A subject who left the shot"],
        ["Captioning", "The transcript, your style choice", "Burned-in captions, SRT, VTT", "A wrong name or number"],
        ["Packaging", "The rendered clip", "MP4, poster image", "None — this part is mechanical"],
      ],
    },
    {
      type: "p",
      text: "Each stage inherits the errors of the one before it. That is why a recording with clean audio and clear turns of phrase produces better clips than one with music under the voices, even if the second is the more interesting conversation.",
    },
    {
      type: "h2",
      id: "transcription",
      text: "Stage 1: The video becomes text",
    },
    {
      type: "p",
      text: "The audio track is converted into text with timings: for each word or phrase, when it starts and when it ends. This transcript is the working surface for everything that follows. The video itself is not being “understood” in any rich sense — it is being read.",
    },
    {
      type: "p",
      text: "Two consequences follow. First, a recording with no speech has nothing to work from, so a job on silent footage fails rather than returning arbitrary slices. Second, the quality of the transcript sets the ceiling on the quality of everything downstream: if the model hears “their” where the speaker said “there”, the caption will say it too.",
    },
    {
      type: "callout",
      title: "Why you should set the language",
      text: "Automatic detection is convenient, but choosing the spoken language removes a class of error — particularly for short recordings, accented speech, or a conversation that switches between languages.",
    },
    {
      type: "h2",
      id: "moments",
      text: "Stage 2: Finding moments that stand alone",
    },
    {
      type: "p",
      text: "The transcript is read for passages that would work as a clip. The criteria are not about excitement. They are about **self-containment**: does this passage make sense to someone who has not heard the rest?",
    },
    {
      type: "ul",
      items: [
        "**Completeness.** Does the passage contain a whole thought — a claim with its reason, a story with its ending, an answer with its question?",
        "**Independence.** Does it begin without a pronoun or a reference that points backwards? A clip that opens with “that is why it failed” has already lost the viewer.",
        "**Boundaries.** Are there clean points to start and stop — the end of one sentence and the beginning of the next?",
        "**Density.** Is there something specific in it: a number, an example, a disagreement, a change of position?",
      ],
    },
    {
      type: "p",
      text: "Those four are why certain shapes keep appearing in the output: the story, the claim, the answer, the number, the mistake, the turn. They are not templates the system was given; they are what survives the criteria.",
    },
    {
      type: "h3",
      text: "What a prompt changes",
    },
    {
      type: "p",
      text: "A [prompt](/ai-clip-generator#prompt) of up to 500 characters describes what you are looking for in plain language — “stories with a clear ending”, “skip sponsor reads and housekeeping”. It changes the ranking of candidate passages, not the mechanics. It cannot ask for an edit, a rewrite, a title card or a translation, and a prompt that asks for those will simply be ignored or misread.",
    },
    {
      type: "p",
      text: "A prompt is most useful on a second pass. The first pass tells you what the recording contains; the second uses that knowledge to aim.",
    },
    {
      type: "h2",
      id: "cutting",
      text: "Stage 3: Cutting to your length range",
    },
    {
      type: "p",
      text: "Each selected passage is cut at sentence boundaries and fitted into the range you set — a shortest and a longest length. The range matters more than most people expect. A narrow range forces every clip to the same length, which truncates long stories and pads short claims. A wide range lets the material decide.",
    },
    {
      type: "p",
      text: "The number of clips you ask for is a ceiling, not a quota. A recording with three usable moments returns three, even if you asked for ten. That is deliberate: padding a set with weak moments to reach a number would waste your reviewing time and your trust.",
    },
    {
      type: "h2",
      id: "reframing",
      text: "Stage 4: Reframing is geometry",
    },
    {
      type: "p",
      text: "Most long recordings are 16:9. A short clip is usually 9:16. There are two ways to get from one to the other, and the difference is the whole story.",
    },
    {
      type: "ul",
      items: [
        "**Letterboxing** shrinks the whole frame and fills the rest with bars or a blurred copy. Nothing is lost, and nothing fills the screen. With reframing set to none, this is what happens.",
        "**Cropping** cuts a vertical window out of the horizontal frame. The result fills a phone, but only if the subject is inside the window.",
      ],
    },
    {
      type: "p",
      text: "Cropping can follow the person who is speaking: the window moves as the speaker changes. That is what “auto” does. “Centre” keeps the window on the middle of the frame, which is better for a static shot or a wide panel. Neither can see what is not in the picture. A speaker who walks out of frame is gone; two speakers at opposite edges cannot both be in a vertical window.",
    },
    {
      type: "p",
      text: "This is the stage where the source recording decides the outcome. A camera pointed at two people sitting close together produces good vertical clips almost by accident. A wide shot of a stage does not, and no setting will change that.",
    },
    {
      type: "h2",
      id: "captions",
      text: "Stage 5: Captions come from the same text",
    },
    {
      type: "p",
      text: "The captions are laid out from the transcript, in the style you chose, and burned into the picture. The same text is written out as SRT and VTT. Because the source is the same transcript, an error is consistent: if the name was misheard, it is wrong in the picture and in the files.",
    },
    {
      type: "p",
      text: "Burned-in captions cannot be edited after the job. That is the trade for captions that work on every platform with no setting to turn on. Where a platform takes a sidecar file, the SRT or VTT can be corrected in a text editor — but the picture will still show the original.",
    },
    {
      type: "h2",
      id: "what-it-cannot-do",
      text: "What the pipeline cannot do",
    },
    {
      type: "ul",
      items: [
        "**Judge your audience.** It finds what stands alone. Whether that is what your viewers care about is knowledge only you have.",
        "**See.** A visual moment with no words — a reaction, a reveal, a piece of physical comedy — is invisible to a transcript-driven process.",
        "**Edit.** There is no trimming, reordering, b-roll or colour work. A clip that needs a different start needs a new job.",
        "**Write.** Captions are the words that were spoken. There is no hook text, no title, no description for the post.",
        "**Post.** Zybble does not publish, schedule or connect to any account. The output is a folder of files.",
      ],
    },
    {
      type: "h2",
      id: "predicting-output",
      text: "How to predict the output",
    },
    {
      type: "p",
      text: "Once you know what the pipeline reads, the behaviour stops being surprising.",
    },
    {
      type: "table",
      caption: "What you observe, and what is probably happening",
      columns: ["What you see", "What it usually means", "What to change"],
      rows: [
        ["Clips end mid-sentence", "The longest length is capping the passage", "Raise the longest length"],
        ["Every clip is the same length", "The range is too narrow", "Widen the range"],
        ["Clips open with “so” or a greeting", "Boundaries are being taken from the nearest clean pause", "Add a prompt that names what to skip"],
        ["The speaker is cut off", "The subject left the crop window", "Try centre reframing, a wider ratio, or 16:9"],
        ["Captions miss names and jargon", "The transcript misheard them", "Read before posting; correct the SRT where a platform allows"],
        ["Very few clips come back", "The recording has few self-contained moments", "Try a prompt, or accept that the source is thin"],
      ],
    },
    {
      type: "h2",
      id: "why-not-just-a-timer",
      text: "Why not just cut every 30 seconds?",
    },
    {
      type: "p",
      text: "Because a timer does not know whether a sentence finished. A fixed-interval cutter produces clips that start in the middle of a thought and end in the middle of another, which is exactly the experience that makes people scroll past. The value of the transcript is that it knows where the sentences are.",
    },
    {
      type: "p",
      text: "The same reasoning explains the failure mode. When the transcript is poor — heavy crosstalk, a speaker who never completes a sentence, music under the voices — the boundaries are poor too, and the clips inherit them. The tool is only as good as the words it can hear.",
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "For the practical version of all this, [how to turn long videos into short clips](/blog/how-to-turn-long-videos-into-short-clips) walks through the decisions in order. For the settings themselves, see the [feature list](/features#controls) — every range and default is listed. And [examples](/examples) shows what the output looks like on three kinds of recording.",
    },
  ],
  faqs: [
    {
      question: "Does the tool watch the picture at all?",
      answer:
        "Not for selection. Selection is driven by the transcript. The picture is used for reframing — deciding where the crop window goes — and for the poster image. A visually striking moment with no speech will not be selected.",
    },
    {
      question: "Why does a prompt of 500 characters not do more?",
      answer:
        "Because the prompt steers selection, which is one stage of the pipeline. It has no access to the cutting, reframing or captioning stages, so it cannot ask for an edit, a rewrite or a title. Keeping it short and concrete is the best use of it.",
    },
    {
      question: "Is the result the same every time I run the same video?",
      answer:
        "Not necessarily. Selection is a judgement about the content, and different settings — prompt, length range, clip count — produce different sets. Treat a second run as a second pass rather than a retry.",
    },
    {
      question: "Why do I get fewer clips than I asked for?",
      answer:
        "The number is a maximum. If the recording contains fewer self-contained moments than the number you chose, the job returns what could be found rather than padding the set.",
    },
    {
      question: "Can captions be translated?",
      answer:
        "No. Captions are produced in the language that is spoken. Nine languages can be selected, or the language can be detected automatically, but the output is not translated into another language.",
    },
  ],
  related: [
    {
      label: "How to turn long videos into short clips",
      href: "/blog/how-to-turn-long-videos-into-short-clips",
      description: "The practical version: choosing, cutting, framing, captioning and reviewing.",
    },
    {
      label: "AI clip generator",
      href: "/ai-clip-generator",
      description: "The controls, a prompt builder and starting settings for four recordings.",
    },
    {
      label: "Features",
      href: "/features",
      description: "Every setting, with its real range and default.",
    },
  ],
};

export default article;
