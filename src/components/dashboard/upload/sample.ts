/**
 * The one picture every preview on the upload screen is drawn on.
 *
 * A generated still of a podcast recording: it belongs to nobody, it is not
 * a customer's footage and it is not a clip the service produced, which is
 * why the "Sample clip" panel says so. It is bright on purpose — white
 * captions have to stay legible on it — and the speaker is centred, so the
 * same picture crops to every aspect ratio the form offers.
 *
 * The file lives at a fixed public path so the page, the four aspect-ratio
 * tiles and the eight caption tiles all reference the identical bytes.
 */
export const SAMPLE_FRAME = {
  src: "/images/sample-clip.jpg",
  alt: "A sample frame from a podcast recording",
} as const;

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
