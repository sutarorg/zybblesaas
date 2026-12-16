import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FIGURE_COLOURS as C } from "./figures";

/**
 * The figure for the tools hub: three calculators, drawn as what they are —
 * a slider, a clock and a crop. No numbers, no results.
 */

function Svg({
  children,
  label,
  className,
  height = 240,
}: {
  children: ReactNode;
  label: string;
  className?: string;
  height?: number;
}) {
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

const CARDS = [16, 116, 216];

export function ToolsFigure({ className }: { className?: string }) {
  return (
    <Svg
      className={className}
      label="Three calculators: a slider, a clock and a frame with a vertical crop"
    >
      <rect width="320" height="240" rx="16" fill={C.surface} />
      {CARDS.map((x) => (
        <g key={x}>
          <rect x={x} y="40" width="88" height="160" rx="12" fill="#ffffff" stroke={C.line} />
          <rect x={x + 14} y="172" width="44" height="5" rx="2.5" fill={C.figure} />
        </g>
      ))}

      {/* A slider: two tracks with a knob on each. */}
      {[
        { y: 80, at: 44 },
        { y: 124, at: 22 },
      ].map((track) => (
        <g key={track.y}>
          <rect x="30" y={track.y - 14} width="28" height="4" rx="2" fill={C.figure} />
          <rect x="30" y={track.y} width="60" height="4" rx="2" fill={C.surface2} />
          <rect x="30" y={track.y} width={track.at} height="4" rx="2" fill={C.violet} />
          <circle cx={30 + track.at} cy={track.y + 2} r="6" fill="#ffffff" stroke={C.violet} strokeWidth="2" />
        </g>
      ))}

      {/* A clock: one hand in grey, the other in violet. */}
      <circle cx="160" cy="104" r="32" fill="#ffffff" stroke={C.lineStrong} strokeWidth="1.5" />
      <path d="M160 78v6M160 124v6M134 104h6M180 104h6" stroke={C.lineStrong} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M160 104V86" stroke={C.muted} strokeWidth="2" strokeLinecap="round" />
      <path d="M160 104l14 10" stroke={C.violet} strokeWidth="2" strokeLinecap="round" />
      <circle cx="160" cy="104" r="2.5" fill={C.violet} />

      {/* A crop: a wide frame with the vertical cut marked. */}
      <rect x="228" y="84" width="64" height="40" rx="4" fill={C.surface2} />
      <rect
        x="250"
        y="84"
        width="20"
        height="40"
        rx="3"
        fill={C.violetLight}
        stroke={C.violet}
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
    </Svg>
  );
}
