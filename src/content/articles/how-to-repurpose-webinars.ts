import type { Article } from "./types";

const article: Article = {
  slug: "how-to-repurpose-webinars",
  title: "How to Repurpose Webinars Into Short Clips",
  description:
    "How to turn a webinar into short clips: which segments are worth cutting, how to handle slides and small camera tiles, and where the clips do the most work.",
  category: "Guide",
  lede: "A webinar is built for the people who attended. The rest of the audience will only ever see three parts: the plain-language framing, the Q&A and the recap.",
  published: "2026-12-03",
  updated: "2026-12-03",
  readingMinutes: 9,
  body: [
    {
      type: "p",
      text: "Webinars are the most under-used recording in most organisations. They are long, they are specific, they contain real questions from real customers, and almost nobody outside the attendees ever sees them. This guide is about which parts travel, how to handle the slide-and-camera layout, and where the resulting clips do the most work.",
    },
    {
      type: "takeaways",
      items: [
        "The Q&A is the best material: questions are repeated aloud, so each answer is self-contained.",
        "Decide the frame from the layout. A full-frame speaker crops to 9:16; a slide deck with a small tile belongs at 16:9.",
        "Aim the prompt at explanations and answers, and tell it to skip slide reading and housekeeping.",
        "Ask for ten clips and keep four. For a standard source the cost is set by the length of the webinar, not the number of clips, unless the clips add up to more than the webinar.",
        "Webinar clips are not only for short-form feeds: the same files work in follow-up emails and on product pages.",
      ],
    },
    {
      type: "h2",
      id: "segments",
      text: "A webinar, segment by segment",
    },
    {
      type: "table",
      caption: "A typical 60-minute webinar",
      columns: ["Segment", "Typical length", "Clip potential", "What to do"],
      rows: [
        ["Housekeeping and agenda", "3–5 min", "None", "Exclude in the prompt"],
        ["The framing talk", "5–10 min", "High", "The plain-language problem statement is usually the best clip"],
        ["Slides with narration", "20–30 min", "Mixed", "Keep only passages where the speaker explains rather than reads"],
        ["Product demo", "10–15 min", "Low for speech, high for picture", "Use 16:9 and treat it as a screen recording"],
        ["Audience Q&A", "10–15 min", "Very high", "Questions are restated aloud, so each answer stands alone"],
        ["Close and recap", "3–5 min", "High", "The densest summary in the recording"],
      ],
    },
    {
      type: "p",
      text: "The pattern is consistent: the parts where the speaker talks to the audience clip well, and the parts where they talk to the slides do not. If you only clip one section, clip the Q&A — an audience question is the viewer's own question, spoken aloud, which makes the answer complete in a way that almost nothing else in a webinar is.",
    },
    {
      type: "h2",
      id: "layout",
      text: "The layout decides the frame",
    },
    {
      type: "p",
      text: "Most webinar tools record a composite: slides with a small camera tile, or a speaker beside a slide. That layout is the single biggest constraint on what the clips can be.",
    },
    {
      type: "table",
      caption: "Layout, frame and reframing",
      columns: ["What the recording looks like", "Frame", "Reframing", "Result"],
      rows: [
        ["Speaker full-frame, slides separate or absent", "9:16", "Auto", "A proper vertical clip"],
        ["Speaker large, slides small", "9:16 or 4:5", "Auto", "A vertical clip; the slide content is lost"],
        ["Slides large, speaker in a small tile", "16:9", "None", "A short screen recording with captions"],
        ["Wide shot of a stage or panel", "4:5 or 16:9", "None or centre", "A wider clip; not full-screen on a phone"],
        ["Separate camera recording available", "9:16 and 16:9", "Auto, then none", "Two genuinely different assets — two jobs"],
      ],
    },
    {
      type: "p",
      text: "A crop cannot add resolution that is not in the source. A camera tile the size of a postage stamp becomes a soft, tightly framed vertical clip. If that is what you have, keep 16:9 for the demo and accept that the framing talk may not be a vertical video at all — or re-record the key explanation with the camera full-frame. The [aspect ratio calculator](/tools/video-aspect-ratio-calculator) shows what each ratio does to a 16:9 source.",
    },
    {
      type: "callout",
      title: "Check the layout before you upload",
      text: "Scrub to three points in the recording. If the speaker is full-frame at any of them, those passages can be clipped vertically. If the speaker is never more than a small tile, plan the whole batch at 16:9 and treat it as a screen-recording project.",
    },
    {
      type: "h2",
      id: "prompt",
      text: "The prompt that does the most work",
    },
    {
      type: "p",
      text: "A single line removes the two least useful kinds of passage: “plain-language explanations and answers to audience questions; skip slide reading, housekeeping and the agenda”. The [prompt builder](/ai-clip-generator#prompt) composes a version of this from three choices.",
    },
    {
      type: "p",
      text: "Then ask for ten clips between 20 and 60 seconds. A 60-minute standard webinar costs 60 credits whatever the number, as long as the clips add up to no more than an hour, so the extra six are free — and they are what lets you replace a clip a colleague rejects without a second job.",
    },
    {
      type: "h2",
      id: "where-clips-work",
      text: "Where webinar clips do the most work",
    },
    {
      type: "p",
      text: "It is tempting to think of webinar clips as short-form social video. They are that, but they are also the best sales and support assets most organisations have, because they are unscripted and specific.",
    },
    {
      type: "table",
      caption: "Three destinations for the same batch",
      columns: ["Destination", "Which clips", "Format"],
      rows: [
        ["Short-form feeds", "The framing talk and the Q&A answers", "9:16, bold captions"],
        ["The follow-up email", "One clip per question you were asked most", "16:9 or 4:5, with the SRT as the text"],
        ["Product and help pages", "The recap and the demo", "16:9, embedded beside the thing it describes"],
      ],
    },
    {
      type: "p",
      text: "A 16:9 demo clip embedded next to the feature it shows answers a question better than a paragraph. And the recap — the three things the speaker said to take away — is usually the clearest explanation of the product anyone has recorded, precisely because it was not written as marketing copy.",
    },
    {
      type: "h2",
      id: "consent",
      text: "Consent and the recording",
    },
    {
      type: "p",
      text: "If the webinar was recorded with attendees' questions and names visible, check what the registration form promised. Names, faces and voices of attendees generally should not appear in clips without permission. Most webinar tools can record the Q&A with questions read aloud by the host rather than shown on screen, which is both safer and better for clipping — the question becomes part of the audio.",
    },
    {
      type: "h2",
      id: "workflow",
      text: "A workflow you can repeat",
    },
    {
      type: "ol",
      items: [
        "Export the recording with the best layout the tool offers.",
        "Check the layout at three points and choose the frame.",
        "Upload, set the prompt, ask for ten clips at 20 to 60 seconds.",
        "Sort the results: short-form candidates, embed candidates, rejects.",
        "Read the captions; webinar jargon is where errors cluster.",
        "Send the short-form set to social, the embed set to the page owner, and keep the SRT files with both.",
      ],
    },
    {
      type: "p",
      text: "For the mechanics of each step, see [how it works](/how-it-works). For the recurring-show version of the same process, [how to make podcast clips](/blog/how-to-make-podcast-clips) covers batching in more detail.",
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "The [webinar to clips page](/webinar-to-clips) has the segment table and the frame decisions in one place. If you run webinars for clients, [for agencies](/for-agencies) covers the handoff and the per-client cost. And [how AI video clipping works](/blog/how-ai-video-clipping-works) explains why the Q&A comes out so much better than the slides.",
    },
  ],
  faqs: [
    {
      question: "The presenter is a tiny tile next to the slides. What can I do?",
      answer:
        "Keep 16:9 with reframing off, so the slides stay legible, or use 4:5 if the slide content is simple. Cropping a small tile to 9:16 gives a soft, tightly framed picture. If the explanation matters, re-record it with the camera full-frame.",
    },
    {
      question: "Are slides readable in a vertical clip?",
      answer:
        "Usually not. A slide designed for a 16:9 screen loses its meaning when cropped. If the slide carries the message, export at 16:9. If the speaker carries the message, crop to the speaker and let the captions carry the words.",
    },
    {
      question: "What if the webinar was recorded without the audience questions?",
      answer:
        "You lose the most portable material. Without the question, an answer often starts with a pronoun and needs the question to make sense. A prompt asking for “answers that restate the question” helps when the speaker does that naturally; otherwise expect to keep fewer clips.",
    },
    {
      question: "How long should a webinar clip be?",
      answer:
        "Explanations need 30 to 60 seconds; a crisp answer can be 15 to 30. Set the range to 20–60 seconds and let the material decide.",
    },
    {
      question: "Can I use the same clip in an email and on social?",
      answer:
        "The file can be the same, but the frame rarely is. Social wants 9:16; an email or a page usually wants 16:9 or 4:5. That is two jobs, each charged as one, and each producing a genuinely different asset.",
    },
  ],
  related: [
    {
      label: "Webinar to clips",
      href: "/webinar-to-clips",
      description: "The segment table, the frame decision and a five-step plan.",
    },
    {
      label: "For agencies",
      href: "/for-agencies",
      description: "Running client webinars through a repeatable workflow.",
    },
    {
      label: "Examples",
      href: "/examples",
      description: "A 50-minute webinar with three moments marked.",
    },
  ],
};

export default article;
