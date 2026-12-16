/**
 * The five stages of a job, as data.
 *
 * Kept out of the client component so a server component can read it too: a
 * "use client" module's exports are references, not values.
 */

export type Stage = {
  id: "upload" | "settings" | "cost" | "processing" | "download";
  label: string;
  who: "you" | "auto";
  title: string;
  body: string;
  detail: string;
};

export const STAGES: Stage[] = [
  {
    id: "upload",
    label: "Upload",
    who: "you",
    title: "Bring in one long recording",
    body: "Drop a video file, or paste a link to a video you own or a direct link to a video file. Zybble reads the length of the source and nothing else at this point — no credits are held until you confirm the job.",
    detail: "Up to 5 GB and 48 hours. Only the first 3 hours are processed.",
  },
  {
    id: "settings",
    label: "Settings",
    who: "you",
    title: "Choose how the clips should look",
    body: "Pick the number of clips, the shortest and longest length, the aspect ratio, how the frame should follow the speaker, and the caption style. Add a short prompt if there is something specific you are looking for.",
    detail: "Every control has a default. You can start a job without touching any of them.",
  },
  {
    id: "cost",
    label: "Cost",
    who: "you",
    title: "Read the estimate, then confirm",
    body: "The estimate is one credit for each started minute of the source, or the total minutes of the clips if they could come to more. A 42-minute recording estimates at 42 credits whether you ask for three clips or twenty. The figure is shown before you confirm, and nothing can be charged above the credits held for the job.",
    detail: "A small buffer is held while the job runs and released when it finishes.",
  },
  {
    id: "processing",
    label: "Processing",
    who: "auto",
    title: "The job runs on its own",
    body: "The recording is transcribed, the transcript is read for moments that stand alone, and each moment is cut, framed, captioned and packaged. You do not have to do anything during this part, and the job is not tied to the tab that started it — close it and come back to the dashboard later.",
    detail: "The six steps inside the job are set out below the walkthrough.",
  },
  {
    id: "download",
    label: "Download",
    who: "you",
    title: "Watch the clips, then take the files",
    body: "Each clip is previewed in the frame you chose. Keep the ones that stand on their own; leave the rest. Every clip downloads as an MP4, with a poster image and SRT and VTT caption files alongside it. Zybble does not post, schedule or connect to your accounts — what happens next is yours to decide.",
    detail: "Captions are burned in, so read them here rather than after posting. Download links are short-lived; save what you want to keep.",
  },
];
