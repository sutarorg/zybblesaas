import type { Article } from "./types";

const article: Article = {
  slug: "how-to-add-captions-to-short-videos",
  title: "How to Add Captions to Short Videos",
  description:
    "A guide to captions for short video: why they matter, the three styles, where to place them, reading speed, accuracy, and when to use SRT or VTT files.",
  category: "Guide",
  lede: "Captions are not a finishing touch. On a phone, with the sound off, they are the clip — so style, placement and accuracy are three decisions worth getting right.",
  published: "2026-12-03",
  updated: "2026-12-03",
  readingMinutes: 9,
  body: [
    {
      type: "p",
      text: "Short-form video is watched in places where sound is not an option: a queue, a bus, a desk with headphones in a drawer. Platforms autoplay muted, and the viewer decides in about a second whether to turn the sound on. Captions are what make a clip work in that first second, which makes them part of the clip rather than a layer on top of it.",
    },
    {
      type: "p",
      text: "This guide covers the decisions: burned-in or sidecar, which style, where on the frame, how fast the words can appear, and how to catch the errors that matter.",
    },
    {
      type: "takeaways",
      items: [
        "Burned-in captions show everywhere with no setting to turn on. Sidecar files (SRT, VTT) are optional extras.",
        "Three styles cover almost everything: bold for a phone at arm's length, karaoke for fast speech, minimal when the picture already carries the message.",
        "Keep captions out of the bottom fifth of a vertical frame, where platforms put their own buttons.",
        "Read every caption. Names, numbers and jargon are where transcription errors cluster.",
        "A sidecar file can be corrected; burned-in text cannot.",
      ],
    },
    {
      type: "h2",
      id: "two-forms",
      text: "Two forms of caption",
    },
    {
      type: "table",
      caption: "Burned-in captions and sidecar files",
      columns: ["", "Burned in", "SRT / VTT sidecar"],
      rows: [
        ["What it is", "Text drawn into the picture", "A separate text file with timings"],
        ["Shows on every platform", "Yes", "Only where the platform or player loads it"],
        ["Can be turned off by the viewer", "No", "Yes"],
        ["Can be corrected afterwards", "No", "Yes, in a text editor"],
        ["Works with sound off", "Yes", "Only if the viewer has captions enabled"],
        ["Helps accessibility tools", "Partly — it is visible, but not machine-readable", "Yes — screen readers and search can read it"],
      ],
    },
    {
      type: "p",
      text: "For short-form feeds, burned-in captions are the practical choice: they are there for everyone, with no setting to discover. Sidecar files matter in two cases — an embedded video on your own site, where a player can offer a caption toggle, and a platform that asks for a subtitle file. Zybble gives you both: captions in the picture, and the same text as [SRT and VTT](/features#outputs).",
    },
    {
      type: "h2",
      id: "styles",
      text: "The three styles, and when each fits",
    },
    {
      type: "table",
      caption: "Caption styles",
      columns: ["Style", "What it looks like", "Best for", "Avoid when"],
      rows: [
        ["Bold", "Heavy type with a contrasting outline, one to three words per line", "A phone at arm's length; the default for short-form", "The speaker is already very visual and the text would cover it"],
        ["Karaoke", "The full line shown, with words lighting up as they are spoken", "Fast speech; dense explanations; keeping the eye on the words", "The speech is slow and the highlight feels mechanical"],
        ["Minimal", "A single quiet line, close to a subtitle", "A frame that already carries the message; a calm, serious tone", "The clip has to work with the sound off"],
        ["None", "No text", "A clip that will get platform subtitles, or where text would spoil the picture", "Most short-form feeds"],
      ],
    },
    {
      type: "p",
      text: "Pick one style per show and keep it. A feed where every clip has a different caption style looks like it came from five different accounts. [The three styles side by side](/examples#captions) are shown on the examples page.",
    },
    {
      type: "h2",
      id: "placement",
      text: "Placement: the safe area",
    },
    {
      type: "p",
      text: "A vertical video is not a blank canvas. Platforms overlay their own interface on the bottom and the right-hand side: the account name, the caption, the buttons, the progress bar. Text placed there is covered, not read.",
    },
    {
      type: "ul",
      items: [
        "Keep captions above roughly the bottom fifth of a 9:16 frame.",
        "Keep them away from the right-hand edge, where like, comment and share buttons sit.",
        "Avoid the very top, where the platform's own header and search bar appear.",
        "Aim for the lower-middle of the frame: over the speaker's chest, not their face.",
        "Test on a phone, in the app, with the sound off. A desktop preview shows none of the overlays.",
      ],
    },
    {
      type: "callout",
      title: "Why burned-in captions are placed for you",
      text: "When a tool burns captions in, it decides the position, and a good one places them inside the area platforms leave alone. That is one of the practical arguments for generating captions rather than adding them by hand: the safe area is a moving target, and a maintained default tracks it better than a manual placement made once.",
    },
    {
      type: "h2",
      id: "reading-speed",
      text: "Reading speed and line length",
    },
    {
      type: "p",
      text: "A caption has to be read in the time it is on screen, while the viewer is also watching the speaker. Three rules keep it readable.",
    },
    {
      type: "ol",
      items: [
        "**Short lines.** One to three words per line for a bold style; never a full sentence across the width of a phone.",
        "**Few words at a time.** Two or three words per caption beat a scrolling paragraph. The eye reads a phrase, not a line.",
        "**No faster than speech.** Words should appear as they are spoken, not ahead of the voice. Karaoke-style highlighting is what makes the timing visible.",
      ],
    },
    {
      type: "p",
      text: "The practical test is to watch the clip with the sound off and see whether you can follow the argument. If you have to pause to read, the captions are too dense.",
    },
    {
      type: "h2",
      id: "accuracy",
      text: "Accuracy: where the errors are",
    },
    {
      type: "p",
      text: "Captions are generated from the speech in the recording, which means they inherit every mishearing. The errors are not random. They cluster in four places.",
    },
    {
      type: "ul",
      items: [
        "**Names.** People, companies, products. The words the audience is most likely to notice.",
        "**Numbers and units.** “Fifteen” versus “fifty”, “per cent” versus “percent”, “K” versus “thousand”.",
        "**Jargon and acronyms.** The vocabulary of your field, which the model has seen less often than everyday speech.",
        "**Homophones.** Their/there, its/it's, to/two — errors that read as typos rather than mishearings.",
      ],
    },
    {
      type: "p",
      text: "So: read every caption before you post. It takes a few seconds per clip, and a wrong name is the kind of mistake that costs you the person it belongs to. If a name is wrong in burned-in text, re-run the job — or use the [SRT or VTT](/tutorials) where a platform accepts a sidecar, and correct the text there.",
    },
    {
      type: "h2",
      id: "audio-only",
      text: "When the clip is audio over a still image",
    },
    {
      type: "p",
      text: "An audio-only podcast paired with a still image has no moving picture, so the captions are the only thing that moves. In that case choose a large, legible style, keep the lines short, and make the still image something other than a logo on a flat background. [How to make podcast clips](/blog/how-to-make-podcast-clips) covers the rest of that setup.",
    },
    {
      type: "h2",
      id: "accessibility",
      text: "Captions are an accessibility feature too",
    },
    {
      type: "p",
      text: "Captions let deaf and hard-of-hearing viewers follow a clip, and they help anyone watching in a noisy place or in a second language. That is a reason to include them even where a platform offers automatic subtitles: automatic subtitles are a fallback, not a substitute for text you have read yourself.",
    },
    {
      type: "p",
      text: "Sidecar files help further, because a machine-readable caption can be read by assistive technology and indexed by search. Keeping the SRT next to the MP4 costs nothing and makes the clip more useful to more people.",
    },
    {
      type: "h2",
      id: "workflow",
      text: "A caption workflow that takes seconds",
    },
    {
      type: "ol",
      items: [
        "Choose the style before the job runs — it is a setting, and it cannot be changed afterwards.",
        "Watch the clip once with the sound off. Can you follow it?",
        "Read the captions against the audio. Check names, numbers and jargon.",
        "If the picture is wrong, re-run with a different style. If the words are wrong, re-run or correct the sidecar.",
        "Keep the SRT and VTT with the MP4, named the same.",
      ],
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "The [features page](/features#capabilities) lists the caption options alongside the other controls. For the whole process, [how to turn long videos into short clips](/blog/how-to-turn-long-videos-into-short-clips) puts captions in context. And the [tutorial on caption files](/tutorials) walks through SRT and VTT step by step.",
    },
  ],
  faqs: [
    {
      question: "Should I burn captions in or use a subtitle file?",
      answer:
        "For short-form feeds, burn them in: they show on every platform with no setting to turn on. Use a sidecar file as well where you embed video on your own site or a platform asks for one — it can be corrected, and it is machine-readable.",
    },
    {
      question: "Can I edit captions after a clip is made?",
      answer:
        "Not the burned-in ones. They are part of the picture. The SRT and VTT files contain the same text and can be edited in a text editor, but the MP4 will still show the original.",
    },
    {
      question: "Where should captions go on a vertical video?",
      answer:
        "In the lower-middle of the frame, above the bottom fifth and away from the right-hand edge, where platforms overlay their own buttons and text. Test in the app on a phone — a desktop preview shows none of the overlays.",
    },
    {
      question: "Does Zybble translate captions?",
      answer:
        "No. Captions are produced in the language that is spoken. Nine languages can be selected, or the language can be detected automatically.",
    },
    {
      question: "Are captions included in every plan?",
      answer:
        "There are no plans. Every credit pack includes the complete product, captions and the SRT and VTT exports included. See [pricing](/pricing).",
    },
  ],
  related: [
    {
      label: "Examples",
      href: "/examples",
      description: "The three caption styles side by side, on a mock frame.",
    },
    {
      label: "Features",
      href: "/features",
      description: "Caption styles, aspect ratios and the four files every clip comes with.",
    },
    {
      label: "Tutorials",
      href: "/tutorials",
      description: "A step-by-step procedure for using the SRT and VTT files.",
    },
  ],
};

export default article;
