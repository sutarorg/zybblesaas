/**
 * Copy for /features.
 *
 * Every number here comes from the product's own constraint modules
 * (`lib/dashboard/clipsdk.ts`, `lib/dashboard/credits.ts`) or from the
 * owner's pricing feature list. Where a capability is still described with
 * "supported" language, that is deliberate — see CAPABILITIES in
 * content/site.ts.
 */

export const FEATURES_HERO = {
  eyebrow: "Features",
  title: "One long video in.",
  accent: "Several short clips out.",
  lede: "Zybble does one job and does it end to end: it reads a long recording, finds the moments worth cutting, frames them for a phone, captions them, and hands you files you can post anywhere.",
  actions: [
    { label: "See the packs", href: "/pricing" },
    { label: "How it works", href: "/how-it-works" },
  ],
};

export type Capability = {
  id: string;
  label: string;
  headline: string;
  body: string;
  controls: string[];
  note: string;
};

export const CAPABILITY_LIST: Capability[] = [
  {
    id: "moments",
    label: "Highlight detection",
    headline: "It finds the parts that stand on their own.",
    body: "A clip only works if it makes sense to someone who was not in the room. Zybble works through the recording looking for complete thoughts: a story with a punchline, a clear claim, an answer that does not need the question, a change of subject. Those become the clips; the warm-up, the housekeeping and the dead air do not.",
    controls: [
      "A written prompt of up to 500 characters to say what you are looking for",
      "The spoken language, or automatic detection",
      "How many clips to return, from 1 to 20",
    ],
    note: "Detection works on speech. A recording with no speech in it returns nothing to cut, and the job fails without charging you.",
  },
  {
    id: "clips",
    label: "Multiple clips",
    headline: "Several clips from one upload, with no per-clip price.",
    body: "You choose how many clips to ask for, between 1 and 20. A job is charged the greater of its source minutes and the total minutes of the clips it returns, so for a standard source asking for more does not cost more unless the clips add up to more than the source. A 42-minute interview with twenty clips of up to 90 seconds costs the same as one with three.",
    controls: [
      "Clip count: 1 to 20, five by default",
      "Shortest clip: 10 to 85 seconds, 20 by default",
      "Longest clip: 15 to 90 seconds, 60 by default, and at least five seconds longer than the shortest",
    ],
    note: "A clip is at most 90 seconds long, which is inside the limit of every short-form platform.",
  },
  {
    id: "captions",
    label: "Captions",
    headline: "Captions that are part of the picture, and files for everywhere else.",
    body: "Captions are generated from the speech in the recording and burned into the clip, so they are there on every platform whether or not the viewer turns on subtitles. The same text is also returned as SRT and VTT files for platforms that take a sidecar.",
    controls: [
      "Caption style: bold, karaoke, minimal or none",
      "SRT and VTT are returned with every clip, whatever the style",
    ],
    note: "Captions are generated, not written. Read them before you post — a wrong word in a burned-in caption is a wrong word in the video.",
  },
  {
    id: "reframe",
    label: "Reframing",
    headline: "A horizontal frame, turned upright without losing the speaker.",
    body: "Most long recordings are shot for a wide screen. Zybble chooses a vertical crop for each clip rather than shrinking the whole frame, so the person talking stays the subject.",
    controls: [
      "Auto: the crop follows whoever is speaking",
      "Centre: the crop stays on the middle of the frame",
      "None: the whole frame is kept, over a blurred copy of itself",
    ],
    note: "Supported reframing is a crop, not a re-shoot. A speaker who walks out of frame, or two speakers at opposite edges, will still be hard to frame.",
  },
  {
    id: "aspect",
    label: "Aspect ratios",
    headline: "Four frames, one recording.",
    body: "Pick the frame the clip is for. The same moment can go out as a full-screen vertical, a square, a taller feed post or the original landscape.",
    controls: [
      "9:16 at 1080 × 1920 for Shorts, Reels and TikTok",
      "1:1 at 1080 × 1080 for square feed posts",
      "4:5 at 1080 × 1350 for taller feed video",
      "16:9 at 1920 × 1080 for the original frame",
    ],
    note: "One job produces one frame. Run the job again for a second ratio — the second run is a new job and is charged as one.",
  },
  {
    id: "exports",
    label: "Exports",
    headline: "Files you own, with nothing attached.",
    body: "Every clip comes back as an MP4 you can download, a poster image for the thumbnail, and the caption files. Zybble does not publish, schedule or post on your behalf — the files are yours to put wherever you like.",
    controls: [
      "MP4 for the clip itself",
      "A poster image taken from the clip",
      "SRT and VTT caption files",
    ],
    note: "Download links are short-lived for safety. Save the files you want to keep.",
  },
];

