"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type {
  CaptionPreset,
  CaptionStyle,
  HookStyle,
} from "@/lib/dashboard/clipsdk";

/**
 * Illustrative previews of the caption and headline styles.
 *
 * These are drawings in CSS, not renders from the processing service: the
 * provider burns the real ones into the clip with its own fonts, which this
 * page does not have. So a preview shows the shape of a choice — position,
 * colour, case, words per line — and is labelled as a preview wherever it
 * appears. It is never presented as the finished clip.
 *
 * No footage is used by the preset tiles: their frame is an empty studio
 * gradient, because a picture of a person behind a caption would suggest a
 * result this page cannot promise. The one place a picture does appear is
 * the "Sample clip" panel, which shows a generated still that belongs to
 * nobody — labelled as a sample, never as a finished clip.
 */

const WORDS = ["The", "best", "part?", "Nobody", "saw", "it", "coming."];
const KEYWORD = "best";
const ACTIVE = "part?";
const HOOK_TEXT = "Wait for it";

const GRADIENT = "linear-gradient(90deg, #FACC15 0%, #EC4899 55%, #22D3EE 100%)";

/** The frame every preview is drawn on. */
export function PreviewFrame({
  aspect,
  backdrop,
  backdropAlt = "",
  children,
  className,
}: {
  aspect: string;
  /**
   * A picture to draw behind the text. Only the sample clip supplies one;
   * without it the frame is the empty studio gradient.
   */
  backdrop?: string;
  /** What the picture shows. Decorative frames pass an empty string. */
  backdropAlt?: string;
  children?: ReactNode;
  className?: string;
}) {
  const ratio =
    aspect === "16:9"
      ? "16 / 9"
      : aspect === "1:1"
        ? "1 / 1"
        : aspect === "4:5"
          ? "4 / 5"
          : "9 / 16";
  return (
    <div
      style={{ aspectRatio: ratio }}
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
            className="object-cover"
          />
          {/* A scrim, so a headline or caption stays readable over any part
              of the picture — the same thing a clip editor does before
              burning text over footage. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black/35"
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

function chunk(words: string[], size: number): string[][] {
  const lines: string[][] = [];
  for (let index = 0; index < words.length; index += size) {
    lines.push(words.slice(index, index + size));
  }
  return lines;
}

function outline(color: string, width = 1): string {
  const w = `${width}px`;
  return `0 0 2px ${color}, 0 ${w} 0 ${color}, ${w} 0 0 ${color}, -${w} 0 0 ${color}, 0 -${w} 0 ${color}`;
}

const PRESET_CLASS: Record<CaptionPreset, string> = {
  bold: "font-extrabold tracking-tight",
  karaoke: "font-bold",
  minimal: "font-medium",
  punch: "font-black italic tracking-tight",
  boxed: "font-bold",
  neon: "font-bold tracking-wide",
  clean: "font-semibold",
  flash: "font-black tracking-tight",
};

function wordStyle(
  preset: CaptionPreset,
  style: CaptionStyle,
  word: string,
): CSSProperties {
  const keyword = word.toLowerCase().replace(/[^a-z]/g, "") === KEYWORD;
  const active = word.toLowerCase().replace(/[^a-z]/g, "") === ACTIVE;
  const shadow = outline(style.outlineColor);

  // Key words stand out in the colour the customer chose, in every preset.
  if (keyword && style.keywordColor) {
    if (style.keywordColor === "gradient") {
      return {
        backgroundImage: GRADIENT,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        textShadow: "none",
      };
    }
    return { color: style.keywordColor, textShadow: shadow };
  }

  switch (preset) {
    case "bold":
    case "karaoke":
      return {
        color: active ? style.highlightColor : style.textColor,
        textShadow: shadow,
      };
    case "minimal":
      return { color: style.textColor };
    case "punch":
      return {
        backgroundImage: `linear-gradient(90deg, ${style.textColor}, ${style.highlightColor})`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        filter: `drop-shadow(0 1px 0 ${style.outlineColor})`,
      };
    case "boxed":
      return active
        ? {
            backgroundColor: style.highlightColor,
            color: "#FFFFFF",
            padding: "0 0.25em",
            borderRadius: "0.2em",
          }
        : { color: style.textColor, textShadow: shadow };
    case "neon":
      return {
        color: style.textColor,
        textShadow: `0 0 4px ${style.highlightColor}, 0 0 12px ${style.highlightColor}, 0 0 1px ${style.outlineColor}`,
      };
    case "clean":
      return { color: active ? style.highlightColor : style.textColor };
    case "flash":
      return { color: style.textColor, textShadow: outline(style.outlineColor, 2) };
  }
}

/**
 * Average width of a character, in em, for the heaviest faces in the set.
 *
 * Measured in the built application rather than guessed: an uppercase line
 * in Anton or Montserrat ExtraBold runs to about 0.8em per character, and
 * mixed case to about 0.68em. A preview that ignores this is clipped at
 * both edges the moment a preset puts six words on a line.
 */
function emPerCharacter(uppercase: boolean): number {
  return uppercase ? 0.8 : 0.68;
}

/**
 * One caption, drawn the way the chosen preset and style would place it.
 *
 * `size` is relative to the font size of the element it is placed in, so the
 * same component serves a small preset tile and the larger sample frame.
 *
 * The frame is a fixed width and the line never wraps — that is what "words
 * per line" means — so the type is scaled down until the longest line fits.
 * The scale is expressed in container query units, which means it follows
 * the real width of whatever the preview is drawn into without measuring
 * anything, and the parent only has to be a size container.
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
  const words =
    preset === "flash"
      ? [KEYWORD.toUpperCase()]
      : WORDS.map((word) => (style.uppercase ? word.toUpperCase() : word));
  const lines = chunk(words, Math.max(1, Math.min(8, style.maxWords)));

  const longest = Math.max(...lines.map((line) => line.join(" ").length), 1);
  // Room taken by the box behind a minimal caption, or by the highlight
  // behind the active word of a boxed one.
  const inset = preset === "minimal" ? 0.86 : preset === "boxed" ? 0.94 : 1;
  const fitted = (100 * inset) / (longest * emPerCharacter(style.uppercase));

  return (
    <p
      aria-hidden="true"
      style={{ fontSize: `min(${style.size}em, ${fitted.toFixed(3)}cqw)` }}
      className={cn(
        "flex flex-col items-center gap-[0.15em] text-center leading-[1.15]",
        PRESET_CLASS[preset],
        preset === "minimal" && "rounded bg-black/60 px-1.5 py-0.5",
        className,
      )}
    >
      {lines.map((line, index) => (
        <span key={index} className="whitespace-nowrap">
          {line.map((word, wordIndex) => (
            <span key={wordIndex} style={wordStyle(preset, style, word)}>
              {word}
              {wordIndex < line.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      ))}
    </p>
  );
}

/**
 * The headline, drawn with the chosen template and style.
 *
 * Sized like the caption: the headline never wraps — it is one line, and a
 * tile that shows it on two is describing a headline that does not exist —
 * so the type is scaled down until it fits the frame. The inset is the room
 * each template's own padding takes.
 */
export function HookPreview({
  style,
  className,
}: {
  style: HookStyle;
  className?: string;
}) {
  const uppercase = style.template === "banner";
  const inset =
    style.template === "banner"
      ? 0.8
      : style.template === "pill"
        ? 0.76
        : style.template === "outline"
          ? 1
          : 0.86;
  const fitted =
    (100 * inset) / (HOOK_TEXT.length * emPerCharacter(uppercase));
  const fontSize = `min(${style.size}em, ${fitted.toFixed(3)}cqw)`;

  const base: CSSProperties = {
    color: style.textColor,
    backgroundColor: style.backgroundColor ?? "transparent",
    fontSize,
  };

  switch (style.template) {
    case "outline":
      return (
        <span
          aria-hidden="true"
          style={{
            color: style.textColor,
            fontSize,
            WebkitTextStroke: "1px #000000",
            paintOrder: "stroke fill",
          }}
          className={cn("whitespace-nowrap font-extrabold", className)}
        >
          {HOOK_TEXT}
        </span>
      );
    case "sticky":
      return (
        <span
          aria-hidden="true"
          style={base}
          className={cn("-rotate-2 whitespace-nowrap rounded-[0.2em] px-1.5 py-0.5 font-bold shadow-sm", className)}
        >
          {HOOK_TEXT}
        </span>
      );
    case "banner":
      return (
        <span
          aria-hidden="true"
          style={base}
          className={cn(
            "block w-full whitespace-nowrap px-2 py-0.5 text-center font-extrabold uppercase tracking-wide",
            className,
          )}
        >
          {HOOK_TEXT}
        </span>
      );
    case "pill":
      return (
        <span
          aria-hidden="true"
          style={base}
          className={cn("whitespace-nowrap rounded-pill px-2.5 py-0.5 font-bold", className)}
        >
          {HOOK_TEXT}
        </span>
      );
    case "classic":
    default:
      return (
        <span
          aria-hidden="true"
          style={base}
          className={cn("whitespace-nowrap rounded-[0.25em] px-1.5 py-0.5 font-bold shadow-sm", className)}
        >
          {HOOK_TEXT}
        </span>
      );
  }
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
 * The whole frame: headline and caption at the positions they were given.
 *
 * The two are positioned independently, exactly as the provider treats them,
 * so a customer who puts both in the same place sees that they will overlap.
 */
export function ClipPreview({
  aspect,
  backdrop,
  backdropAlt,
  caption,
  captionPreset,
  captionStyle,
  hook,
  hookStyle,
  className,
}: {
  aspect: string;
  /** A picture to draw behind the text; see `PreviewFrame`. */
  backdrop?: string;
  backdropAlt?: string;
  caption: boolean;
  captionPreset: CaptionPreset;
  captionStyle: CaptionStyle;
  hook: boolean;
  hookStyle: HookStyle;
  className?: string;
}) {
  return (
    <PreviewFrame
      aspect={aspect}
      backdrop={backdrop}
      backdropAlt={backdropAlt}
      className={className}
    >
      {hook ? (
        <div
          className={cn(
            "absolute inset-x-0 flex flex-col items-center px-[6%]",
            POSITION_CLASS[hookStyle.position],
            "h-full",
            // The headline sizes itself against this box — see HookPreview.
            "[container-type:inline-size]",
          )}
        >
          <div className={cn("flex w-full flex-col items-center", hookStyle.template === "banner" && "w-full")}>
            <HookPreview style={hookStyle} className="text-[0.7rem]" />
          </div>
        </div>
      ) : null}
      {caption ? (
        <div
          className={cn(
            "absolute inset-x-0 flex flex-col items-center px-[6%]",
            POSITION_CLASS[captionStyle.position],
            "h-full",
            // The caption sizes itself against this box — see CaptionPreview.
            "[container-type:inline-size]",
          )}
        >
          <CaptionPreview
            preset={captionPreset}
            style={captionStyle}
            className="text-[0.75rem]"
          />
        </div>
      ) : null}
    </PreviewFrame>
  );
}
