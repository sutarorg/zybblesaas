import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  cropPosition,
  cropWindow,
  FRAMING_NOTE,
  SAMPLE_FRAME,
  SAMPLE_SPEAKERS,
  squareFit,
} from "@/components/dashboard/upload/sample";

/**
 * Where the sample picture is cut for each framing, and how the cut is drawn.
 *
 * The preview is drawn with `object-fit: cover` and an `object-position`,
 * so the only thing the arithmetic has to get right is which end of the
 * picture's overflow a speaker is centred on — and that it never asks for a
 * crop the picture does not have. The aspect-ratio tiles draw the same cut
 * as a rectangle on the whole picture, so the two must agree, and the
 * "Sample clip" stage fits the chosen ratio inside a square.
 */

const ASPECTS = ["9:16", "4:5", "1:1", "16:9"];

const RATIO: Record<string, number> = {
  "9:16": 9 / 16,
  "4:5": 4 / 5,
  "1:1": 1,
  "16:9": 16 / 9,
};

function position(aspect: string, point: { x: number; y: number }) {
  return cropPosition(aspect, point)
    .split(" ")
    .map((value) => Number(value.replace("%", "")));
}

/**
 * The width and height a JPEG file declares in its frame header.
 *
 * Read from the bytes rather than trusted from the constant beside them: the
 * crops are cut from these numbers, and a picture swapped for one of another
 * size would put every speaker off-centre with nothing to say so.
 */
function jpegSize(file: Buffer): { width: number; height: number } {
  let at = 2; // past the start-of-image marker
  while (at + 9 < file.length) {
    if (file[at] !== 0xff) throw new Error(`Not a JPEG segment at ${at}`);
    const marker = file[at + 1];
    const length = file.readUInt16BE(at + 2);
    // SOF0–SOF15 carry the size; DHT, JPG and DAC share the range and do not.
    const isFrame =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;
    if (isFrame) {
      return {
        height: file.readUInt16BE(at + 5),
        width: file.readUInt16BE(at + 7),
      };
    }
    at += 2 + length;
  }
  throw new Error("No frame header in the JPEG");
}

describe("sample frame crops", () => {
  it("is the picture the crops are cut from", () => {
    const file = readFileSync(
      path.join(__dirname, "../public", SAMPLE_FRAME.src),
    );
    expect(jpegSize(file)).toEqual({
      width: SAMPLE_FRAME.width,
      height: SAMPLE_FRAME.height,
    });
  });

  it("is a picture wide enough to crop", () => {
    // Exactly 16:9: the widest clip on offer cuts nothing at all, and a
    // picture that is only close would make that option show a crop it does
    // not have.
    expect(SAMPLE_FRAME.width / SAMPLE_FRAME.height).toBe(16 / 9);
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

describe("the cut each ratio makes", () => {
  const source = SAMPLE_FRAME.width / SAMPLE_FRAME.height;

  it("keeps the whole picture at 16:9", () => {
    for (const speaker of SAMPLE_SPEAKERS) {
      expect(cropWindow("16:9", speaker)).toEqual({
        left: 0,
        top: 0,
        width: 1,
        height: 1,
      });
    }
  });

  it("keeps the full height and the share of the width the ratio asks for", () => {
    for (const aspect of ["9:16", "4:5", "1:1"]) {
      const crop = cropWindow(aspect, SAMPLE_SPEAKERS[0]);
      expect(crop.top).toBe(0);
      expect(crop.height).toBe(1);
      expect(crop.width).toBeCloseTo(RATIO[aspect] / source, 9);
      // In pixels, the cut is the shape the ratio names.
      expect(
        (crop.width * SAMPLE_FRAME.width) / (crop.height * SAMPLE_FRAME.height),
      ).toBeCloseTo(RATIO[aspect], 9);
    }
  });

  it("centres the cut on the speaker, or stops at the edge nearest to them", () => {
    for (const aspect of ASPECTS) {
      for (const speaker of SAMPLE_SPEAKERS) {
        const crop = cropWindow(aspect, speaker);
        // The speaker is inside the cut…
        expect(crop.left).toBeLessThanOrEqual(speaker.x);
        expect(crop.left + crop.width).toBeGreaterThanOrEqual(speaker.x);
        // …at its middle, unless the cut is too wide to get there.
        const againstLeft = crop.left === 0;
        const againstRight = crop.left + crop.width === 1;
        if (!againstLeft && !againstRight) {
          expect(crop.left + crop.width / 2).toBeCloseTo(speaker.x, 9);
        }
        // And the cut is inside the picture, whichever way it was pushed.
        expect(crop.left).toBeGreaterThanOrEqual(0);
        expect(crop.left + crop.width).toBeLessThanOrEqual(1);
        expect(crop.top).toBeGreaterThanOrEqual(0);
        expect(crop.top + crop.height).toBeLessThanOrEqual(1);
      }
    }
  });

  it("is the same cut the sample clip is drawn with", () => {
    // `object-position` places the overflow; the rectangle is that overflow
    // placed. One is derived from the other, and this is the relation.
    for (const aspect of ASPECTS) {
      for (const speaker of SAMPLE_SPEAKERS) {
        const crop = cropWindow(aspect, speaker);
        const [across, down] = position(aspect, speaker);
        const travel = (offset: number, size: number) =>
          size >= 0.999 ? 50 : (offset / (1 - size)) * 100;
        expect(across).toBeCloseTo(travel(crop.left, crop.width), 2);
        expect(down).toBeCloseTo(travel(crop.top, crop.height), 2);
      }
    }
  });

  it("tells the two speakers apart", () => {
    // A cut that follows one speaker must not reach the other, or "Follow
    // the speaker" and "Center crop" would be the same picture.
    for (const aspect of ["9:16", "4:5", "1:1"]) {
      const left = cropWindow(aspect, SAMPLE_SPEAKERS[0]);
      const right = cropWindow(aspect, SAMPLE_SPEAKERS[1]);
      expect(left.left + left.width).toBeLessThan(SAMPLE_SPEAKERS[1].x);
      expect(right.left).toBeGreaterThan(SAMPLE_SPEAKERS[0].x);
    }
    // And a centre crop falls in the gap between them.
    const centre = cropWindow("9:16", { x: 0.5, y: 0.5 });
    expect(centre.left).toBeGreaterThan(SAMPLE_SPEAKERS[0].x);
    expect(centre.left + centre.width).toBeLessThan(SAMPLE_SPEAKERS[1].x);
  });
});

describe("the square stage", () => {
  it("fits every ratio inside a square at its own shape", () => {
    expect(squareFit("9:16")).toEqual({ width: 56.25, height: 100 });
    expect(squareFit("4:5")).toEqual({ width: 80, height: 100 });
    expect(squareFit("1:1")).toEqual({ width: 100, height: 100 });
    expect(squareFit("16:9")).toEqual({ width: 100, height: 56.25 });
  });

  it("fills the square along one side, and only one", () => {
    for (const aspect of ASPECTS) {
      const fit = squareFit(aspect);
      expect(Math.max(fit.width, fit.height)).toBe(100);
      expect(fit.width / fit.height).toBeCloseTo(RATIO[aspect], 9);
    }
  });

  it("falls back to the default ratio for anything it does not know", () => {
    expect(squareFit("3:2")).toEqual(squareFit("9:16"));
  });
});
