import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Purpose-built figures for the inner pages.
 *
 * Each one is drawn for the sentence it sits beside, in the site's own
 * materials: white paper, grey ink, one violet. They carry no numbers and
 * no results, and they are labelled for a screen reader through the SVG's
 * accessible name.
 */

const INK = "#101013";
const MUTED = "#707078";
const LINE = "#e6e6e8";
const LINE_STRONG = "#d6d6db";
const SURFACE = "#f4f4f5";
const SURFACE_2 = "#ececef";
const VIOLET = "#6745f5";
const VIOLET_LIGHT = "#eee9ff";
const VIOLET_TINT = "#f4f1ff";
const FIGURE = "#c9c9d2";
const NIGHT = "#1d2030";

export function FigureFrame({
  children,
  tone = "white",
  className,
}: {
  children: ReactNode;
  tone?: "white" | "surface";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-card p-4 sm:p-5",
        tone === "white" ? "bg-white" : "bg-canvas",
        className,
      )}
    >
      {children}
    </div>
  );
}

type FigureProps = { className?: string };

function Svg({
  children,
  label,
  className,
  height = 240,
}: FigureProps & { children: ReactNode; label: string; height?: number }) {
  return (
    <svg
      viewBox={`0 0 320 ${height}`}
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label={label}
    >
      {children}
    </svg>
  );
}

/** A head and shoulders, for a speaker in a frame. */
function Person({
  cx,
  cy,
  r = 14,
  fill = FIGURE,
}: {
  cx: number;
  cy: number;
  r?: number;
  fill?: string;
}) {
  const w = r * 2.7;
  const base = cy + r * 3.1;
  return (
    <g fill={fill}>
      <circle cx={cx} cy={cy} r={r} />
      <path d={`M${cx - w / 2} ${base}a${w / 2} ${w / 2} 0 0 1 ${w} 0z`} />
    </g>
  );
}

