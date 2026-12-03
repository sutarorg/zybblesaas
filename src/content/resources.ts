/**
 * Resource content.
 *
 * Everything here is first-party documentation about how Zybble works — not
 * invented case studies, not fabricated author bylines, not placeholder posts.
 * The blog index ships an honest empty state until real posts exist.
 */

export type HelpTopic = {
  id: string;
  title: string;
  intro: string;
  entries: Array<{ id: string; question: string; answer: string }>;
};

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: "getting-started",
    title: "Getting started",
    intro:
      "What you need before your first upload, and what to expect from it.",
    entries: [
      {
        id: "first-upload",
        question: "What should my first upload be?",
        answer:
          "Use a complete recording you already know well — an episode you have listened back to. You will be able to judge whether the moments Zybble picks are the ones you would have picked, which is the fastest way to decide whether it is useful to you.",
      },
      {
        id: "best-source-material",
        question: "What kind of recording works best?",
        answer:
          "Speech-led video with clear audio: podcasts, interviews, webinars, panels, course recordings and livestream replays. One or more people talking gives highlight detection something to work with. Music, silent footage and fast-cut montages do not.",
      },
      {
        id: "upload-limits",
        question: "What file types and sizes can I upload?",
        answer:
          "The upload screen shows the file types and size limits that apply to your account at the time you upload. They are stated there rather than here so the limits you see are always the current ones.",
      },
    ],
  },
  {
    id: "credits-and-billing",
    title: "Credits and billing",
    intro: "How credits are bought, spent and returned.",
    entries: [
      {
        id: "what-credits-buy",
        question: "What do credits actually buy?",
        answer:
          "Processing. Every credit pack unlocks the entire product, so credits are never spent unlocking a feature. They are deducted when Zybble processes a video and produces clips.",
      },
      {
        id: "cost-of-a-job",
        question: "How do I know what a job will cost?",
        answer:
          "The credit cost is shown before you confirm a generation. Cost scales with the length of the source video and the number of clips you ask for, so a twenty-minute interview costs less than a two-hour episode.",
      },
      {
        id: "buying-more",
        question: "How do I buy more credits?",
        answer:
          "From the billing screen in your account. There is no subscription and no automatic top-up — you buy another pack when you want one, and nothing is charged until you do.",
      },
      {
        id: "refunds",
        question: "Can I get a refund?",
        answer:
          "Credit packs are not refundable at our discretion, because credits are delivered immediately. Duplicate charges, billing errors and credits lost to a fault on our side are always put right, and your statutory consumer rights are unaffected. The Refund Policy sets out the detail.",
      },
    ],
  },
  {
    id: "generating-clips",
    title: "Generating clips",
    intro: "What happens during a generation, and what to do when it misfires.",
    entries: [
      {
        id: "how-many-clips",
        question: "How many clips will I get?",
        answer:
          "It depends on the recording. Zybble does not promise a fixed number, because a dense hour-long conversation genuinely contains more usable moments than a short monologue. You choose how many to generate and keep the ones worth posting.",
      },
      {
        id: "generation-failed",
        question: "A generation failed — what now?",
        answer:
          "Credits consumed by a job that failed because of a fault on our side are returned to your balance. If that has not happened, contact support with the project name and roughly when it ran, and we will return them manually and tell you what went wrong.",
      },
      {
        id: "bad-clip-selection",
        question: "The clips it picked aren't the ones I'd have picked",
        answer:
          "Highlight detection is a judgment made by a model, and it will not always agree with yours. Generate a larger set and discard what you do not want, and check the source audio — crosstalk, heavy background music and low-volume speakers all make the selection worse.",
      },
    ],
  },
  {
    id: "captions-and-export",
    title: "Captions and export",
    intro: "Getting clips out of Zybble in a usable state.",
    entries: [
      {
        id: "caption-accuracy",
        question: "The captions got a word wrong",
        answer:
          "Automatic transcription struggles with names, jargon, accents and people talking over each other. Always read captions before publishing. Where caption editing is supported for your clip, the caption editor shows the options available.",
      },
      {
        id: "export-formats",
        question: "What formats can I download?",
        answer:
          "MP4 for the clip itself, plus SRT and VTT caption sidecar files where the clip supports them. The export panel lists exactly what is available for the clip you are looking at.",
      },
      {
        id: "aspect-ratios",
        question: "Can I change the aspect ratio?",
        answer:
          "Clips are reframed to the aspect ratios Zybble supports, shown as options in the export panel. Anything not listed there is not supported yet.",
      },
    ],
  },
  {
    id: "account-and-data",
    title: "Account and data",
    intro: "Your files, your account and your rights over both.",
    entries: [
      {
        id: "delete-project",
        question: "How do I delete a project and its files?",
        answer:
          "Delete the project from your account and its uploads and generated clips are removed from active storage, then purged from backups on our standard rotation. Download anything you want to keep first.",
      },
      {
        id: "training",
        question: "Is my video used to train AI models?",
        answer:
          "No. Your uploads are used to produce your clips. They are not sold, and they are not used to train models that serve other customers. The Privacy Policy sets out exactly what is stored and for how long.",
      },
      {
        id: "close-account",
        question: "How do I close my account?",
        answer:
          "Contact support and ask. We delete or anonymise your account data except where law requires us to keep billing records, and we confirm when it is done.",
      },
    ],
  },
];

