"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type {
  CaptionPreset,
  CaptionStyle,
  FontValue,
} from "@/lib/dashboard/clipsdk";
import { aspectRatioCss } from "./sample";

/**
 * Illustrative previews of the caption styles.
 *
 * These are drawings in CSS, not renders from the processing service: the
 * provider burns the real ones into the clip with its own fonts. What they
 * do show is the shape of a choice — typeface, position, colour, case, words
 * per line and the word-by-word motion — and they are labelled as a preview
 * wherever they appear. They are never presented as the finished clip.
 *
 * One renderer serves both places a caption appears: the eight preset tiles
 * and the "Sample clip" panel. A tile and the panel cannot describe
 * different captions, because there is only one function that draws one.
 *
 * The typefaces are the provider's own four, self-hosted from `app/fonts`
 * and reached through the CSS variables `app/layout.tsx` defines, so the
 * Font control and the preview cannot disagree.
 */

/** The sentence every preview speaks, one word at a time. */
export const WORDS = ["The", "best", "part?", "Nobody", "saw", "it", "coming."];
const KEYWORD = "best";

/**
 * The motion clock, in seconds.
 *
 * A caption is shown the way the provider shows one: a page of up to
 * `maxWords` words, each word appearing as it is spoken, then the next page
 * in the same place. The loop is `cycle` seconds long and the pages divide
 * it evenly; a page is gone `gap` before the next one starts, so two pages
 * are never on screen together.
 *
 * The keyframes live in `app/globals.css`, where keyframe selectors have to
 * be literal percentages. These constants are the arithmetic behind those
 * percentages, and `tests/caption-preview.test.ts` recomputes them from
 * here and fails if the stylesheet and this file disagree.
 */
export const CAPTION_TIMING = {
  /** Length of one loop. */
  cycle: 7,
  /** Seconds between the words of a page, and how long a word stays current. */
  step: 0.32,
  /** Fade-in of a word. */
  enter: 0.16,
  /** Fade-out of a page. */
  exit: 0.15,
  /** An empty beat between two pages. */
  gap: 0.1,
  /** How long the highlight takes to settle back to the caption colour. */
  settle: 0.05,
  /** The neon tube catching: on, a dip, then steady. */
  flickerOn: 0.06,
  flickerDip: 0.09,
} as const;

/**
 * How tall the type is at `size: 1`, as a percentage of the frame's height.
 *
 * The provider's `size` is a multiplier on its own default, which is fixed
 * relative to the picture. A preview that sized type in pixels would show a
 * 16:9 frame and a 9:16 frame captions of the same height, which is not what
 * the clip looks like.
 */
export const CAPTION_BASE_HEIGHT = 5;

export type CaptionWord = {
  text: string;
  /** Position in the whole sentence. */
  index: number;
  /** When the word starts to appear, in seconds from the start of the loop. */
  at: number;
};

export type CaptionPage = {
  /** When the page's first word starts to appear. */
  start: number;
  /** When the page starts to leave. */
  out: number;
  words: CaptionWord[];
};

/**
 * When every word of the sentence appears and every page leaves.
 *
 * The one place the schedule is worked out: the renderer draws from it and
 * the test checks it against the stylesheet.
 */
export function captionTimeline(
  words: readonly string[],
  maxWords: number,
): CaptionPage[] {
  const t = CAPTION_TIMING;
  // The schema already limits this to 1–8, but a caption must never end up
  // with no pages at all, whatever it is handed.
  const perPage = Number.isFinite(maxWords)
    ? Math.max(1, Math.min(8, Math.floor(maxWords)))
    : 1;
  const pageCount = Math.max(1, Math.ceil(words.length / perPage));
  const pageSeconds = t.cycle / pageCount;

  return Array.from({ length: pageCount }, (_, pageIndex) => {
    const start = pageIndex * pageSeconds;
    return {
      start,
      out: start + pageSeconds - t.exit - t.gap,
      words: words
        .slice(pageIndex * perPage, (pageIndex + 1) * perPage)
        .map((text, position) => ({
          text,
          index: pageIndex * perPage + position,
          at: start + position * t.step,
        })),
    };
  });
}

const GRADIENT = "linear-gradient(90deg, #FACC15 0%, #EC4899 55%, #22D3EE 100%)";

