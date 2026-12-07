import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CAPTION_TIMING,
  captionTimeline,
  WORDS,
} from "@/components/dashboard/upload/preview";

/**
 * The caption preview's motion.
 *
 * The renderer (`preview.tsx`) owns the timing in seconds; the keyframes
 * live in `app/globals.css`, where keyframe selectors must be literal
 * percentages. Nothing but this test keeps the two in step, so a change to
 * either one alone fails here rather than producing a preview whose pages
 * overlap, or whose last word is still on screen when the first returns.
 */

const css = readFileSync(
  path.resolve(__dirname, "../src/app/globals.css"),
  "utf8",
);

/** The keyframe selectors of one `@keyframes` block, in source order. */
function selectors(name: string): number[] {
  const block = new RegExp(`@keyframes ${name}\\s*\\{([\\s\\S]*?)\\n\\}`).exec(css);
  if (!block) throw new Error(`No @keyframes ${name} in globals.css`);
  return [...block[1].matchAll(/^\s*([\d.]+)%/gm)].map((match) =>
    Number(match[1]),
  );
}

/** The body of the last `@media` block with `query` that precedes `selector`. */
function mediaBlock(query: string, selector: string): string {
  const rule = css.indexOf(selector);
  if (rule === -1) throw new Error(`No ${selector} in globals.css`);
  const at = css.lastIndexOf(`@media (${query})`, rule);
  if (at === -1) throw new Error(`No @media (${query}) around ${selector}`);
  const open = css.indexOf("{", at);
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    else if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  throw new Error("Unbalanced @media block");
}

/** One decimal place, the precision the stylesheet is written at. */
function percent(seconds: number): number {
  return Math.round((seconds / CAPTION_TIMING.cycle) * 1000) / 10;
}

describe("caption preview timing", () => {
  const t = CAPTION_TIMING;

  it("the sentence has seven words", () => {
    expect(WORDS.length).toBe(7);
  });

  it("the reveal and exit keyframes match the constants", () => {
    expect(selectors("zy-cap-in")).toEqual([0, percent(t.enter), 100]);
    expect(selectors("zy-cap-out")).toEqual([0, percent(t.exit), 100]);
    expect(selectors("zy-cap-flicker")).toEqual([
      0,
      percent(t.flickerOn),
      percent(t.flickerDip),
      percent(t.enter),
      100,
    ]);
    // The dip is a blink, not a second fade: it sits inside the fade-in.
    expect(t.flickerOn).toBeLessThan(t.flickerDip);
    expect(t.flickerDip).toBeLessThan(t.enter);
  });

  it("the word being spoken is highlighted for one step", () => {
    expect(selectors("zy-cap-active")).toEqual([
      0,
      percent(t.step),
      percent(t.step + t.settle),
      100,
    ]);
    expect(selectors("zy-cap-active-box")).toEqual(
      selectors("zy-cap-active"),
    );
  });

  it("on a page of one word, the word stays highlighted until it leaves", () => {
    const page = captionTimeline(WORDS, 1)[0];
    expect(selectors("zy-cap-active-one")).toEqual([
      0,
      percent(page.out),
      percent(page.out + t.settle),
      100,
    ]);
    expect(selectors("zy-cap-active-box-one")).toEqual(
      selectors("zy-cap-active-one"),
    );
  });

  it("every page is readable, and no two pages are on screen together", () => {
    for (let maxWords = 1; maxWords <= 8; maxWords += 1) {
      const pages = captionTimeline(WORDS, maxWords);
      expect(pages.length).toBe(Math.ceil(WORDS.length / maxWords));
      expect(pages.map((page) => page.words.map((word) => word.text))).toEqual(
        // The same words, in the same order, just paged.
        Array.from({ length: pages.length }, (_, page) =>
          WORDS.slice(page * maxWords, (page + 1) * maxWords),
        ),
      );

      pages.forEach((page, index) => {
        // Every word is fully in before the page starts to leave, and stays
        // readable for a while after.
        for (const word of page.words) {
          expect(word.at).toBeGreaterThanOrEqual(page.start);
          expect(word.at + t.enter).toBeLessThanOrEqual(page.out - 0.5);
        }
        // The page is gone before the next one starts — and the last one
        // before the loop begins again.
        const gone = page.out + t.exit + t.gap;
        expect(gone).toBeLessThanOrEqual(
          index + 1 < pages.length ? pages[index + 1].start : t.cycle,
        );
        // Words keep their place in the sentence, which is what the
        // per-word schedule is derived from.
        expect(page.words.map((word) => word.index)).toEqual(
          page.words.map((_, position) => index * maxWords + position),
        );
      });
    }
  });

  it("a sentence of one word is one page that never leaves", () => {
    const [page] = captionTimeline(["Hello"], 3);
    expect(page.words).toHaveLength(1);
    expect(page.out + t.exit + t.gap).toBeLessThanOrEqual(t.cycle);
  });

  it("refuses a nonsensical word count rather than looping forever", () => {
    for (const maxWords of [0, -3, 2.7, Number.NaN, 99]) {
      const pages = captionTimeline(WORDS, maxWords);
      expect(pages.length).toBeGreaterThanOrEqual(1);
      expect(pages.flatMap((page) => page.words)).toHaveLength(WORDS.length);
    }
  });

  it("animates only when motion is allowed", () => {
    const motion = mediaBlock(
      "prefers-reduced-motion: no-preference",
      ".zy-cap-word {",
    );
    expect(motion).toMatch(/\.zy-cap-word\s*\{[^}]*animation-name:/);
    expect(motion).toMatch(/\.zy-cap-page\s*\{[^}]*grid-area:\s*1\s*\/\s*1/);
    // Outside that block there is no caption animation at all: without
    // motion the caption is the whole sentence, a page per line.
    const outside = css.replace(motion, "");
    expect(outside).not.toMatch(/\.zy-cap[^{]*\{[^}]*animation/);
  });
});
