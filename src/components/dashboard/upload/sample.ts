import type { ReframeValue } from "@/lib/dashboard/clipsdk";

/**
 * The one picture every preview on the upload screen is drawn on.
 *
 * A generated still of a two-person podcast recording: it belongs to nobody,
 * it is not a customer's footage and it is not a clip the service produced,
 * which is why the "Sample clip" panel says so. It is bright on purpose —
 * white captions have to stay legible on it.
 *
 * There are two speakers and an empty middle on purpose. That is what makes
 * the three framings tell apart on a still: a crop that follows the speaker
 * lands on one of them, a centre crop lands on the gap between them, and the
 * full frame keeps both. One centred speaker would make "Follow the speaker"
 * and "Center crop" the same picture, and the control would look broken.
 *
 * The file lives at a fixed public path so the page, the four aspect-ratio
 * tiles and the eight caption tiles all reference the identical bytes.
 */
export const SAMPLE_FRAME = {
  src: "/images/sample-clip.jpg",
  alt: "A sample frame from a two-person podcast recording",
  /** The picture's own size in pixels, which every crop is cut from. */
  width: 1672,
  height: 941,
} as const;

/**
 * Where the two speakers' faces are in that picture, as fractions of its
 * width and height.
 *
 * Measured on the file, not guessed: a crop placed by eye drifts off the
 * face as soon as the aspect ratio changes the width of the crop.
 */
export const SAMPLE_SPEAKERS = [
  { x: 0.185, y: 0.31 },
  { x: 0.795, y: 0.29 },
] as const;

/** The CSS `aspect-ratio` for an aspect value the provider accepts. */
export function aspectRatioCss(aspect: string): string {
  switch (aspect) {
    case "16:9":
      return "16 / 9";
    case "1:1":
      return "1 / 1";
    case "4:5":
      return "4 / 5";
    default:
      return "9 / 16";
  }
}

function aspectRatio(aspect: string): number {
  const [width, height] = aspectRatioCss(aspect).split("/").map(Number);
  return width / height;
}

/**
 * The `object-position` that puts a point of the picture in the middle of a
 * crop of `aspect`.
 *
 * `object-fit: cover` scales the picture until it fills the frame and
 * leaves the overflow to `object-position`, where a percentage `p` aligns
 * the point at `p` of the picture with the point at `p` of the frame — so
 * the crop can travel from `0%` to `100%` and nowhere else. This works out
 * which end of that travel puts the speaker in the middle, and clamps to
 * it when the crop is too wide to centre on them.
 */
export function cropPosition(
  aspect: string,
  point: { x: number; y: number },
): string {
  const source = SAMPLE_FRAME.width / SAMPLE_FRAME.height;
  const target = aspectRatio(aspect);
  // How much of the picture the crop shows along each axis: all of it on
  // the axis where the crop is the looser one. The picture is 1672 × 941,
  // which is a hair under 16:9, so a 16:9 frame clips half a pixel off the
  // top and bottom — close enough to count as no crop at all.
  const shownX = Math.min(1, target / source);
  const shownY = Math.min(1, source / target);
  const travel = (shown: number, at: number) =>
    shown >= 0.999
      ? 50
      : Math.min(100, Math.max(0, ((at - shown / 2) / (1 - shown)) * 100));
  return `${travel(shownX, point.x).toFixed(2)}% ${travel(shownY, point.y).toFixed(2)}%`;
}

/**
 * What each framing does to the picture, in one line, for the sample clip.
 *
 * The preview draws the choice on a still; the provider does it on moving
 * footage. The sentence says which is which, so a centre crop that shows an
 * empty wall reads as the choice and not as a broken image.
 */
export const FRAMING_NOTE: Record<ReframeValue, string> = {
  auto: "Follow the speaker: the crop moves to whoever is talking.",
  center:
    "Center crop: the crop stays on the middle of the frame, between the two speakers here.",
  none: "Full frame: the whole picture is kept and nothing is cropped.",
};
