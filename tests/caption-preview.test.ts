import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  CAPTION_BASE_HEIGHT,
  CAPTION_TIMING,
  CaptionStage,
  captionTimeline,
  loopShare,
  TILE_CAPTION_SCALE,
  WORDS,
  type CaptionPage,
  type CaptionWord,
} from "@/components/dashboard/upload/preview";
import {
  CAPTION_PRESET_STYLES,
  CLIPSDK,
  type CaptionPreset,
} from "@/lib/dashboard/clipsdk";

/**
 * The caption preview's motion.
 *
 * The renderer (`preview.tsx`) owns the timing in seconds and hands each
 * page and word its moments as shares of one loop. The stylesheet
 * (`app/globals.css`) runs the clock and works out what is on screen from
 * it. Nothing but this test keeps the two in step, so a change to either one
 * alone fails here rather than producing a preview whose pages overlap, whose
 * words show before they are spoken, or that goes dark after one loop.
 */

const css = readFileSync(
  path.resolve(__dirname, "../src/app/globals.css"),
  "utf8",
);

/** The keyframe selectors of one `@keyframes` block, in source order. */
function selectors(name: string): number[] {
  const at = css.indexOf(`@keyframes ${name}`);
  if (at === -1) throw new Error(`No @keyframes ${name} in globals.css`);
  const open = css.indexOf("{", at);
  let depth = 0;
  let end = css.length;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    else if (css[i] === "}") {
      depth -= 1;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  return [...css.slice(open, end).matchAll(/^\s*([\d.]+)%/gm)].map((match) =>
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

/** The declarations of the `.zy-cap` rule itself. */
function captionRule(): string {
  const block = /\.zy-cap\s*\{([^}]*)\}/.exec(css);
  if (!block) throw new Error("No .zy-cap rule in globals.css");
  return block[1];
}

/** A custom property declared on `.zy-cap`. */
function declared(name: string): string {
  const match = new RegExp(`${name}:\\s*([^;]+);`).exec(captionRule());
  if (!match) throw new Error(`No ${name} on .zy-cap in globals.css`);
  return match[1].trim();
}

/** The declarations of the first rule for `selector` inside `block`. */
function rule(block: string, selector: string, skip = 0): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?<![\\w-])${escaped}\\s*\\{([^}]*)\\}`, "g");
  const matches = [...block.matchAll(pattern)];
  const match = matches[skip];
  if (!match) throw new Error(`No ${selector} rule #${skip + 1}`);
  return match[1];
}

/** The class the renderer puts on a caption whose browser can run the clock. */
const CLOCK = ".zy-cap--clock";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** The stylesheet's timing, read once: the numbers the browser computes with. */
const ENTER = Number(declared("--zy-cap-enter"));
const EXIT = Number(declared("--zy-cap-exit"));

/**
 * What the stylesheet computes, mirrored: the same formulas over the same
 * numbers, so the properties asserted below are the ones the browser draws.
 * `clock` is what `--zy-cap-t` reads at a moment, 0 to 1.
 */
function wordOpacity(clock: number, word: CaptionWord): number {
  return clamp01((clock - Number(loopShare(word.at))) / ENTER);
}

function pageOpacity(clock: number, page: CaptionPage): number {
  const q = clamp01((Number(loopShare(page.out)) - clock) / EXIT);
  const r = clamp01((clock - Number(loopShare(page.start))) * 1000);
  return Math.min(q, r);
}

/** The clock at `seconds`, on whichever loop that is. */
const clockAt = (seconds: number) =>
  (seconds % CAPTION_TIMING.cycle) / CAPTION_TIMING.cycle;

