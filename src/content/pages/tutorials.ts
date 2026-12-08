/**
 * Tutorials: procedures, not concepts.
 *
 * Each one is a sequence of steps someone can follow with a recording open in
 * another tab. They describe what the product does today; nothing here is a
 * promise about a future feature.
 */

export type TutorialStep = {
  title: string;
  body: string;
  /** A detail that saves a mistake. */
  note?: string;
};

export type Tutorial = {
  id: string;
  title: string;
  summary: string;
  outcome: string;
  steps: TutorialStep[];
};

export const TUTORIALS: Tutorial[] = [
  {
    id: "first-job",
    title: "Run your first job",
    summary: "From a recording on your drive to downloaded clips, using the default settings.",
    outcome: "A folder of MP4 files, and a sense of what the tool does well.",
    steps: [
      {
        title: "Pick a recording you know well",
        body: "Choose something 20 to 60 minutes long with clear speech — an interview, a podcast episode, a webinar. Knowing the content is what lets you judge the clips.",
        note: "Avoid a recording longer than three hours: only the first three hours are processed.",
      },
      {
        title: "Upload the file",
        body: "Drop the video into the upload area, or paste a link to a video you own. The source length appears as soon as the file is read.",
      },
      {
        title: "Leave the settings alone for the first run",
        body: "The defaults are five clips, 20 to 60 seconds, 9:16, auto reframing, bold captions. The point of the first run is to see the baseline.",
      },
      {
        title: "Read the cost, then confirm",
        body: "The estimate is one credit for each started minute of the source, or the total minutes of the clips if they come to more. A 42-minute recording with twenty clips of up to 90 seconds estimates at 42 credits.",
        note: "A buffer of up to five credits is held while the job runs and released when it settles.",
      },
      {
        title: "Watch every clip and keep the ones that stand alone",
        body: "Apply one test: would this make sense to someone who was not in the room? Keep the clips that pass. Expect half of them not to.",
      },
      {
        title: "Download the keepers",
        body: "Each clip downloads as an MP4 with a poster image and SRT and VTT caption files. Save them somewhere you will find them; download links are short-lived.",
      },
    ],
  },
  {
    id: "second-pass",
    title: "Run a second pass with a prompt",
    summary: "How to change the result when the first set missed what you wanted.",
    outcome: "A second set of clips aimed at the moments you care about.",
    steps: [
      {
        title: "Name what was missing",
        body: "Look at the first set and write down what you wished it had found: stories, numbers, disagreements, practical steps. One line is enough.",
      },
      {
        title: "Write the prompt in plain language",
        body: "“Find stories with a clear ending and moments where someone gives a specific number. Skip introductions and sponsor reads.” Keep it under 500 characters.",
        note: "The prompt steers selection. It is not a command to edit, rewrite or add anything.",
      },
      {
        title: "Ask for more clips than the first time",
        body: "For a standard source the cost is the same unless the clips add up to more than the source, so ask for ten or fifteen and choose from a wider set.",
      },
      {
        title: "Widen the length range if clips ended early",
        body: "Raise the longest clip to 90 seconds so a complete thought has room to finish.",
      },
      {
        title: "Run it and compare the two sets",
        body: "The second pass is a new job and is charged as one. Keep the best clips from both — they are different passes over the same recording, not a retry.",
      },
    ],
  },
  {
    id: "fix-early-ends",
    title: "Fix clips that end mid-sentence",
    summary: "The three settings that decide where a clip stops.",
    outcome: "Clips that end on a finished thought.",
    steps: [
      {
        title: "Raise the longest length",
        body: "The longest setting caps every clip. At 30 seconds, a 45-second story will be cut off. Set it to 60 or 90.",
      },
      {
        title: "Keep the shortest length low",
        body: "A wide range — 15 to 90 seconds — lets short claims stay short and long stories finish. A narrow range forces everything to the same length.",
        note: "The longest must be at least five seconds more than the shortest.",
      },
      {
        title: "Ask for passages that can end cleanly",
        body: "A prompt such as “complete answers that restate the question” favours passages with a natural end.",
      },
      {
        title: "Request more clips and discard the truncated ones",
        body: "A clip that stops on a comma is not a clip. With a wider set, a truncated one costs you nothing but a few seconds of watching.",
      },
    ],
  },
  {
    id: "two-ratios",
    title: "Get the same moment in two aspect ratios",
    summary: "When you need 9:16 for short-form and 4:5 or 16:9 for a feed or an embed.",
    outcome: "Two exports of the same moment, each framed for its destination.",
    steps: [
      {
        title: "Run the job once at 9:16",
        body: "Use auto reframing so the crop follows the speaker. Download the clips you want to keep.",
      },
      {
        title: "Decide what the second frame is for",
        body: "4:5 for a taller feed post, 1:1 for a square, 16:9 to keep the original frame. The choice changes the reframing setting: auto for a single speaker, none for a slide or a wide shot.",
      },
      {
        title: "Run the job again with the second ratio",
        body: "This is a second full pass over the recording and is charged as one. The selection may differ slightly, because it is a new judgement on the same content.",
      },
      {
        title: "Match clips by content, not by filename",
        body: "Open both sets side by side and pair the clips that cover the same moment. File names are not guaranteed to line up between runs.",
      },
    ],
  },
  {
    id: "webinar-week",
    title: "Turn one webinar into a week of clips",
    summary: "A repeatable plan for a 60-minute webinar recording.",
    outcome: "Four to six clips, each with a job to do.",
    steps: [
      {
        title: "Look at the layout before anything else",
        body: "Is the speaker full-frame, or a small tile beside slides? A full-frame speaker reframes to 9:16; a slide deck with a small tile is better at 16:9 with reframing off.",
      },
      {
        title: "Write a prompt aimed at explanations and Q&A",
        body: "“Plain-language explanations and answers to audience questions. Skip slide reading, housekeeping and the agenda.”",
      },
      {
        title: "Ask for ten clips, 20 to 60 seconds",
        body: "A 60-minute standard webinar costs 60 credits whatever the number, as long as the clips add up to no more than an hour. The Q&A and the recap usually supply the keepers.",
      },
      {
        title: "Sort the results into three piles",
        body: "Short-form candidates (the framing talk, the Q&A answers), embed candidates (the demo, at 16:9), and rejects. Do not force a demo into a vertical frame.",
      },
      {
        title: "Schedule the short-form pile across the week",
        body: "One clip a day is plenty. Write one sentence of post text for each — Zybble does not write it, and the line that makes someone stop is a human line.",
      },
      {
        title: "Keep the SRT files with the clips",
        body: "The caption files are the transcript. They are useful for the email follow-up, for accessibility, and for finding a quote later.",
      },
    ],
  },
  {
    id: "captions-sidecar",
    title: "Use the caption files",
    summary: "What SRT and VTT are for, when you need them, and when you do not.",
    outcome: "Captions available both burned in and as separate files.",
    steps: [
      {
        title: "Understand the two forms",
        body: "Burned-in captions are part of the picture: they show on every platform, with no setting to turn on. Sidecar files (SRT, VTT) are separate text files with timings, which some platforms and players can load alongside the video.",
      },
      {
        title: "Decide whether you need the sidecar",
        body: "For Shorts, Reels and TikTok, burned-in captions are usually enough. For an embedded video on your own site, a player that supports WebVTT can show the VTT as a toggle.",
      },
      {
        title: "Check the text before you use it",
        body: "Read the SRT. Names, numbers and technical terms are where transcription errors show up. A sidecar can be corrected in a text editor; the burned-in version cannot.",
      },
      {
        title: "Keep the file next to the clip",
        body: "Name them the same: clip-03.mp4 and clip-03.srt. Six months later, that pairing is the difference between finding the transcript and not.",
      },
    ],
  },
  {
    id: "pre-post-check",
    title: "Check a clip before you post it",
    summary: "A one-minute review that catches the mistakes that cost trust.",
    outcome: "A clip you are willing to put your name to.",
    steps: [
      {
        title: "Watch the first second",
        body: "Does it give a reason to stay? If it opens on a greeting, a cough or “so, yeah”, it is the wrong cut.",
      },
      {
        title: "Read the captions",
        body: "Every word, especially names and numbers. Burned-in text cannot be corrected after the fact.",
      },
      {
        title: "Look at the frame",
        body: "Is the speaker in shot the whole way through? Is anything private visible — a screen share, a phone number, a client's name?",
      },
      {
        title: "Listen to the last line",
        body: "Does the thought finish? A clip that stops early reads as a teaser, and teasers are why people unfollow.",
      },
      {
        title: "Ask the stranger test",
        body: "Would someone who has never heard of you understand this? If not, the clip needs the rest of the recording, which means it is not a clip.",
      },
    ],
  },
];
