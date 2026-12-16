import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FIGURE_COLOURS as C, Person } from "./figures";

/**
 * The figure for the blog hub: a page of notes with one passage marked, and
 * the clip that passage becomes. No numbers, no results.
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

export function ArticleFigure({ className }: { className?: string }) {
  const lines = [70, 82, 94];
  const marked = [114, 126, 138];

  return (
    <Svg
      className={className}
      label="A page of notes with one passage marked, and the short clip it becomes"
    >
      <rect width="320" height="240" rx="16" fill={C.surface} />

      {/* the page */}
      <rect x="20" y="24" width="168" height="192" rx="12" fill="#ffffff" stroke={C.line} />
      <rect x="36" y="44" width="96" height="10" rx="5" fill={C.ink} />
      {lines.map((y, index) => (
        <rect
          key={y}
          x="36"
          y={y}
          width={[132, 116, 84][index]}
          height="6"
          rx="3"
          fill={C.lineStrong}
        />
      ))}
      <rect
        x="30"
        y="106"
        width="148"
        height="44"
        rx="8"
        fill={C.violetTint}
        stroke={C.violet}
        strokeWidth="1.5"
      />
      {marked.map((y, index) => (
        <rect
          key={y}
          x="36"
          y={y}
          width={[132, 120, 68][index]}
          height="6"
          rx="3"
          fill={C.violet}
        />
      ))}
      {[162, 174, 186].map((y, index) => (
        <rect
          key={y}
          x="36"
          y={y}
          width={[124, 136, 60][index]}
          height="6"
          rx="3"
          fill={C.lineStrong}
        />
      ))}

      {/* the passage becomes a clip */}
      <path
        d="M188 128h14m-6-6 6 6-6 6"
        fill="none"
        stroke={C.violet}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="214" y="40" width="86" height="160" rx="14" fill={C.night} />
      <Person cx={257} cy={96} r={18} fill="#3b4057" />
      <rect x="232" y="150" width="50" height="8" rx="4" fill="#ffffff" />
      <rect x="242" y="164" width="30" height="8" rx="4" fill={C.violet} />
    </Svg>
  );
}
