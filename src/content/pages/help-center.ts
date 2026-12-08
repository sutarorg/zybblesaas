/**
 * Help Center articles.
 *
 * Plain data so the browser component can filter it by text. Each article is
 * a question someone actually asks, answered with the same facts the product
 * enforces — no invented timings, no promises the app cannot keep.
 */

export type HelpArticle = {
  id: string;
  category: "Uploading" | "Credits and billing" | "Clips and downloads" | "Account and privacy" | "Limits";
  question: string;
  summary: string;
  body: string[];
  links?: Array<{ label: string; href: string }>;
};

export const HELP_CATEGORIES = [
  "Uploading",
  "Credits and billing",
  "Clips and downloads",
  "Account and privacy",
  "Limits",
] as const;

export const HELP_ARTICLES: HelpArticle[] = [
  {
    id: "what-can-i-upload",
    category: "Uploading",
    question: "What can I upload?",
    summary: "Video files up to 5 GB and 48 hours, in four formats — and only the first three hours are processed.",
    body: [
      "Accepted formats: MP4, MOV, WebM and MKV. The file can be up to 5 GB and up to 48 hours long.",
      "Only the first three hours of a source are processed. If your recording is longer, split it into parts and run each part as its own job.",
      "You can also import by link: a YouTube, TikTok or Twitch link to a video you own, or a direct link to a video file. A public link is not permission — you need the right to use the recording.",
    ],
    links: [{ label: "Features and limits", href: "/features#controls" }],
  },
  {
    id: "no-speech",
    category: "Uploading",
    question: "My job failed and the recording has no speech. Why?",
    summary: "Highlight detection reads speech. A recording with no speech has nothing to find, so the job fails and the credits are released.",
    body: [
      "Zybble transcribes the audio and works from the transcript. Music videos, silent footage, montage edits and screen recordings with no narration give it nothing to read.",
      "A failed job releases the whole reservation, so you are not charged for output you did not receive.",
      "If the recording does have speech and still failed, check that the audio track is present and audible, then contact support with the job details.",
    ],
    links: [{ label: "Contact support", href: "/contact" }],
  },
  {
    id: "long-recording",
    category: "Uploading",
    question: "My recording is longer than three hours. What happens?",
    summary: "The upload is accepted, but only the first three hours are processed and billed.",
    body: [
      "A source up to 48 hours long is accepted. Past three hours, the remainder is not processed — and not billed.",
      "For a four-hour livestream, the last hour is simply not in the results. To clip it, export that hour as a separate file and run it as its own job.",
    ],
  },
  {
    id: "how-credits-are-calculated",
    category: "Credits and billing",
    question: "How is the credit cost calculated?",
    summary: "One credit for each started minute of the source, or the total minutes of the clips, whichever is greater, with a minimum of one.",
    body: [
      "A 42-minute recording costs 42 credits. A 61-second video costs 2, because it has started a second minute. Every job costs at least 1 credit.",
      "The estimate is shown before you confirm the job, and nothing can be charged above the amount held for it.",
      "A job costs the greater of its source minutes and the total minutes of the clips it returns. For a standard source — 1080p or lower, 60 fps or lower and a normal bitrate — asking for 20 clips instead of 3 does not change the cost unless the clips add up to more than the source. A source above 1080p, above 60 fps or at a high bitrate bills clip minutes at a higher rate.",
    ],
    links: [{ label: "Pricing", href: "/pricing" }],
  },
  {
    id: "reservation",
    category: "Credits and billing",
    question: "Why is my available balance lower than my total?",
    summary: "A running job holds its estimate plus a small buffer. The unused part is released when the job settles.",
    body: [
      "Starting a job reserves the estimate plus a buffer of 10%, capped at 5 credits. Reserved credits leave your available balance but are not yet charged.",
      "When the job finishes, Zybble settles against the duration the processing service confirms. Anything above that is released immediately.",
      "If a job would cost more than was reserved, Zybble absorbs the difference rather than taking credits you did not agree to.",
    ],
  },
  {
    id: "failed-job-credits",
    category: "Credits and billing",
    question: "A job failed. Were my credits taken?",
    summary: "No. A failed, cancelled or empty job releases the whole reservation.",
    body: [
      "If a generation fails, is cancelled, or the processing service returns no clips, the full reservation goes back to your balance.",
      "If you see a balance that looks wrong after a failure, contact support with the job and it will be put right.",
    ],
    links: [{ label: "Contact support", href: "/contact" }],
  },
  {
    id: "do-credits-expire",
    category: "Credits and billing",
    question: "Do credits expire?",
    summary: "No. There is no monthly reset and no expiry window.",
    body: [
      "Credits bought once stay on the account until you spend them. There is no subscription, so there is no billing period for them to expire at the end of.",
      "If that ever changes, it will be stated at the point of purchase and not applied retroactively.",
    ],
  },
  {
    id: "refund",
    category: "Credits and billing",
    question: "Can I get a refund?",
    summary: "Not for a change of mind once credits are delivered — but duplicate charges, billing errors and our own faults are always put right.",
    body: [
      "Credits are delivered immediately and are spent by processing, so Zybble does not offer discretionary refunds after purchase.",
      "That does not override the refund rights you have under consumer law where you live, and it does not cover duplicate charges, billing errors or credits lost to a fault on our side.",
    ],
    links: [{ label: "Refund Policy", href: "/refund-policy" }],
  },
  {
    id: "clips-end-early",
    category: "Clips and downloads",
    question: "My clips keep ending mid-sentence.",
    summary: "Raise the longest clip length, ask for more clips, and add a prompt that names what you want.",
    body: [
      "The longest setting caps every clip. If it is too low, a complete thought has no room to finish. Raise it to 90 seconds.",
      "Ask for more clips than you need so a truncated one can be discarded. For a standard source the extra clips do not raise the cost unless they add up to more than the source.",
      "A prompt such as “complete answers that restate the question” steers the selection toward passages that can end cleanly.",
    ],
    links: [{ label: "Prompt builder", href: "/ai-clip-generator#prompt" }],
  },
  {
    id: "speaker-out-of-frame",
    category: "Clips and downloads",
    question: "The speaker is cut off in the vertical clip.",
    summary: "Reframing is a crop of the picture you shot. Try centre reframing, a wider ratio, or 16:9.",
    body: [
      "Auto reframing follows whoever is speaking, but it can only crop what is in the frame. Someone who walks out of shot, or two speakers at opposite edges, cannot be framed by any crop.",
      "Try centre reframing, which keeps the middle of the frame. If two people need to stay in shot, 4:5 or 1:1 holds more of the width than 9:16.",
      "For a wide panel or a screen share, export at 16:9 with reframing off and keep the original frame.",
    ],
  },
  {
    id: "downloads",
    category: "Clips and downloads",
    question: "What files do I get for each clip?",
    summary: "An MP4, a poster image, and the captions as SRT and VTT.",
    body: [
      "Every clip comes back as an MP4 at the aspect ratio you chose, a poster image taken from the clip, and the caption text as SRT and VTT.",
      "Download links are short-lived for safety. Save the files you want to keep.",
      "Zybble does not publish, schedule or post on your behalf, and it does not connect to any social account.",
    ],
  },
  {
    id: "caption-errors",
    category: "Clips and downloads",
    question: "A caption has a wrong word. Can I fix it?",
    summary: "Not in place — captions are burned in. Read them before posting; re-run the job if a clip needs a different caption.",
    body: [
      "Captions are generated from the speech and burned into the picture, so they cannot be edited after the job.",
      "Read every caption before you post. Names, numbers and technical terms are where errors show up.",
      "The SRT and VTT files contain the same text. If a platform takes a sidecar subtitle file, you can correct the text there — but the burned-in version in the MP4 will still show the original.",
    ],
  },
  {
    id: "two-aspect-ratios",
    category: "Clips and downloads",
    question: "Can I get the same clip in two aspect ratios?",
    summary: "Yes, by running the job twice. Each run is a full pass over the recording and is charged as one.",
    body: [
      "One job produces one frame. To get 9:16 and 4:5 versions of the same moment, run the job once for each ratio.",
      "Both runs cost the same as the source length in credits, because both are complete passes.",
    ],
  },
  {
    id: "what-happens-to-uploads",
    category: "Account and privacy",
    question: "What happens to the video I upload?",
    summary: "It is used to make your clips. It is not sold and not used to train models that serve other customers.",
    body: [
      "Uploads are used to produce your clips and to let you download the results. They are not sold, and they are not used to train models that serve other customers.",
      "The processing service keeps its copy of the source and the rendered clips for seven days, then deletes them. Zybble stores what it keeps in its own storage; you can delete a project and its files from your account.",
      "The Privacy Policy sets out what is stored, for how long, and who processes it.",
    ],
    links: [{ label: "Privacy Policy", href: "/privacy" }],
  },
  {
    id: "social-accounts",
    category: "Account and privacy",
    question: "Does Zybble need access to my social accounts?",
    summary: "No. There is nothing to connect and no permissions to grant.",
    body: [
      "Zybble does not publish, schedule or post, so it never asks for access to YouTube, Instagram, TikTok or any other account.",
      "It also does not see your followers or your analytics. The only thing that leaves Zybble is the files you download.",
    ],
  },
  {
    id: "delete-account",
    category: "Account and privacy",
    question: "How do I delete a project or my account?",
    summary: "Delete a project and its files from your account; for the account itself, contact support.",
    body: [
      "A project and its files can be deleted from your account. Deleting a project removes the source and the clips Zybble holds for it.",
      "To delete the account itself, write to support from the address on the account. The Privacy Policy describes what is kept for legal reasons, such as purchase records.",
    ],
    links: [{ label: "Contact support", href: "/contact" }],
  },
  {
    id: "clip-count-limit",
    category: "Limits",
    question: "Why can I only ask for 20 clips?",
    summary: "Twenty is the ceiling per job. A second job can produce twenty more.",
    body: [
      "A job returns between 1 and 20 clips, with 5 as the default. If a recording needs more than twenty, run a second job with a different prompt or length range.",
      "The number you choose is a maximum. A recording with fewer usable moments returns fewer clips; Zybble does not pad a set to reach the number.",
    ],
  },
  {
    id: "clip-length-limits",
    category: "Limits",
    question: "Why is the longest clip 90 seconds?",
    summary: "Every short-form platform accepts a clip under three minutes, and a 90-second cap keeps the cut tight.",
    body: [
      "The shortest clip can be set from 10 to 85 seconds (20 by default). The longest can be set from 15 to 90 seconds (60 by default), and must be at least five seconds longer than the shortest.",
      "A cap of 90 seconds keeps every clip inside the three-minute limit for Shorts, Reels and TikTok with room to spare.",
    ],
    links: [{ label: "Clip duration calculator", href: "/tools/clip-duration-calculator" }],
  },
  {
    id: "languages",
    category: "Limits",
    question: "Which languages are supported?",
    summary: "Nine languages plus automatic detection. Captions are in the language that is spoken; Zybble does not translate.",
    body: [
      "You can choose English, Spanish, French, German, Portuguese, Italian, Dutch, Hindi or Japanese, or let Zybble detect the language.",
      "Captions are produced in the language that is spoken. Zybble does not translate captions into another language.",
    ],
  },
  {
    id: "no-timeline",
    category: "Limits",
    question: "Can I trim or reorder a clip?",
    summary: "No. Zybble is not a timeline editor. Change the settings and run the job again.",
    body: [
      "There is no multi-track timeline, no keyframes and no colour grading. You can preview and download clips.",
      "If a clip needs a different start, a different length or a different frame, run the job again with different settings. Each run is a new job and is charged as one.",
    ],
  },
];
