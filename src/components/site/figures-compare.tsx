import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FIGURE_COLOURS as C } from "./figures";

/**
 * Figures for the comparison pages. Neither carries a number or a verdict:
 * one shows the shape of the nine-column table, the other two plan tables
 * whose rows line up.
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

/** Nine columns of facts, the row labels pinned on the left. */
export function ColumnsFigure({ className }: { className?: string }) {
  const columns = Array.from({ length: 9 }, (_, index) => 84 + index * 24);
  const rows = [69, 97, 125, 153, 181, 209];
  // A fixed pattern, so the cells look read rather than generated.
  const width = (row: number, column: number) => 8 + ((row * 5 + column * 3) % 3) * 4;

  return (
    <Svg
      className={className}
      label="Nine tools in one table, with the row labels pinned on the left"
    >
      <rect width="320" height="240" rx="16" fill={C.surface} />
      <rect x="16" y="22" width="288" height="196" rx="12" fill="#ffffff" stroke={C.line} />
      <rect x="80" y="22.75" width="28" height="194.5" fill={C.violetTint} />
      <path d="M76 22v196" stroke={C.lineStrong} strokeWidth="1.5" />
      <path d="M16 58h288" stroke={C.line} />
      {rows.slice(0, -1).map((y) => (
        <path key={y} d={`M16 ${y + 17}h288`} stroke={C.line} />
      ))}
      <rect x="28" y="38" width="34" height="8" rx="4" fill={C.muted} />
      {columns.map((x, index) => (
        <rect
          key={x}
          x={x}
          y="38"
          width="20"
          height="8"
          rx="4"
          fill={index === 0 ? C.violet : C.figure}
        />
      ))}
      {rows.map((y, row) => (
        <g key={y}>
          <rect x="28" y={y} width="34" height="6" rx="3" fill={C.muted} fillOpacity="0.55" />
          {columns.map((x, column) => (
            <rect
              key={x}
              x={x + (20 - width(row, column)) / 2}
              y={y}
              width={width(row, column)}
              height="6"
              rx="3"
              fill={column === 0 ? C.violet : C.lineStrong}
            />
          ))}
        </g>
      ))}
    </Svg>
  );
}

/** Two plan tables with the same rows, side by side. */
export function SideBySideFigure({ className }: { className?: string }) {
  const cards = [
    { x: 16, accent: false },
    { x: 168, accent: true },
  ];
  const rows = [62, 92, 122, 152, 182];

  return (
    <Svg
      className={className}
      label="Two plan tables with the same rows, side by side"
    >
      <rect width="320" height="240" rx="16" fill={C.surface} />
      {cards.map((card) => (
        <g key={card.x}>
          <rect
            x={card.x}
            y="24"
            width="136"
            height="192"
            rx="12"
            fill="#ffffff"
            stroke={card.accent ? C.violet : C.line}
            strokeWidth={card.accent ? "1.5" : "1"}
          />
          <rect
            x={card.x + 12}
            y="38"
            width="56"
            height="10"
            rx="5"
            fill={card.accent ? C.violet : C.figure}
          />
          <path d={`M${card.x} 62h136`} stroke={C.line} />
          {rows.map((y, row) => (
            <g key={y}>
              <rect x={card.x + 12} y={y + 9} width="36" height="5" rx="2.5" fill={C.muted} fillOpacity="0.55" />
              <rect
                x={card.x + 12}
                y={y + 19}
                width={72 + ((row * 2 + (card.accent ? 1 : 0)) % 3) * 12}
                height="5"
                rx="2.5"
                fill={C.lineStrong}
              />
            </g>
          ))}
        </g>
      ))}
      {/* The rows line up across the gap. */}
      {rows.map((y) => (
        <path
          key={y}
          d={`M152 ${y + 21.5}h16`}
          stroke={C.lineStrong}
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      ))}
    </Svg>
  );
}
