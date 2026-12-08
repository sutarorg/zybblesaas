import { describe, expect, it } from "vitest";
import {
  cropPosition,
  FRAMING_NOTE,
  SAMPLE_FRAME,
  SAMPLE_SPEAKERS,
} from "@/components/dashboard/upload/sample";

/**
 * Where the sample picture is cut for each framing.
 *
 * The preview is drawn with `object-fit: cover` and an `object-position`,
 * so the only thing the arithmetic has to get right is which end of the
 * picture's overflow a speaker is centred on — and that it never asks for a
 * crop the picture does not have.
 */

const ASPECTS = ["9:16", "4:5", "1:1", "16:9"];

function position(aspect: string, point: { x: number; y: number }) {
  return cropPosition(aspect, point)
    .split(" ")
    .map((value) => Number(value.replace("%", "")));
}

describe("sample frame crops", () => {
  it("is a picture wide enough to crop", () => {
    expect(SAMPLE_FRAME.width / SAMPLE_FRAME.height).toBeCloseTo(16 / 9, 2);
    expect(SAMPLE_SPEAKERS).toHaveLength(2);
    for (const speaker of SAMPLE_SPEAKERS) {
      expect(speaker.x).toBeGreaterThan(0);
      expect(speaker.x).toBeLessThan(1);
    }
  });

  it("keeps the middle of the picture in the middle of every crop", () => {
    for (const aspect of ASPECTS) {
      expect(position(aspect, { x: 0.5, y: 0.5 })).toEqual([50, 50]);
    }
  });

  it("crops nothing at the picture's own shape", () => {
    for (const speaker of SAMPLE_SPEAKERS) {
      expect(position("16:9", speaker)).toEqual([50, 50]);
    }
  });

  it("puts each speaker in the middle of a tall crop", () => {
    // A 9:16 crop shows under a third of the width, so a speaker on the
    // left sits near one end of the travel and one on the right near the
    // other — and the two framings that differ must actually differ.
    const [left] = position("9:16", SAMPLE_SPEAKERS[0]);
    const [right] = position("9:16", SAMPLE_SPEAKERS[1]);
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThan(50);
    expect(right).toBeGreaterThan(50);
    expect(right).toBeLessThan(100);
    // Centred on the speaker: the crop's own middle is the speaker.
    const shown = 9 / 16 / (SAMPLE_FRAME.width / SAMPLE_FRAME.height);
    for (const speaker of SAMPLE_SPEAKERS) {
      const [at] = position("9:16", speaker);
      const cropMiddle = (at / 100) * (1 - shown) + shown / 2;
      expect(cropMiddle).toBeCloseTo(speaker.x, 3);
    }
  });

  it("never asks for a crop outside the picture", () => {
    for (const aspect of ASPECTS) {
      for (const x of [0, 0.02, 0.25, 0.5, 0.75, 0.98, 1]) {
        const [across, down] = position(aspect, { x, y: 0.3 });
        expect(across).toBeGreaterThanOrEqual(0);
        expect(across).toBeLessThanOrEqual(100);
        expect(down).toBeGreaterThanOrEqual(0);
        expect(down).toBeLessThanOrEqual(100);
      }
    }
  });

  it("says what each framing does", () => {
    expect(Object.keys(FRAMING_NOTE).sort()).toEqual(["auto", "center", "none"]);
    for (const note of Object.values(FRAMING_NOTE)) {
      expect(note.length).toBeGreaterThan(20);
    }
  });
});
