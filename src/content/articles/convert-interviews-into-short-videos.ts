import type { Article } from "./types";

const article: Article = {
  slug: "convert-interviews-into-short-videos",
  title: "How to Convert Interviews Into Short Videos",
  description:
    "How to turn a recorded interview into short videos that work on their own: finding self-contained answers, framing two speakers, and getting consent right.",
  category: "Guide",
  lede: "An interview is the easiest long recording to clip — if the answers restate the question. Here is how to find those, frame them, and stay on the right side of consent.",
  published: "2026-12-03",
  updated: "2026-12-03",
  readingMinutes: 9,
  body: [
    {
      type: "p",
      text: "Interviews are full of clips that are almost self-contained. A guest answers a question, and the answer is interesting — but it begins with “it depends on the size”, and the viewer has no idea what “it” is. The skill in converting an interview into short videos is finding the answers that carry their own question, and framing them so both people still fit.",
    },
    {
      type: "takeaways",
      items: [
        "The best interview clip is an answer that restates the question before answering.",
        "Favour the guest's answers; the interviewer's questions are context, not content.",
        "A two-shot reframes well when the speakers are close; a wide shot is better at 4:5 or 16:9.",
        "Ask for more clips than you need — interview answers vary a lot in quality.",
        "Get consent in writing before you clip someone else's voice and face.",
      ],
    },
    {
      type: "h2",
      id: "self-contained",
      text: "Find the answers that carry their own question",
    },
    {
      type: "p",
      text: "Listen for the moment the guest says the question back. “The honest answer is that we got it wrong first.” “People always ask whether it is worth it — it is, if you have three weeks.” Those sentences are portable. They work for someone who was not in the room, which is the only test that matters.",
    },
    {
      type: "table",
      caption: "Interview moments, ranked by how well they clip",
      columns: ["Moment", "How it clips", "What to do"],
      rows: [
        ["Answer that restates the question", "Excellent", "Take it as it is"],
        ["A specific example with a number", "Excellent", "Take it; the number is the hook"],
        ["A story with a turn", "Very good", "Check the ending is inside the clip"],
        ["An answer that begins with a pronoun", "Poor", "Skip it, or find a different answer"],
        ["A back-and-forth exchange", "Mixed", "Take it only if the clip is complete without the setup"],
        ["The interviewer's question alone", "Poor", "Questions are context, not content"],
      ],
    },
    {
      type: "p",
      text: "A [prompt](/ai-clip-generator#prompt) helps here more than anywhere else: “answers that restate the question, specific examples with numbers, and moments where the guest changes position”. Run the first pass, see what the recording contains, and aim the second pass.",
    },
    {
      type: "h2",
      id: "framing",
      text: "Framing two people",
    },
    {
      type: "p",
      text: "Interviews are usually shot one of three ways, and each one has a right answer.",
    },
    {
      type: "ul",
      items: [
        "**A single two-shot.** Both people in one frame, seated close together. 9:16 with auto reframing works: the crop follows whoever is speaking and still looks deliberate.",
        "**Two separate cameras, cut live.** The recording alternates between close-ups. 9:16 with auto or centre reframing works well, because each shot already has one subject.",
        "**A wide shot of a stage or a table.** No crop holds both people well. Use 4:5 or 1:1, which keep more width, or keep 16:9 and accept that the clip is not full-screen on a phone.",
      ],
    },
    {
      type: "p",
      text: "Check the frame with the sound off before you check anything else. If you cannot tell who is talking, change the reframing setting or the ratio and run the job again. [The reframing examples](/examples#reframe) show the difference between a crop that works and one that does not.",
    },
    {
      type: "h2",
      id: "length",
      text: "Length: answers need room",
    },
    {
      type: "p",
      text: "A crisp answer can be fifteen seconds. A story with a proper ending needs fifty. Set a range of about 20 to 60 seconds and let the material decide. If clips keep stopping mid-sentence, raise the longest length — the cap, not the selection, is usually the cause.",
    },
    {
      type: "p",
      text: "Interviewers often interrupt, and an interruption is a natural boundary that is not a natural ending. If a clip ends on the interviewer starting to speak, it is the wrong cut. Asking for more clips gives you alternatives at no extra cost for a standard source, as long as the clips add up to no more than the recording.",
    },
    {
      type: "h2",
      id: "captions",
      text: "Captions and names",
    },
    {
      type: "p",
      text: "Captions are generated from the speech and burned into the picture. In an interview, the errors cluster on the guest's name, their company, and any technical term — the three things the audience is most likely to notice. Read every caption before posting.",
    },
    {
      type: "p",
      text: "The same text is returned as SRT and VTT. Where a platform accepts a sidecar file, a corrected version can be uploaded — but the burned-in text in the MP4 will still show the original. If a name is wrong in the picture, re-run the job rather than hoping nobody notices.",
    },
    {
      type: "h2",
      id: "consent",
      text: "Consent, and who owns the clip",
    },
    {
      type: "p",
      text: "Clipping someone else's interview is a use of their voice and image that they may not have agreed to. Get it in writing before you publish, and be specific about where the clips will appear and for how long. A release that covers “the interview” may not cover short-form social video, and a guest who is happy to be in a podcast is not automatically happy to be in a vertical clip with bold captions.",
    },
    {
      type: "ul",
      items: [
        "Ask before the interview, not after. It is a normal question and it is easier to get a yes while the guest is engaged.",
        "Say what the clips are for: which platforms, how long they stay up, whether they may be used in paid promotion.",
        "Offer to send the clips before they go out. Most guests appreciate it, and it catches the occasional “that is not what I meant”.",
        "Keep the permission with the recording, not in an email thread you will not find.",
      ],
    },
    {
      type: "callout",
      title: "A public link is not permission",
      text: "Importing an interview by link does not make it yours to clip. You need ownership, a licence or permission — and Zybble cannot check that for you. The responsibility sits with whoever uploads the recording.",
    },
    {
      type: "h2",
      id: "workflow",
      text: "A simple workflow",
    },
    {
      type: "ol",
      items: [
        "Upload the interview and set the frame from the camera setup.",
        "Ask for ten to fifteen clips, 20 to 60 seconds, with a prompt that favours self-contained answers.",
        "Watch every clip once with the sound off to check the frame, then again with sound to check the cut.",
        "Keep the answers that carry their own question; hold two as spares.",
        "Read the captions, especially names and numbers.",
        "Send the keepers to the guest if you agreed to, then post.",
      ],
    },
    {
      type: "p",
      text: "For the mechanics of each step, see [how it works](/how-it-works). For a podcast rather than a one-off interview, [how to make podcast clips](/blog/how-to-make-podcast-clips) covers the recurring-show version of the same process.",
    },
    {
      type: "h2",
      id: "next",
      text: "Where to go next",
    },
    {
      type: "p",
      text: "If the interview was recorded as a webinar or a panel, [how to repurpose webinars](/blog/how-to-repurpose-webinars) covers the slide-and-tile layouts that change the frame decision. For a wider view of the process, start with [how to turn long videos into short clips](/blog/how-to-turn-long-videos-into-short-clips).",
    },
  ],
  faqs: [
    {
      question: "Should I clip the interviewer or the guest?",
      answer:
        "Usually the guest. Their answers are the content; the interviewer's questions are the context. A clip built around a question needs the answer to make sense, and then it is an answer clip anyway.",
    },
    {
      question: "What if the guest never restates the question?",
      answer:
        "Look for answers that are complete anyway: a story, a claim with its reason, an example with a number. Those do not need the question. Avoid answers that open with a pronoun, and expect to discard more clips than usual.",
    },
    {
      question: "How do I keep both speakers in a vertical clip?",
      answer:
        "If they are seated close together, auto reframing will follow the speaker and keep the other partly in frame. If they are far apart, use 4:5 or 1:1 — a vertical crop cannot hold two people at opposite edges.",
    },
    {
      question: "Do I need permission to clip an interview?",
      answer:
        "If the interview is yours and the guest agreed to be recorded for publication, you probably have what you need for the interview itself — but short-form clips are a different use, and it is worth asking explicitly. If the interview belongs to someone else, you need their permission as well as the guest's.",
    },
    {
      question: "How many clips should I expect from a one-hour interview?",
      answer:
        "Ask for fifteen and expect to keep five to eight. A one-hour standard interview costs 60 credits whatever the number, as long as the clips add up to no more than an hour, so a larger set costs nothing but reviewing time.",
    },
  ],
  related: [
    {
      label: "How to make podcast clips",
      href: "/blog/how-to-make-podcast-clips",
      description: "The recurring-show version: settings, moment types and batching.",
    },
    {
      label: "How to repurpose webinars",
      href: "/blog/how-to-repurpose-webinars",
      description: "Panels, slide decks and Q&A — where the frame decision changes.",
    },
    {
      label: "AI clip generator",
      href: "/ai-clip-generator",
      description: "A prompt builder and starting settings for four kinds of recording.",
    },
  ],
};

export default article;