function Bars({
  x,
  y,
  widths,
  gap = 12,
  height = 8,
  fill = LINE_STRONG,
}: {
  x: number;
  y: number;
  widths: number[];
  gap?: number;
  height?: number;
  fill?: string;
}) {
  return (
    <g fill={fill}>
      {widths.map((width, index) => (
        <rect
          key={index}
          x={x}
          y={y + index * gap}
          width={width}
          height={height}
          rx={height / 2}
        />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* The six experiences on /features                                    */
/* ------------------------------------------------------------------ */

/** A transcript with two complete thoughts marked. */
export function MomentsFigure({ className }: FigureProps) {
  return (
    <Svg
      className={className}
      label="A transcript with two complete passages marked as moments"
    >
      <rect width="320" height="240" rx="16" fill={SURFACE} />
      {[78, 150].map((y) => (
        <rect
          key={y}
          x="26"
          y={y - 10}
          width="268"
          height="52"
          rx="12"
          fill={VIOLET_TINT}
          stroke={VIOLET}
          strokeWidth="1.5"
        />
      ))}
      <Bars x={44} y={34} widths={[190, 140]} />
      <Bars x={44} y={78} widths={[214, 170]} fill={VIOLET} />
      <Bars x={44} y={118} widths={[228, 96]} />
      <Bars x={44} y={150} widths={[200, 236]} fill={VIOLET} />
      <Bars x={44} y={198} widths={[120]} />
      {[78, 150].map((y) => (
        <circle key={y} cx="268" cy={y + 16} r="9" fill={VIOLET} />
      ))}
      {[78, 150].map((y) => (
        <path
          key={y}
          d={`M263.5 ${y + 16}l3 3 5.5-6`}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}

/** One source, several clips of different lengths. */
export function ClipsFigure({ className }: FigureProps) {
  const segments = [
    { x: 38, w: 30, h: 52 },
    { x: 92, w: 20, h: 34 },
    { x: 136, w: 42, h: 76 },
    { x: 202, w: 26, h: 46 },
    { x: 248, w: 34, h: 60 },
  ];
  return (
    <Svg
      className={className}
      label="One long recording with five clips of different lengths cut from it"
    >
      <rect width="320" height="240" rx="16" fill={SURFACE} />
      <rect x="24" y="34" width="272" height="20" rx="10" fill={SURFACE_2} />
      {segments.map((segment) => (
        <rect
          key={segment.x}
          x={segment.x}
          y="34"
          width={segment.w}
          height="20"
          rx="5"
          fill={VIOLET}
        />
      ))}
      {segments.map((segment) => (
        <g key={segment.x}>
          <path
            d={`M${segment.x + segment.w / 2} 58v14`}
            stroke={LINE_STRONG}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <rect
            x={segment.x + segment.w / 2 - 13}
            y="76"
            width="26"
            height={segment.h}
            rx="6"
            fill="#ffffff"
            stroke={LINE_STRONG}
          />
          <rect
            x={segment.x + segment.w / 2 - 8}
            y={76 + segment.h - 12}
            width="16"
            height="4"
            rx="2"
            fill={VIOLET}
          />
        </g>
      ))}
      <path d="M24 196h272" stroke={LINE_STRONG} strokeWidth="1.5" />
      <path d="M24 196v-6M296 196v-6" stroke={LINE_STRONG} strokeWidth="1.5" />
    </Svg>
  );
}

/** A captioned frame, with the two sidecar files beside it. */
export function CaptionsFigure({ className }: FigureProps) {
  return (
    <Svg
      className={className}
      label="A vertical clip with captions on the picture, and SRT and VTT files beside it"
    >
      <rect width="320" height="240" rx="16" fill={SURFACE} />
      <rect x="34" y="20" width="110" height="200" rx="14" fill={NIGHT} />
      <Person cx={89} cy={84} r={22} fill="#3b4057" />
      <rect x="52" y="150" width="54" height="16" rx="5" fill={VIOLET} />
      <rect x="52" y="172" width="38" height="10" rx="5" fill="#ffffff" />
      <rect x="94" y="172" width="30" height="10" rx="5" fill="#ffffff" />
      {["SRT", "VTT"].map((label, index) => (
        <g key={label}>
          <rect
            x="176"
            y={72 + index * 56}
            width="112"
            height="42"
            rx="10"
            fill="#ffffff"
            stroke={LINE_STRONG}
          />
          <text
            x="192"
            y={99 + index * 56}
            fontSize="17"
            fontWeight="700"
            fill={INK}
          >
            {label}
          </text>
          <path
            d={`M264 ${86 + index * 56}v14m-5-5 5 5 5-5`}
            fill="none"
            stroke={VIOLET}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </Svg>
  );
}

/** A wide frame, the crop that follows the speaker, and the vertical result. */
export function ReframeFigure({ className }: FigureProps) {
  return (
    <Svg
      className={className}
      label="A wide frame with a vertical crop around the speaker, and the vertical clip it becomes"
    >
      <rect width="320" height="240" rx="16" fill={SURFACE} />
      <rect x="16" y="74" width="168" height="94" rx="10" fill="#ffffff" stroke={LINE_STRONG} />
      <Person cx={150} cy={112} r={11} fill={SURFACE_2} />
      <Person cx={66} cy={108} r={13} />
      <rect
        x="40"
        y="74"
        width="53"
        height="94"
        rx="6"
        fill={VIOLET_LIGHT}
        fillOpacity="0.7"
        stroke={VIOLET}
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      <path
        d="M194 121h28m-8-7 8 7-8 7"
        fill="none"
        stroke={VIOLET}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="232" y="52" width="72" height="138" rx="12" fill="#ffffff" stroke={LINE_STRONG} />
      <Person cx={268} cy={104} r={17} />
      <rect x="248" y="156" width="40" height="6" rx="3" fill={INK} />
      <rect x="256" y="166" width="24" height="6" rx="3" fill={VIOLET} />
    </Svg>
  );
}

/** The four export frames, drawn to scale. */
export function AspectFigure({ className }: FigureProps) {
  const frames = [
    { label: "9:16", w: 62, h: 110 },
    { label: "4:5", w: 62, h: 78 },
    { label: "1:1", w: 68, h: 68 },
    { label: "16:9", w: 89, h: 50 },
  ];
  let x = 5;
  return (
    <Svg
      className={className}
      height={200}
      label="The four export frames drawn to scale: 9:16, 4:5, 1:1 and 16:9"
    >
      <rect width="320" height="200" rx="16" fill={SURFACE} />
      {frames.map((frame) => {
        const left = x;
        x += frame.w + 10;
        return (
          <g key={frame.label}>
            <rect
              x={left}
              y={(200 - frame.h) / 2}
              width={frame.w}
              height={frame.h}
              rx="8"
              fill="#ffffff"
              stroke={VIOLET}
              strokeWidth="1.5"
            />
            <text
              x={left + frame.w / 2}
              y={104}
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill={INK}
            >
              {frame.label}
            </text>
          </g>
        );
      })}
    </Svg>
  );
}

/** A clip and the four files that come with it. */
export function ExportsFigure({ className }: FigureProps) {
  const files = ["MP4", "Poster", "SRT", "VTT"];
  return (
    <Svg
      className={className}
      label="A finished clip with its MP4, poster image, SRT and VTT files"
    >
      <rect width="320" height="240" rx="16" fill={SURFACE} />
      <rect x="26" y="22" width="96" height="196" rx="14" fill={NIGHT} />
      <Person cx={74} cy={86} r={20} fill="#3b4057" />
      <rect x="42" y="150" width="64" height="10" rx="5" fill="#ffffff" />
      <rect x="54" y="166" width="40" height="10" rx="5" fill={VIOLET} />
      {files.map((file, index) => (
        <g key={file}>
          <rect
            x="148"
            y={28 + index * 48}
            width="146"
            height="38"
            rx="10"
            fill="#ffffff"
            stroke={LINE_STRONG}
          />
          <text
            x="164"
            y={52 + index * 48}
            fontSize="15"
            fontWeight="600"
            fill={INK}
          >
            {file}
          </text>
          <path
            d={`M270 ${39 + index * 48}v14m-5-5 5 5 5-5`}
            fill="none"
            stroke={VIOLET}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </Svg>
  );
}

export const EXPERIENCE_FIGURES = {
  moments: MomentsFigure,
  clips: ClipsFigure,
  captions: CaptionsFigure,
  reframe: ReframeFigure,
  aspect: AspectFigure,
  exports: ExportsFigure,
} as const;

/** The figure for one capability id, falling back to the exports drawing. */
export function ExperienceFigure({ id, className }: { id: string; className?: string }) {
  const Art = EXPERIENCE_FIGURES[id as keyof typeof EXPERIENCE_FIGURES] ?? ExportsFigure;
  return <Art className={className} />;
}

/* ------------------------------------------------------------------ */
/* Shared small parts                                                  */
/* ------------------------------------------------------------------ */

export const FIGURE_COLOURS = {
  ink: INK,
  muted: MUTED,
  line: LINE,
  lineStrong: LINE_STRONG,
  surface: SURFACE,
  surface2: SURFACE_2,
  violet: VIOLET,
  violetLight: VIOLET_LIGHT,
  violetTint: VIOLET_TINT,
  figure: FIGURE,
  night: NIGHT,
} as const;

export { Person, Bars };