describe("caption preview timing", () => {
  const t = CAPTION_TIMING;

  it("the sentence has seven words", () => {
    expect(WORDS.length).toBe(7);
  });

  it("the stylesheet's constants are these seconds, as shares of the loop", () => {
    expect(declared("--zy-cap-cycle")).toBe(`${t.cycle}s`);
    expect(Number(declared("--zy-cap-enter"))).toBe(Number(loopShare(t.enter)));
    expect(Number(declared("--zy-cap-exit"))).toBe(Number(loopShare(t.exit)));
    expect(Number(declared("--zy-cap-step"))).toBe(Number(loopShare(t.step)));
    expect(Number(declared("--zy-cap-settle"))).toBe(
      Number(loopShare(t.settle)),
    );
    expect(Number(declared("--zy-cap-flicker-on"))).toBe(
      Number(loopShare(t.flickerOn)),
    );
    expect(Number(declared("--zy-cap-flicker-dip"))).toBe(
      Number(loopShare(t.flickerDip)),
    );
    // The dip is a blink, not a second fade: it sits inside the fade-in.
    expect(t.flickerOn).toBeLessThan(t.flickerDip);
    expect(t.flickerDip).toBeLessThan(t.enter);
  });

  it("the loop is one clock, and every page and word reads it", () => {
    // A registered number, so it can be animated; inherited, so that one
    // clock on the caption drives every page and word — including the ones
    // a change of words per line adds halfway through a loop.
    expect(css).toMatch(
      /@property --zy-cap-t\s*\{[^}]*syntax:\s*"<number>"[^}]*inherits:\s*true/,
    );
    expect(selectors("zy-cap-clock")).toEqual([0, 100]);
    // One animation for the whole caption — no per-word or per-page
    // keyframes, which is what used to hide a caption after its first loop.
    expect(
      [...css.matchAll(/@keyframes (zy-cap-[\w-]+)/g)].map((match) => match[1]),
    ).toEqual(["zy-cap-clock"]);

    const motion = mediaBlock(
      "prefers-reduced-motion: no-preference",
      `${CLOCK} .zy-cap-page {`,
    );
    // Only the caption is animated; the pages and words read its clock.
    expect(motion).toMatch(
      /\.zy-cap\.zy-cap--clock\s*\{[^}]*animation:\s*zy-cap-clock var\(--zy-cap-cycle\) linear infinite/,
    );
    expect([...motion.matchAll(/animation:/g)]).toHaveLength(1);
    // A word's opacity is a function of the clock and the word's own moment;
    // a page's is a function of the clock and the page's start and exit.
    const page = rule(motion, `${CLOCK} .zy-cap-page`);
    const word = rule(motion, `${CLOCK} .zy-cap-word`);
    for (const part of [
      "--zy-cap-t",
      "--zy-cap-out",
      "--zy-cap-exit",
      "--zy-cap-start",
    ]) {
      expect(page).toContain(`var(${part})`);
    }
    expect(page).toMatch(/opacity:\s*min\(/);
    for (const part of ["--zy-cap-t", "--zy-cap-in", "--zy-cap-enter"]) {
      expect(word).toContain(`var(${part})`);
    }
    expect(word).toMatch(/opacity:\s*var\(--zy-cap-p\)/);
  });

  it("a word is hidden until it is spoken, on every loop", () => {
    for (let maxWords = 1; maxWords <= 8; maxWords += 1) {
      const pages = captionTimeline(WORDS, maxWords);
      // Two loops, a hundredth of a second at a time.
      for (let step = 0; step <= 1400; step += 1) {
        const seconds = step / 100;
        const clock = clockAt(seconds);
        const onScreen = pages.filter((page) => pageOpacity(clock, page) > 0);

        // Never two pages at once, and never a page in the beat between two.
        expect(onScreen.length).toBeLessThanOrEqual(1);
        for (const page of onScreen) {
          expect(seconds % t.cycle).toBeGreaterThanOrEqual(page.start - 1e-9);
          expect(seconds % t.cycle).toBeLessThan(page.out + t.exit + 1e-9);
          for (const word of page.words) {
            const opacity = wordOpacity(clock, word);
            // Nothing of a word shows before its own moment...
            if (opacity > 0) {
              expect(seconds % t.cycle).toBeGreaterThanOrEqual(word.at - 1e-9);
            }
            // ...and it is all there by `enter` later.
            if (seconds % t.cycle >= word.at + t.enter + 1e-9) {
              expect(opacity).toBe(1);
            }
          }
        }

        // Every loop is the same as the first: this is the property a
        // keyframe animation with a delay could not give.
        const again = pages.filter(
          (page) => pageOpacity(clockAt(seconds + t.cycle), page) > 0,
        );
        expect(again).toEqual(onScreen);
      }
    }
  });

  it("the neon tube catches, dips and settles", () => {
    const [page] = captionTimeline(WORDS, 3);
    const word = page.words[0];
    const on = Number(declared("--zy-cap-flicker-on"));
    const dip = Number(declared("--zy-cap-flicker-dip"));
    const enter = Number(declared("--zy-cap-enter"));
    const at = Number(loopShare(word.at));
    // The stylesheet's formula: the tube is fully on by `flickerOn`, dips to
    // a fifth at `flickerDip`, and is steady again by `enter`.
    const tube = (clock: number) => {
      const d = clamp01(
        Math.min(
          (clock - at - on) / (dip - on),
          1 - (clock - at - dip) / (enter - dip),
        ),
      );
      return clamp01((clock - at) / on) * (1 - 0.8 * d);
    };
    expect(tube(at)).toBe(0);
    expect(tube(at + on)).toBeCloseTo(1, 5);
    expect(tube(at + dip)).toBeCloseTo(0.2, 5);
    expect(tube(at + enter)).toBeCloseTo(1, 5);
    expect(tube(at + enter + 0.5)).toBe(1);
  });

  it("the word being spoken is highlighted for one step, then settles", () => {
    const motion = mediaBlock(
      "prefers-reduced-motion: no-preference",
      `${CLOCK} .zy-cap-word {`,
    );
    const active = rule(motion, `${CLOCK} .zy-cap-word--active`);
    // The highlight holds from the word's moment for one step, and settles
    // over `settle`: h falls from 1 to 0 across that window.
    expect(active).toContain(
      "--zy-cap-hold: calc(var(--zy-cap-in) + var(--zy-cap-step))",
    );
    expect(active).toContain("var(--zy-cap-settle)");
    expect(active).toMatch(/color:\s*color-mix\(/);

    const [page] = captionTimeline(WORDS, 3);
    const word = page.words[1];
    const at = Number(loopShare(word.at));
    const step = Number(declared("--zy-cap-step"));
    const settle = Number(declared("--zy-cap-settle"));
    const h = (clock: number) => clamp01(1 - (clock - at - step) / settle);
    expect(h(at)).toBe(1);
    expect(h(at + step)).toBe(1);
    expect(h(at + step + settle / 2)).toBeCloseTo(0.5, 5);
    expect(h(at + step + settle)).toBeCloseTo(0, 10);
    expect(h(at + step + settle + 0.01)).toBe(0);

    // On a page of one word it holds until the page leaves instead.
    const single = rule(
      motion,
      `${CLOCK} .zy-cap-word--one.zy-cap-word--active`,
    );
    expect(single).toContain("--zy-cap-hold: var(--zy-cap-out)");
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

  it("the sample's progress line runs on the same loop as its caption", () => {
    const declared = /\.zy-clip-progress\s*\{[^}]*--zy-clip-cycle:\s*([\d.]+)s;/.exec(
      css,
    );
    expect(declared).not.toBeNull();
    expect(Number(declared?.[1])).toBe(t.cycle);

    const animation = css.indexOf("animation: zy-clip-progress");
    expect(animation).toBeGreaterThan(-1);
    expect(selectors("zy-clip-progress")).toEqual([0, 100]);
    // In a motion block of its own, after the caption's: the rules that read
    // the caption's clock stay the only ones in theirs.
    const block = css.lastIndexOf(
      "@media (prefers-reduced-motion: no-preference)",
      animation,
    );
    const captionBlock = css.lastIndexOf(
      "@media (prefers-reduced-motion: no-preference)",
      css.indexOf(`${CLOCK} .zy-cap-page {`),
    );
    expect(block).toBeGreaterThan(captionBlock);
  });

  it("refuses a nonsensical word count rather than looping forever", () => {
    for (const maxWords of [0, -3, 2.7, Number.NaN, 99]) {
      const pages = captionTimeline(WORDS, maxWords);
      expect(pages.length).toBeGreaterThanOrEqual(1);
      expect(pages.flatMap((page) => page.words)).toHaveLength(WORDS.length);
    }
  });

  it("animates only when motion is allowed and the browser can run the clock", () => {
    const motion = mediaBlock(
      "prefers-reduced-motion: no-preference",
      `${CLOCK} .zy-cap-word {`,
    );
    expect(motion).toMatch(
      /\.zy-cap\.zy-cap--clock\s*\{[^}]*animation:/,
    );
    expect(motion).toMatch(
      /\.zy-cap--clock \.zy-cap-page\s*\{[^}]*grid-area:\s*1\s*\/\s*1/,
    );

    // Every rule that reads the clock is written under `zy-cap--clock`, the
    // class the renderer adds only where a registered custom property can be
    // animated. Without it — as without motion — nothing is hidden and the
    // caption is the whole sentence, a page per line.
    const selectors = [
      ...motion
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .matchAll(/(?:^|\})\s*([^@{}]+?)\s*\{/g),
    ].map((match) => match[1].trim());
    expect(selectors.length).toBeGreaterThanOrEqual(7);
    for (const selector of selectors) {
      expect(selector.startsWith(".zy-cap")).toBe(true);
      expect(selector).toContain("--clock");
    }
    const still = css.replace(motion, "");
    expect(still).not.toMatch(/\.zy-cap[^{]*\{[^}]*animation/);
    expect(still).not.toMatch(/\.zy-cap[^{]*\{[^}]*opacity:\s*0/);
    // A word is an inline block so that it can be transformed.
    expect(still).toMatch(
      /\.zy-cap-word\s*\{[^}]*display:\s*inline-block/,
    );
  });
});

describe("the caption a preset tile draws", () => {
  /** The two limits the renderer puts on the type, in container units. */
  function limits(markup: string): { height: number; width: number } {
    const match = /font-size:\s*min\(([\d.]+)cqh,\s*([\d.]+)cqw\)/.exec(markup);
    if (!match) throw new Error(`No caption size in: ${markup}`);
    return { height: Number(match[1]), width: Number(match[2]) };
  }

  /** The gutter at each side of the stage, as a share of the frame's width. */
  function gutter(markup: string): number {
    const match = /padding-inline:\s*([\d.]+)%/.exec(markup);
    if (!match) throw new Error(`No gutter in: ${markup}`);
    return Number(match[1]) / 100;
  }

  function stage(preset: CaptionPreset, scale?: number): string {
    return renderToStaticMarkup(
      createElement(CaptionStage, {
        preset,
        style: CAPTION_PRESET_STYLES[preset],
        scale,
      }),
    );
  }

  // A tile's frame is 4:5, so for a frame W wide the stage is 1.25W tall and
  // its content is W less the two gutters. What the browser draws is the
  // smaller of the two limits, in units of W.
  const FRAME_HEIGHT = 1.25;
  function drawn(markup: string): number {
    const { height, width } = limits(markup);
    return Math.min(
      (height / 100) * FRAME_HEIGHT,
      (width / 100) * (1 - 2 * gutter(markup)),
    );
  }

  it("leaves the sample clip's caption at the size the clip will carry", () => {
    for (const preset of CLIPSDK.captionPresets) {
      const markup = stage(preset.value);
      expect(gutter(markup)).toBe(0.06);
      expect(limits(markup).height).toBeCloseTo(
        CAPTION_PRESET_STYLES[preset.value].size * CAPTION_BASE_HEIGHT,
        3,
      );
    }
  });

  it("draws every tile's caption larger, and keeps the line inside the frame", () => {
    for (const preset of CLIPSDK.captionPresets) {
      const sample = stage(preset.value);
      const tile = stage(preset.value, TILE_CAPTION_SCALE);

      // Both limits move with the scale, so what is drawn is larger by a
      // visible margin — whichever of the two is the one that binds.
      expect(limits(tile).height).toBeCloseTo(
        limits(sample).height * TILE_CAPTION_SCALE,
        2,
      );
      expect(limits(tile).width).toBeCloseTo(
        limits(sample).width * TILE_CAPTION_SCALE,
        2,
      );
      expect(drawn(tile) / drawn(sample)).toBeGreaterThan(1.1);

      // The gutter widens with it, so a line fitted to the width still ends
      // inside the frame rather than being cut off at both edges.
      expect(gutter(tile)).toBeGreaterThan(gutter(sample));
      expect(TILE_CAPTION_SCALE * (1 - 2 * gutter(tile))).toBeLessThanOrEqual(1);
    }
  });
});
