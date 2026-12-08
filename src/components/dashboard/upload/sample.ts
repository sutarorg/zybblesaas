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
 * The file is exactly 16:9, so the 16:9 option cuts nothing at all and the
 * picture's own shape is the shape of the widest clip on offer. A picture
 * that is only close to 16:9 would make that option show a crop it does not
 * have.
 *
 * The file lives at a fixed public path so the page, the four aspect-ratio
 * tiles and the eight caption tiles all reference the identical bytes.
 */
export const SAMPLE_FRAME = {
  src: "/images/sample-clip.jpg",
  alt: "A sample frame from a two-person podcast recording",
  /** The picture's own size in pixels, which every crop is cut from. */
  width: 1600,
  height: 900,
} as const;

/**
 * Where the two speakers' faces are in that picture, as fractions of its
 * width and height.
 *
 * Measured on the file, not guessed: a crop placed by eye drifts off the
 * face as soon as the aspect ratio changes the width of the crop.
 * `tests/sample-frame.test.ts` reads the file's own dimensions and checks
 * that they are the ones above; the faces are checked by eye, on a grid.
 */
export const SAMPLE_SPEAKERS = [
  { x: 0.18, y: 0.34 },
  { x: 0.82, y: 0.33 },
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

/** A rectangle of the picture, as fractions of its width and height. */
export type CropWindow = {
  left: number;
  top: number;
  width: number;
  height: number;
};

/**
 * The part of the picture a frame of `aspect` keeps when it is cut around
 * `point`.
 *
 * The frame shows all of the picture along the axis where it is the looser
 * one, and a slice of it along the other. The slice is centred on the point
 * and stops at the picture's edge, so a speaker near an edge is kept in the
 * frame even when the frame is too wide to centre on them.
 *
 * `cropPosition` answers the same question for `object-fit: cover` — where
 * to put the overflow — and this answers it as a rectangle, which is what
 * the aspect-ratio tiles draw: the whole picture, with the part that
 * survives the cut outlined on it.
 */
export function cropWindow(
  aspect: string,
  point: { x: number; y: number },
): CropWindow {
  const source = SAMPLE_FRAME.width / SAMPLE_FRAME.height;
  const target = aspectRatio(aspect);
  const width = Math.min(1, target / source);
  const height = Math.min(1, source / target);
  const offset = (at: number, size: number) =>
    Math.min(1 - size, Math.max(0, at - size / 2));

  return {
    left: offset(point.x, width),
    top: offset(point.y, height),
    width,
    height,
  };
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
  const crop = cropWindow(aspect, point);
  // A slice that is the whole axis has no overflow to place, and the middle
  // is the only answer that means anything.
  const travel = (offset: number, size: number) =>
    size >= 0.999 ? 50 : (offset / (1 - size)) * 100;
  return `${travel(crop.left, crop.width).toFixed(2)}% ${travel(crop.top, crop.height).toFixed(2)}%`;
}

/**
 * How large a frame of `aspect` is drawn inside a square viewport, as
 * percentages of the square's side.
 *
 * The "Sample clip" viewport is square whatever the ratio chosen, so the
 * panel keeps one height while the ratio changes; the frame is fitted inside
 * it at the largest size that keeps its shape — a 9:16 clip is the full
 * height and 56.25% of the width, a 16:9 clip the full width and 56.25% of
 * the height.
 */
export function squareFit(aspect: string): { width: number; height: number } {
  const ratio = aspectRatio(aspect);
  // Four decimals is far finer than a pixel: 56.25% of a 1,000px stage is
  // 562.5px, and the rounding keeps `56.25%` from being written as
  // `56.25000000000001%`.
  const round = (value: number) => Math.round(value * 10_000) / 10_000;
  return ratio >= 1
    ? { width: 100, height: round(100 / ratio) }
    : { width: round(ratio * 100), height: 100 };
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
