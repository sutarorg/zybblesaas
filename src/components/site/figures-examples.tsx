import { cn } from "@/lib/cn";
import { FIGURE_COLOURS as C, Person } from "./figures";

/** Figures for /examples. */

function Svg({
  children,
  label,
  className,
  height,
}: {
  children: React.ReactNode;
  label: string;
  className?: string;
  height: number;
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

/** The four parts of a clip, marked on a frame. */
export function ClipAnatomyFigure({ className }: { className?: string }) {
  const marks = [
    { x: 84, y: 34, n: 1 },
    { x: 196, y: 92, n: 2 },
    { x: 84, y: 164, n: 3 },
    { x: 196, y: 214, n: 4 },
  ];
  return (
    <Svg
      className={className}
      height={240}
      label="A vertical clip with four numbered parts: the first second, the speaker, the captions and the last line"
    >
      <rect width="320" height="240" rx="16" fill={C.surface} />
      <rect x="98" y="10" width="124" height="220" rx="16" fill={C.night} />
      <Person cx={160} cy={78} r={24} fill="#3b4057" />
      <rect x="114" y="150" width="92" height="12" rx="6" fill="#ffffff" />
      <rect x="126" y="168" width="68" height="12" rx="6" fill={C.violet} />
      <path d="M98 204h124" stroke="#3b4057" strokeWidth="2" />
      {marks.map((mark) => (
        <g key={mark.n}>
          <circle cx={mark.x} cy={mark.y} r="12" fill={C.violet} />
          <text
            x={mark.x}
            y={mark.y + 4.5}
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#ffffff"
          >
            {mark.n}
          </text>
        </g>
      ))}
    </Svg>
  );
}

/** One wide source, and the three reframing modes on it. */
export function ReframeModesFigure({ className }: { className?: string }) {
  const frames = [
    { x: 40, label: "Auto" },
    { x: 129, label: "Centre" },
    { x: 218, label: "None" },
  ];
  return (
    <Svg
      className={className}
      height={284}
      label="A wide recording with a speaker on the left, and the three reframing modes below it: auto follows the speaker, centre crops the middle, none keeps the whole frame"
    >
      <defs>
        <clipPath id="reframe-centre">
          <rect x="129" y="150" width="62" height="110" rx="10" />
        </clipPath>
        <clipPath id="reframe-auto">
          <rect x="40" y="150" width="62" height="110" rx="10" />
        </clipPath>
      </defs>
      <rect width="320" height="284" rx="16" fill={C.surface} />
      {/* the source */}
      <rect x="60" y="16" width="200" height="112" rx="10" fill="#ffffff" stroke={C.lineStrong} />
      <Person cx={112} cy={62} r={14} />
      <Person cx={214} cy={66} r={12} fill={C.surface2} />
      <rect x="60" y="16" width="200" height="112" rx="10" fill="none" stroke={C.lineStrong} />
      <path d="M160 134v8" stroke={C.lineStrong} strokeWidth="1.5" />
      <path d="M71 142v4M160 142v4M249 142v4" stroke={C.lineStrong} strokeWidth="1.5" />

      {/* auto: the crop follows the speaker */}
      <rect x="40" y="150" width="62" height="110" rx="10" fill="#ffffff" stroke={C.lineStrong} />
      <g clipPath="url(#reframe-auto)">
        <Person cx={71} cy={196} r={17} />
      </g>

      {/* centre: the crop stays on the middle */}
      <rect x="129" y="150" width="62" height="110" rx="10" fill="#ffffff" stroke={C.lineStrong} />
      <g clipPath="url(#reframe-centre)">
        <Person cx={126} cy={198} r={17} />
      </g>

      {/* none: the whole frame, over a blurred copy */}
      <rect x="218" y="150" width="62" height="110" rx="10" fill={C.surface2} stroke={C.lineStrong} />
      <rect x="222" y="154" width="54" height="26" rx="6" fill={C.lineStrong} opacity="0.6" />
      <rect x="222" y="230" width="54" height="26" rx="6" fill={C.lineStrong} opacity="0.6" />
      <rect x="222" y="188" width="54" height="34" rx="4" fill="#ffffff" />
      <Person cx={237} cy={200} r={4.5} />
      <Person cx={263} cy={201} r={4} fill={C.surface2} />

      {frames.map((frame) => (
        <text
          key={frame.label}
          x={frame.x + 31}
          y="278"
          textAnchor="middle"
          fontSize="14"
          fontWeight="600"
          fill={C.ink}
        >
          {frame.label}
        </text>
      ))}
    </Svg>
  );
}
