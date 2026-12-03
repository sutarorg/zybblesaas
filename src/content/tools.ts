export type ToolMeta = {
  slug: string;
  name: string;
  title: string;
  description: string;
  summary: string;
  /** What the tool actually computes, stated plainly. */
  does: string[];
  /** What it deliberately does not do. */
  doesNot: string[];
};

export const TOOLS: ToolMeta[] = [
  {
    slug: "video-aspect-ratio-calculator",
    name: "Aspect ratio calculator",
    title: "Video aspect ratio calculator",
    description:
      "Convert video dimensions between 9:16, 1:1, 4:5 and 16:9. See the simplified ratio, the cropped region and how much of the frame you lose.",
    summary:
      "Enter a width and height. Get the simplified ratio, the equivalent dimensions in any supported ratio, and how much of the frame a crop discards.",
    does: [
      "Simplifies any width and height to its lowest-terms ratio",
      "Calculates the cropped region when converting to another ratio",
      "Calculates the canvas needed when fitting with bars instead",
      "Reports the percentage of frame area kept or padded",
      "Shows the standard export size for each target ratio",
    ],
    doesNot: [
      "Resize or process an actual video file",
      "Decide which part of the frame to keep — that is a reframing decision",
    ],
  },
  {
    slug: "clip-duration-calculator",
    name: "Clip duration calculator",
    title: "Clip duration calculator",
    description:
      "Convert a clip duration between seconds, clock time, frames and ISO 8601, and check it against published YouTube Shorts, Reels and TikTok limits.",
    summary:
      "Type a duration as seconds or as m:ss. Get every conversion you need, plus a pass or fail against each platform's published length limit.",
    does: [
      "Parses seconds, m:ss and h:mm:ss input",
      "Converts to clock time, seconds, minutes and frames at your frame rate",
      "Produces the ISO 8601 duration used by VideoObject structured data",
      "Checks the duration against published platform ceilings",
      "Estimates spoken word count from a speaking rate you set",
    ],
    doesNot: [
      "Read the duration from a video file",
      "Present the word estimate as anything other than an estimate",
    ],
  },
  {
    slug: "video-repurposing-calculator",
    name: "Repurposing calculator",
    title: "Video repurposing calculator",
    description:
      "Project clip volume and manual editing hours from your own publishing numbers. Estimates based on your inputs, not a forecast of any tool's output.",
    summary:
      "Four inputs about how you publish. Out comes clip volume per month and year, and how long cutting those by hand would take.",
    does: [
      "Projects clips per month, per week and per year from your inputs",
      "Totals the source video hours you would be processing",
      "Converts manual editing time into hours and working days",
    ],
    doesNot: [
      "Predict how many usable clips Zybble will produce from a recording",
      "Estimate credit cost — that is calculated per job and shown in the app before processing",
    ],
  },
];

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}