export const SETTINGS_TABLE = {
  caption: "The controls you get before a job starts",
  columns: ["Setting", "What you choose", "Default"],
  rows: [
    ["Clips", "1 to 20", "5"],
    ["Shortest clip", "10 to 85 seconds", "20 seconds"],
    ["Longest clip", "15 to 90 seconds, at least 5 seconds more than the shortest", "60 seconds"],
    ["Aspect ratio", "9:16, 1:1, 4:5 or 16:9", "9:16"],
    ["Reframing", "Auto, centre or none", "Auto"],
    ["Caption style", "Bold, karaoke, minimal or none", "Bold"],
    ["Language", "Detect automatically, or English, Spanish, French, German, Portuguese, Italian, Dutch, Hindi or Japanese", "Detect automatically"],
    ["Prompt", "Up to 500 characters of guidance for the selection", "None"],
  ],
};

export const SOURCE_LIMITS = {
  caption: "What you can upload",
  columns: ["Limit", "Value", "Why it matters"],
  rows: [
    ["File size", "Up to 5 GB", "Large enough for a long recording at a normal bitrate."],
    ["Length", "Up to 48 hours", "Only the first 3 hours are processed, so split anything longer."],
    ["Formats", "MP4, MOV, WebM, MKV", "If your recorder exports something else, convert it first."],
    ["Links", "A YouTube, TikTok or Twitch link to a video you own, or a direct link to a video file", "A public link is not permission. You need the right to use the recording."],
  ],
};

export const NOT_DOING = [
  {
    title: "It does not post for you",
    body: "No publishing, no scheduling, no queues. Zybble stops at the download so you keep control of what goes out and when.",
  },
  {
    title: "It does not touch your social accounts",
    body: "There is nothing to connect and no permissions to grant. Zybble never sees your accounts, your followers or your analytics.",
  },
  {
    title: "It is not a timeline editor",
    body: "There is no multi-track timeline, no keyframes and no colour grading. If you need to cut a scene together by hand, use an editor.",
  },
  {
    title: "It does not write from nothing",
    body: "Captions come from the words spoken in your recording. Zybble does not script, invent or embellish what anyone said.",
  },
];

export const FEATURES_FAQ = [
  {
    question: "Does asking for more clips cost more?",
    answer:
      "For a standard source, no — unless the clips add up to more than the source. Credits are one for each started minute of the source, and a job is charged the greater of its source minutes and the total minutes of its clips. A source above 1080p, above 60 fps or at a high bitrate bills clip minutes at a higher rate, so there the length of the clips decides the cost. The estimate is shown before you confirm.",
  },
  {
    question: "Can I edit a clip after it is generated?",
    answer:
      "You can preview every clip and download it. Zybble is not a timeline editor, so it does not offer trimming, reordering or colour work. If a clip needs a different start, a different length or a different frame, run the job again with different settings.",
  },
  {
    question: "Are the captions editable?",
    answer:
      "Captions are generated from the speech in the recording, and you choose the style before the job runs. Read the caption text before you post; a burned-in caption cannot be corrected afterwards without re-running the job.",
  },
  {
    question: "Can I get the same moment in two aspect ratios?",
    answer:
      "Yes, by running the job twice — once per ratio. Each run is a separate job and is charged as one, because each is a full pass over the recording.",
  },
  {
    question: "What happens to the file I upload?",
    answer:
      "The processing service keeps its copy of your source and the rendered clips for seven days, then deletes them. Zybble stores what it keeps in its own storage; how long that is, and how to delete it, is set out in the privacy policy.",
  },
];

export const FEATURES_RELATED = [
  {
    label: "How it works",
    href: "/how-it-works",
    description: "The five stages a recording passes through, and what each one needs from you.",
  },
  {
    label: "Examples",
    href: "/examples",
    description: "Sample clips with their real durations and resolutions, and what to look for in each.",
  },
  {
    label: "Clip duration calculator",
    href: "/tools/clip-duration-calculator",
    description: "Convert a clip length into seconds, frames and ISO 8601, and check it against platform limits.",
  },
];