export type Guide = {
  slug: string;
  title: string;
  summary: string;
  readingMinutes: number;
  steps: string[];
};

export const GUIDES: Guide[] = [
  {
    slug: "first-clip",
    title: "From a full episode to your first clip",
    summary:
      "The complete path through Zybble once, with the decisions you make at each point and why they matter.",
    readingMinutes: 6,
    steps: [
      "Pick a recording you know well, so you can judge the selection honestly.",
      "Upload the whole thing — trimming first removes the context highlight detection uses.",
      "Check the credit cost shown before you confirm, and start with a modest number of clips.",
      "Watch every returned clip in full rather than judging from the thumbnail.",
      "Read the captions for names and jargon before you export anything.",
      "Download the MP4, and the SRT or VTT if your destination platform accepts one.",
    ],
  },
  {
    slug: "better-source-audio",
    title: "Recording audio that produces better clips",
    summary:
      "Highlight detection and captions both work from the audio. Small changes at the recording stage pay off at the clip stage.",
    readingMinutes: 5,
    steps: [
      "Give each speaker their own microphone, close to the mouth.",
      "Record a separate track per speaker where your setup allows it.",
      "Keep background music out of the room; add it afterwards if you want it.",
      "Ask guests to let a sentence finish before replying — crosstalk hurts both transcription and cut points.",
      "Say names and technical terms clearly the first time they appear.",
      "Leave a beat of silence between topics; clean boundaries make cleaner cuts.",
    ],
  },
  {
    slug: "choosing-clips",
    title: "Choosing which generated clips to keep",
    summary:
      "Zybble proposes. The judgment about what is worth posting is still yours, and it is the part that decides whether any of this works.",
    readingMinutes: 4,
    steps: [
      "Watch the first three seconds on mute — that is how most people will meet the clip.",
      "Check the clip makes sense to someone who has not heard the episode.",
      "Cut anything that needs a setup line the clip does not contain.",
      "Prefer a complete small idea over a fragment of a big one.",
      "Keep a mix of lengths rather than publishing six clips of the same shape.",
      "Discard freely. A smaller set of good clips beats a full set of adequate ones.",
    ],
  },
  {
    slug: "credits-planning",
    title: "Planning a credit budget around your publishing rhythm",
    summary:
      "How to think about credits when there is no subscription to smooth the cost out for you.",
    readingMinutes: 4,
    steps: [
      "Work out how many recordings you publish in a typical month.",
      "Run one representative recording first and note the credit cost it reported.",
      "Multiply by your monthly volume to get a realistic baseline.",
      "Add headroom for re-runs — you will regenerate some episodes.",
      "Buy the pack that covers a month or two, not a year; nothing expires at month end.",
      "Re-check the number after a few months; your clip count per episode will settle.",
    ],
  },
];

export type Tutorial = {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  level: "Start here" | "Everyday" | "Getting more out of it";
};

export const TUTORIALS: Tutorial[] = [
  {
    slug: "upload-a-recording",
    title: "Upload a recording",
    summary:
      "Where the upload lives, what the progress states mean, and what to do if an upload stalls.",
    minutes: 3,
    level: "Start here",
  },
  {
    slug: "read-the-credit-cost",
    title: "Read the credit cost before confirming",
    summary:
      "Find the estimate on the generation screen and understand what drives it up or down.",
    minutes: 2,
    level: "Start here",
  },
  {
    slug: "preview-a-clip",
    title: "Preview a clip properly",
    summary:
      "Use full preview rather than the thumbnail, and what to listen for on the first pass.",
    minutes: 3,
    level: "Everyday",
  },
  {
    slug: "adjust-captions",
    title: "Adjust the supported caption options",
    summary:
      "Where caption styling lives, which options are available, and how to check accuracy fast.",
    minutes: 4,
    level: "Everyday",
  },
  {
    slug: "export-mp4-and-captions",
    title: "Export an MP4 and its caption file",
    summary:
      "Download a finished clip, and take the SRT or VTT where the clip supports it.",
    minutes: 3,
    level: "Everyday",
  },
  {
    slug: "delete-a-project",
    title: "Delete a project and its files",
    summary:
      "Remove uploads and generated clips from your account, and what happens to backups.",
    minutes: 2,
    level: "Getting more out of it",
  },
];