/** The frame every preview is drawn on. */
export function PreviewFrame({
  aspect,
  backdrop,
  backdropAlt = "",
  eager = false,
  children,
  className,
}: {
  aspect: string;
  /**
   * A picture to draw behind the text. The sample clip and the tiles supply
   * the same one; without it the frame is an empty studio gradient.
   */
  backdrop?: string;
  /** What the picture shows. Decorative frames pass an empty string. */
  backdropAlt?: string;
  /**
   * Load the picture immediately. The sample clip is the largest thing on
   * the upload screen, so waiting for it to scroll into view would delay
   * the page's largest paint; the small preset tiles are not.
   */
  eager?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      style={{ aspectRatio: aspectRatioCss(aspect) }}
      className={cn(
        "relative overflow-hidden rounded-[0.75rem] bg-[linear-gradient(165deg,#2b3140_0%,#171b26_52%,#0b0d13_100%)]",
        className,
      )}
    >
      {backdrop ? (
        <>
          <Image
            src={backdrop}
            alt={backdropAlt}
            fill
            sizes="(min-width: 1280px) 30rem, 100vw"
            loading={eager ? "eager" : "lazy"}
            className="object-cover object-center"
          />
          {/* A scrim, so a caption stays readable over any part of the
              picture — the same thing a clip editor does before burning
              text over footage. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/45"
          />
        </>
      ) : (
        /* A soft key light, so the frame reads as a picture rather than a box. */
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1/4 left-1/2 h-2/3 w-4/5 -translate-x-1/2 rounded-pill bg-white/8 blur-2xl"
        />
      )}
      {children}
    </div>
  );
}

/**
 * The provider's four typefaces, by the name it uses.
 *
 * Each variable is defined by `next/font/local` in `app/layout.tsx`, with a
 * system fallback for the moment before the font file arrives.
 */
const FONT_FAMILY: Record<FontValue, string> = {
  Montserrat: "var(--font-montserrat), ui-sans-serif, system-ui, sans-serif",
  Anton: "var(--font-anton), Impact, ui-sans-serif, system-ui, sans-serif",
  "Bebas Neue": "var(--font-bebas-neue), Impact, ui-sans-serif, system-ui, sans-serif",
  Poppins: "var(--font-poppins), ui-sans-serif, system-ui, sans-serif",
};

/**
 * The widest a character of the sample sentence is, on average, in em.
 *
 * A caption line never wraps — that is what "words per line" means — so the
 * type is scaled down until the longest page fits the frame. These are
 * measurements of the self-hosted files taken in the built application
 * (the widest average over every page of the sentence, for the heaviest
 * weight each face is used at, plus a margin for the lighter ones), not
 * guesses: a preview that ignores them is clipped at both edges the moment
 * a preset puts six words on a line.
 */
const EM_PER_CHARACTER: Record<FontValue, { upper: number; mixed: number }> = {
  Montserrat: { upper: 0.73, mixed: 0.64 },
  Anton: { upper: 0.48, mixed: 0.48 },
  "Bebas Neue": { upper: 0.39, mixed: 0.39 },
  Poppins: { upper: 0.66, mixed: 0.62 },
};

/**
 * How each preset looks and moves.
 *
 * A preset is a complete look, not a colour swap: its own weight, case,
 * outline, the way a word arrives, and whether the word being spoken is
 * picked out. Every value that is a customer control — font, colours,
 * position, size, words per line, uppercase, key-word colour — is still
 * read from `style`; what is here is only what the preset itself decides.
 */
type PresetLook = {
  weight: number;
  italic?: boolean;
  tracking?: string;
  /** The transform a word arrives from. */
  from: string;
  /** The transform a word leaves by. */
  to: string;
  /** Which reveal the words use. */
  reveal: "in" | "flicker";
  /** The word being spoken is drawn in the highlight colour. */
  activeColor?: boolean;
  /** The word being spoken sits on a box in the highlight colour. */
  activeBox?: boolean;
  /** A box behind the whole caption. */
  plate?: boolean;
};

const PRESET_LOOK: Record<CaptionPreset, PresetLook> = {
  bold: {
    weight: 800,
    tracking: "-0.01em",
    from: "scale(0.55)",
    to: "scale(1.06)",
    reveal: "in",
    activeColor: true,
  },
  karaoke: {
    weight: 700,
    from: "translateY(0.18em)",
    to: "translateY(-0.1em)",
    reveal: "in",
    activeColor: true,
  },
  minimal: {
    weight: 500,
    from: "none",
    to: "none",
    reveal: "in",
    plate: true,
  },
  punch: {
    weight: 400,
    italic: true,
    from: "scale(1.5) rotate(-4deg)",
    to: "scale(0.94)",
    reveal: "in",
  },
  boxed: {
    weight: 700,
    from: "translateY(0.3em)",
    to: "translateY(-0.12em)",
    reveal: "in",
    activeBox: true,
  },
  neon: {
    weight: 400,
    tracking: "0.02em",
    from: "none",
    to: "none",
    reveal: "flicker",
    activeColor: true,
  },
  clean: {
    weight: 600,
    from: "translateX(-0.35em)",
    to: "translateX(0.2em)",
    reveal: "in",
    activeColor: true,
  },
  flash: {
    weight: 400,
    from: "scale(1.45)",
    to: "scale(0.9)",
    reveal: "in",
  },
};

type WordLook = {
  /** The finished look of the word, when nothing is animating. */
  base: CSSProperties;
  /** The colour while the word is the one being spoken. */
  active?: string;
  /** True when the word is drawn as a gradient rather than a flat colour. */
  gradient?: boolean;
};

function isKeyword(word: string): boolean {
  return word.toLowerCase().replace(/[^a-z]/g, "") === KEYWORD;
}

/**
 * The look of one word in one preset.
 *
 * `style` is the customer's: every colour, the font, the size, the case and
 * the key-word colour come from it. The preset decides the rest.
 */
function wordLook(
  preset: CaptionPreset,
  style: CaptionStyle,
  word: string,
): WordLook {
  const shadow = outline(
    style.outlineColor,
    preset === "bold" || preset === "flash" ? 2 : 1,
  );

  // Key words stand out in the colour the customer chose, in every preset,
  // and stay that way for the whole page.
  if (style.keywordColor && isKeyword(word)) {
    if (style.keywordColor === "gradient") {
      return {
        base: {
          backgroundImage: GRADIENT,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          textShadow: "none",
        },
        gradient: true,
      };
    }
    return {
      base: { color: style.keywordColor, textShadow: shadow },
      active: style.keywordColor,
    };
  }

  switch (preset) {
    case "bold":
    case "karaoke":
      return {
        base: { color: style.textColor, textShadow: shadow },
        active: style.highlightColor,
      };
    case "minimal":
      return { base: { color: style.textColor } };
    case "punch":
      return {
        base: {
          backgroundImage: `linear-gradient(90deg, ${style.textColor}, ${style.highlightColor})`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter: `drop-shadow(0 0.06em 0 ${style.outlineColor})`,
        },
        gradient: true,
      };
    case "boxed":
      return {
        base: { color: style.textColor, textShadow: shadow },
        active: "#FFFFFF",
      };
    case "neon":
      return {
        base: {
          color: style.textColor,
          textShadow: `0 0 4px ${style.highlightColor}, 0 0 12px ${style.highlightColor}, 0 0 1px ${style.outlineColor}`,
        },
        active: style.highlightColor,
      };
    case "clean":
      return {
        base: { color: style.textColor },
        active: style.highlightColor,
      };
    case "flash":
      return {
        base: { color: style.textColor, textShadow: shadow },
      };
  }
}

function outline(color: string, width = 1): string {
  const w = `${width}px`;
  return `0 0 2px ${color}, 0 ${w} 0 ${color}, ${w} 0 0 ${color}, -${w} 0 0 ${color}, 0 -${w} 0 ${color}`;
}

/**
 * One caption, drawn and animated the way the chosen preset and style place
 * it.
 *
 * The type is sized against the frame it is drawn into, through container
 * query units, so the same component serves a small preset tile and the
 * larger sample frame without measuring anything; the parent only has to be
 * a size container (`CaptionStage`).
 *
 * The motion is CSS. Each word carries the moment it appears and the moment
 * its page leaves, and one shared timeline in `app/globals.css` does the
 * rest. With `prefers-reduced-motion` nothing is animated and the whole
 * sentence is simply there, a page per line.
 */
export function CaptionPreview({
  preset,
  style,
  className,
}: {
  preset: CaptionPreset;
  style: CaptionStyle;
  className?: string;
}) {
  const look = PRESET_LOOK[preset];
  const words = WORDS.map((word) =>
    style.uppercase ? word.toUpperCase() : word,
  );
  const timeline = captionTimeline(words, style.maxWords);
  // One word on screen at a time: the word being spoken is the only word
  // there is, so it stays highlighted until it leaves.
  const single = timeline.length > 1 && timeline[0].words.length === 1;

  const em = EM_PER_CHARACTER[style.font][style.uppercase ? "upper" : "mixed"];
  const longest = Math.max(
    ...timeline.map((page) =>
      page.words.map((word) => word.text).join(" ").length,
    ),
    1,
  );
  // Room taken by the plate behind a minimal caption, or by the boxes behind
  // the words of a boxed one.
  const padding = look.plate
    ? 1.2
    : look.activeBox
      ? 0.44 * timeline[0].words.length
      : 0;
  // The size at which the longest page is exactly as wide as the frame.
  const fitted = 100 / (longest * em + padding);

  return (
    <p
      aria-hidden="true"
      style={
        {
          fontSize: `min(${(style.size * CAPTION_BASE_HEIGHT).toFixed(3)}cqh, ${fitted.toFixed(3)}cqw)`,
          fontFamily: FONT_FAMILY[style.font],
          fontWeight: look.weight,
          fontStyle: look.italic ? "italic" : "normal",
          letterSpacing: look.tracking ?? "normal",
          "--zy-cap-cycle": `${CAPTION_TIMING.cycle}s`,
        } as CSSProperties
      }
      className={cn(
        "zy-cap",
        look.plate && "rounded-[0.3em] bg-black/60 px-[0.6em] py-[0.3em]",
        className,
      )}
    >
      {timeline.map((page, pageIndex) => (
        <span key={pageIndex} className="zy-cap-page whitespace-nowrap">
          {page.words.map((word, position) => {
            const { base, active, gradient } = wordLook(
              preset,
              style,
              word.text,
            );
            // A key word already has the colour the customer chose; the
            // preset's own highlight does not sit on top of it.
            const keywordColoured = Boolean(
              style.keywordColor && isKeyword(word.text),
            );
            const highlight =
              !keywordColoured &&
              active &&
              !gradient &&
              (look.activeColor || look.activeBox);
            // `pop_in` gives a preset that has no entrance of its own a
            // small one; it does not replace the entrance a preset has.
            const from =
              look.from === "none" && style.popIn ? "scale(0.7)" : look.from;

            return (
              <span
                key={position}
                style={
                  {
                    ...base,
                    "--zy-cap-in-at": `${word.at.toFixed(3)}s`,
                    "--zy-cap-out-at": `${page.out.toFixed(3)}s`,
                    "--zy-cap-from": from,
                    "--zy-cap-to": look.to,
                    ...(highlight
                      ? {
                          "--zy-cap-active": active,
                          "--zy-cap-base": String(base.color ?? ""),
                        }
                      : {}),
                    ...(look.activeBox && highlight
                      ? { "--zy-cap-box": style.highlightColor }
                      : {}),
                  } as CSSProperties
                }
                className={cn(
                  "zy-cap-word",
                  single && "zy-cap-word--one",
                  look.reveal === "flicker" && "zy-cap-word--flicker",
                  highlight && "zy-cap-word--active",
                  look.activeBox && highlight && "zy-cap-word--box",
                )}
              >
                {word.text}
                {position < page.words.length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      ))}
    </p>
  );
}

const POSITION_CLASS = {
  top: "justify-start pt-[8%]",
  middle: "justify-center",
  // The provider lists `middle` and `center` side by side and documents no
  // difference, so the preview draws them the same way.
  center: "justify-center",
  bottom: "justify-end pb-[8%]",
} as const;

/**
 * A caption placed inside a frame, at the position the style asks for.
 *
 * The one place positioning happens, so the preset tiles and the sample
 * clip place a caption identically.
 */
export function CaptionStage({
  preset,
  style,
  className,
}: {
  preset: CaptionPreset;
  style: CaptionStyle;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute inset-x-0 flex h-full flex-col items-center px-[6%]",
        POSITION_CLASS[style.position],
        // The caption sizes itself against this box — see CaptionPreview.
        "[container-type:size]",
        className,
      )}
    >
      <CaptionPreview preset={preset} style={style} />
    </div>
  );
}

/** The whole frame: a caption at the position it was given, over a picture. */
export function ClipPreview({
  aspect,
  backdrop,
  backdropAlt,
  eager = false,
  caption,
  captionPreset,
  captionStyle,
  className,
}: {
  aspect: string;
  /** A picture to draw behind the text; see `PreviewFrame`. */
  backdrop?: string;
  backdropAlt?: string;
  /** See `PreviewFrame`. */
  eager?: boolean;
  caption: boolean;
  captionPreset: CaptionPreset;
  captionStyle: CaptionStyle;
  className?: string;
}) {
  return (
    <PreviewFrame
      aspect={aspect}
      backdrop={backdrop}
      backdropAlt={backdropAlt}
      eager={eager}
      className={className}
    >
      {caption ? (
        <CaptionStage preset={captionPreset} style={captionStyle} />
      ) : null}
    </PreviewFrame>
  );
}
