import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Illustrations for the public pages.
 *
 * One flat style, drawn from the brand tokens: grey tiles, white cards, ink
 * line work and a single violet accent. Every drawing is a plain inline SVG
 * so it scales with the root font size, ships no image request, and stays
 * crisp on any display.
 *
 * Each illustration is `aria-hidden` by default because it sits beside copy
 * that already says the same thing. Pass `label` when a drawing carries
 * information the text does not.
 */

const C = {
  ink: "#101013",
  body: "#484851",
  muted: "#707078",
  line: "#e6e6e8",
  lineStrong: "#d6d6db",
  surface: "#f4f4f5",
  surface2: "#ececef",
  white: "#ffffff",
  violet: "#6745f5",
  violetLight: "#eee9ff",
  violetTint: "#f4f1ff",
  highlight: "#ded8f5",
  success: "#16a34a",
};

type Props = {
  className?: string;
  label?: string;
};

/**
 * Rounds a computed coordinate to two decimals.
 *
 * Server and browser can disagree in the last digits of a transcendental
 * function's result, and React treats that as a hydration mismatch. Rounding
 * makes both sides render the same string.
 */
const r = (value: number) => Math.round(value * 100) / 100;

function Svg({
  children,
  className,
  label,
  viewBox = "0 0 480 340",
}: Props & { children: ReactNode; viewBox?: string }) {
  return (
    <svg
      viewBox={viewBox}
      className={cn("h-auto w-full", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {label ? <title>{label}</title> : null}
      {children}
    </svg>
  );
}

/* ------------------------------------------------------------- pieces ---- */

/** A person, drawn as a head and shoulders. */
function Person({
  cx,
  cy,
  scale = 1,
  fill = C.lineStrong,
}: {
  cx: number;
  cy: number;
  scale?: number;
  fill?: string;
}) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <circle r="11" fill={fill} />
      <path d="M-22 34c0-13 10-20 22-20s22 7 22 20z" fill={fill} />
    </g>
  );
}

/** Two caption lines, optionally with one highlighted word. */
function CaptionLines({
  x,
  y,
  width,
  highlight = false,
  fill = C.lineStrong,
}: {
  x: number;
  y: number;
  width: number;
  highlight?: boolean;
  fill?: string;
}) {
  const word = Math.min(34, width * 0.34);
  return (
    <g>
      <rect x={x} y={y} width={width} height="7" rx="3.5" fill={fill} />
      <rect x={x} y={y + 12} width={word} height="7" rx="3.5" fill={highlight ? C.violet : fill} />
      <rect x={x + word + 5} y={y + 12} width={Math.max(10, width - word - 5)} height="7" rx="3.5" fill={fill} />
    </g>
  );
}

/** A deterministic waveform. */
function Wave({
  x,
  y,
  width,
  height,
  bars,
  fill = C.lineStrong,
  seed = 1,
  accent,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  bars: number;
  fill?: string;
  seed?: number;
  /** Bar indices drawn in the accent colour. */
  accent?: (index: number) => boolean;
}) {
  const gap = r(width / bars);
  const barWidth = r(Math.max(2, gap * 0.55));
  return (
    <g>
      {Array.from({ length: bars }, (_, index) => {
        const n = Math.sin(index * 12.9898 + seed * 78.233) * 43758.5453;
        const random = n - Math.floor(n);
        const barHeight = r(Math.max(4, height * (0.22 + random * 0.78)));
        return (
          <rect
            key={index}
            x={r(x + index * gap + (gap - barWidth) / 2)}
            y={r(y + (height - barHeight) / 2)}
            width={r(barWidth)}
            height={barHeight}
            rx={r(barWidth / 2)}
            fill={accent?.(index) ? C.violet : fill}
          />
        );
      })}
    </g>
  );
}

/** A vertical clip card. */
function ClipCard({
  x,
  y,
  width = 104,
  height = 184,
  person = true,
  highlight = false,
}: {
  x: number;
  y: number;
  width?: number;
  height?: number;
  person?: boolean;
  highlight?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx="14" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x={x + 8} y={y + 8} width={width - 16} height={height - 16} rx="9" fill={C.violetTint} />
      {person ? (
        <Person cx={x + width / 2} cy={y + height * 0.42} scale={width / 104} fill={C.highlight} />
      ) : null}
      <CaptionLines
        x={x + 18}
        y={y + height - 44}
        width={width - 36}
        highlight={highlight}
        fill={C.lineStrong}
      />
    </g>
  );
}

/* ------------------------------------------------------------ drawings ---- */

/** One long recording becoming three clips. */
export function TimelineCutIllustration(props: Props) {
  const cards = [
    { x: 38, seg: 0 },
    { x: 188, seg: 1 },
    { x: 338, seg: 2 },
  ];
  const segments = [
    { x: 30, width: 96 },
    { x: 168, width: 132 },
    { x: 352, width: 98 },
  ];

  return (
    <Svg {...props}>
      {cards.map((card, index) => (
        <g key={card.x}>
          <path
            d={`M${card.x + 52} 196v28`}
            stroke={C.violet}
            strokeWidth="1.5"
            strokeDasharray="3 5"
            strokeLinecap="round"
          />
          <ClipCard x={card.x} y={12} highlight={index === 1} />
        </g>
      ))}

      <rect x="16" y="226" width="448" height="84" rx="16" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <Wave x={30} y={240} width={420} height={56} bars={70} seed={3} />
      {segments.map((segment) => (
        <g key={segment.x}>
          <rect
            x={segment.x}
            y={234}
            width={segment.width}
            height={68}
            rx="10"
            fill={C.violet}
            fillOpacity="0.1"
            stroke={C.violet}
            strokeWidth="1.5"
          />
          <Wave
            x={segment.x + 6}
            y={240}
            width={segment.width - 12}
            height={56}
            bars={Math.round((segment.width - 12) / 6)}
            seed={segment.x}
            accent={() => true}
          />
        </g>
      ))}
      <circle cx="30" cy="310" r="3" fill={C.lineStrong} />
      <rect x="38" y="308" width="60" height="4" rx="2" fill={C.line} />
      <rect x="404" y="308" width="46" height="4" rx="2" fill={C.line} />
    </Svg>
  );
}

/** The five stages a recording passes through. */
export function PipelineIllustration(props: Props) {
  const nodes = [
    { x: 52, label: "Upload" },
    { x: 146, label: "Transcribe" },
    { x: 240, label: "Find moments" },
    { x: 334, label: "Cut & caption" },
    { x: 428, label: "Download" },
  ];

  return (
    <Svg {...props}>
      <path d="M52 104H428" stroke={C.line} strokeWidth="3" strokeLinecap="round" />
      <path d="M52 104H240" stroke={C.violet} strokeWidth="3" strokeLinecap="round" />

      {nodes.map((node, index) => {
        const done = index <= 2;
        return (
          <g key={node.x}>
            <circle
              cx={node.x}
              cy={104}
              r="30"
              fill={done ? C.white : C.surface}
              stroke={done ? C.violet : C.lineStrong}
              strokeWidth="2"
            />
            {index === 0 ? (
              <path d={`M${node.x} 92v18m-7-7 7 7 7-7`} stroke={C.violet} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ) : null}
            {index === 1 ? (
              <g>
                {[0, 1, 2, 3, 4].map((bar) => (
                  <rect
                    key={bar}
                    x={node.x - 12 + bar * 5.5}
                    y={104 - [8, 14, 5, 12, 7][bar]}
                    width="3"
                    height={[16, 28, 10, 24, 14][bar]}
                    rx="1.5"
                    fill={C.violet}
                  />
                ))}
              </g>
            ) : null}
            {index === 2 ? (
              <path
                d={`M${node.x} 91l3.2 7.6 7.6 3.2-7.6 3.2-3.2 7.6-3.2-7.6-7.6-3.2 7.6-3.2z`}
                fill={C.violet}
              />
            ) : null}
            {index === 3 ? (
              <path
                d={`M${node.x - 11} 97v-5h5M${node.x + 11} 111v5h-5`}
                stroke={C.body}
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            {index === 4 ? (
              <path d={`M${node.x} 116V98m-7 7 7-7 7 7`} stroke={C.body} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ) : null}
            <text
              x={node.x}
              y={156}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="500"
              fill={done ? C.ink : C.muted}
            >
              {node.label}
            </text>
          </g>
        );
      })}

      <rect x="16" y="188" width="448" height="128" rx="16" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      {[0, 1, 2, 3].map((index) => (
        <g key={index}>
          <rect
            x={40 + index * 104}
            y={204}
            width="88"
            height="96"
            rx="10"
            fill={index === 1 ? C.violetTint : C.surface}
            stroke={index === 1 ? C.violet : C.line}
            strokeWidth="1.5"
          />
          <Person cx={84 + index * 104} cy={240} scale={0.8} fill={index === 1 ? C.highlight : C.lineStrong} />
          <rect x={52 + index * 104} y={272} width={64} height="5" rx="2.5" fill={C.lineStrong} />
          <rect x={52 + index * 104} y={282} width={40} height="5" rx="2.5" fill={index === 1 ? C.violet : C.lineStrong} />
        </g>
      ))}
    </Svg>
  );
}

/** A landscape frame cropped to a vertical one. */
export function ReframeIllustration(props: Props) {
  return (
    <Svg {...props}>
      <rect x="18" y="62" width="262" height="148" rx="14" fill={C.surface2} stroke={C.line} strokeWidth="1.5" />
      <Person cx={150} cy={126} scale={1.5} fill={C.lineStrong} />
      <rect
        x={112}
        y={62}
        width={84}
        height={148}
        rx="10"
        fill={C.violet}
        fillOpacity="0.08"
        stroke={C.violet}
        strokeWidth="2.5"
        strokeDasharray="7 6"
      />
      <text x="30" y="52" fontSize="11.5" fontWeight="500" fill={C.muted}>
        Source · 16:9
      </text>
      <text x="116" y="232" fontSize="11.5" fontWeight="600" fill={C.violet}>
        9:16 crop
      </text>

      <path d="M292 136h46m-9-8 9 8-9 8" stroke={C.body} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="350" y="38" width="108" height="196" rx="18" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="358" y="46" width="92" height="180" rx="12" fill={C.violetTint} />
      <Person cx={404} cy={120} scale={1.25} fill={C.highlight} />
      <CaptionLines x={370} y={188} width={68} highlight fill={C.lineStrong} />
      <text x="404" y="258" textAnchor="middle" fontSize="11.5" fontWeight="500" fill={C.muted}>
        Clip · 9:16
      </text>

      <rect x="18" y="268" width="262" height="44" rx="12" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <circle cx="40" cy="290" r="9" fill={C.violetLight} />
      <path d="M36 290h8m-4-4v8" stroke={C.violet} strokeWidth="1.8" strokeLinecap="round" />
      <rect x="58" y="282" width="120" height="6" rx="3" fill={C.lineStrong} />
      <rect x="58" y="294" width="84" height="5" rx="2.5" fill={C.line} />
    </Svg>
  );
}

/** Burned-in captions plus the sidecar files. */
export function CaptionsIllustration(props: Props) {
  return (
    <Svg {...props}>
      <rect x="58" y="22" width="150" height="296" rx="24" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="68" y="32" width="130" height="276" rx="16" fill={C.violetTint} />
      <Person cx={133} cy={128} scale={1.7} fill={C.highlight} />

      <rect x="80" y="196" width="106" height="66" rx="12" fill={C.white} />
      <rect x="90" y="208" width="86" height="9" rx="4.5" fill={C.ink} />
      <rect x="90" y="224" width="34" height="9" rx="4.5" fill={C.violet} />
      <rect x="129" y="224" width="47" height="9" rx="4.5" fill={C.ink} />
      <rect x="90" y="240" width="60" height="9" rx="4.5" fill={C.ink} />

      {[
        { x: 250, y: 56, label: "SRT", lines: 4 },
        { x: 250, y: 176, label: "VTT", lines: 3 },
      ].map((file) => (
        <g key={file.label}>
          <rect x={file.x} y={file.y} width="170" height="104" rx="14" fill={C.white} stroke={C.line} strokeWidth="1.5" />
          <rect x={file.x + 16} y={file.y + 16} width="44" height="22" rx="7" fill={C.violetLight} />
          <text x={file.x + 38} y={file.y + 31} textAnchor="middle" fontSize="11" fontWeight="700" fill={C.violet}>
            {file.label}
          </text>
          {Array.from({ length: file.lines }, (_, index) => (
            <rect
              key={index}
              x={file.x + 16}
              y={file.y + 50 + index * 12}
              width={[138, 110, 124, 90][index]}
              height="5"
              rx="2.5"
              fill={index === 0 ? C.lineStrong : C.line}
            />
          ))}
        </g>
      ))}

      <path d="M214 150h22" stroke={C.body} strokeWidth="2" strokeLinecap="round" strokeDasharray="2 6" />
    </Svg>
  );
}

/** Speech, with the moments that stand out marked. */
export function WaveformIllustration(props: Props) {
  const moments = [
    { x: 74, width: 92 },
    { x: 214, width: 120 },
    { x: 372, width: 66 },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="16" y="40" width="448" height="220" rx="18" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <Wave x={34} y={76} width={412} height={148} bars={64} seed={11} />
      {moments.map((moment, index) => (
        <g key={moment.x}>
          <rect
            x={moment.x}
            y={60}
            width={moment.width}
            height={180}
            rx="12"
            fill={C.violet}
            fillOpacity="0.08"
            stroke={C.violet}
            strokeWidth="1.5"
          />
          <Wave
            x={moment.x + 8}
            y={76}
            width={moment.width - 16}
            height={148}
            bars={Math.round((moment.width - 16) / 7)}
            seed={index + 20}
            accent={() => true}
          />
          <rect x={moment.x + moment.width / 2 - 22} y={38} width="44" height="18" rx="9" fill={C.violet} />
          <text x={moment.x + moment.width / 2} y={51} textAnchor="middle" fontSize="10" fontWeight="700" fill={C.white}>
            {`Clip ${index + 1}`}
          </text>
        </g>
      ))}
    </Svg>
  );
}

/** One credit for each started minute of source. */
export function CreditsIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <circle cx="132" cy="138" r="92" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <circle
        cx="132"
        cy="138"
        r="76"
        fill="none"
        stroke={C.surface2}
        strokeWidth="12"
      />
      <path
        d="M132 62a76 76 0 0 1 76 76"
        fill="none"
        stroke={C.violet}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <text x="132" y="146" textAnchor="middle" fontSize="52" fontWeight="600" fill={C.ink}>
        1
      </text>
      <text x="132" y="172" textAnchor="middle" fontSize="13" fontWeight="500" fill={C.muted}>
        credit
      </text>

      {[0, 1, 2, 3, 4].map((index) => (
        <g key={index}>
          <ellipse cx="352" cy={196 - index * 22} rx="70" ry="18" fill={index === 4 ? C.violetLight : C.white} stroke={index === 4 ? C.violet : C.line} strokeWidth="1.5" />
        </g>
      ))}
      <text x="352" y="196" textAnchor="middle" fontSize="11" fontWeight="600" fill={C.violet}>
        = 1 min
      </text>

      <rect x="262" y="46" width="180" height="58" rx="14" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      {Array.from({ length: 10 }, (_, index) => (
        <rect
          key={index}
          x={278 + index * 15}
          y={64}
          width="10"
          height="22"
          rx="3"
          fill={index < 6 ? C.violet : C.surface2}
        />
      ))}
    </Svg>
  );
}

/** One subject, four frames. */
export function DevicesIllustration(props: Props) {
  const frames = [
    { x: 22, y: 84, width: 196, height: 110, label: "16:9", scale: 1.15 },
    { x: 244, y: 64, width: 116, height: 146, label: "4:5", scale: 1.05 },
    { x: 386, y: 40, width: 76, height: 194, label: "9:16", scale: 0.85 },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      {frames.map((frame, index) => (
        <g key={frame.label}>
          <rect x={frame.x} y={frame.y} width={frame.width} height={frame.height} rx="12" fill={C.white} stroke={C.line} strokeWidth="1.5" />
          <rect x={frame.x + 7} y={frame.y + 7} width={frame.width - 14} height={frame.height - 14} rx="7" fill={index === 2 ? C.violetTint : C.surface} />
          <Person cx={frame.x + frame.width / 2} cy={frame.y + frame.height * 0.44} scale={frame.scale} fill={index === 2 ? C.highlight : C.lineStrong} />
          <rect
            x={frame.x + frame.width * 0.2}
            y={frame.y + frame.height - 24}
            width={frame.width * 0.6}
            height="6"
            rx="3"
            fill={index === 2 ? C.violet : C.lineStrong}
          />
          <text x={frame.x + frame.width / 2} y={frame.y + frame.height + 24} textAnchor="middle" fontSize="12" fontWeight="600" fill={C.body}>
            {frame.label}
          </text>
        </g>
      ))}
    </Svg>
  );
}

/** A conversation, answered by a person. */
export function SupportIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="34" y="34" width="300" height="92" rx="20" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <path d="M64 126l-14 22 30-22z" fill={C.white} stroke={C.line} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="58" y="60" width="200" height="8" rx="4" fill={C.lineStrong} />
      <rect x="58" y="80" width="150" height="8" rx="4" fill={C.line} />

      <rect x="146" y="150" width="300" height="96" rx="20" fill={C.violet} />
      <path d="M416 246l14 22-30-22z" fill={C.violet} />
      <rect x="170" y="176" width="220" height="8" rx="4" fill={C.white} />
      <rect x="170" y="196" width="176" height="8" rx="4" fill={C.white} fillOpacity="0.6" />
      <rect x="170" y="216" width="96" height="8" rx="4" fill={C.white} fillOpacity="0.6" />

      <circle cx="92" cy="206" r="26" fill={C.violetLight} />
      <Person cx={92} cy={198} scale={0.7} fill={C.violet} />
      <circle cx="404" cy="70" r="30" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <path d="M392 70l9 9 16-18" stroke={C.success} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** A policy document with a seal. */
export function DocumentIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 320">
      <rect x="96" y="20" width="248" height="280" rx="16" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <path d="M300 20h28a16 16 0 0 1 16 16v40l-44-16z" fill={C.violet} />
      <rect x="122" y="54" width="120" height="12" rx="6" fill={C.ink} />
      {[0, 1, 2, 3, 4, 5, 6].map((index) => (
        <rect
          key={index}
          x={122}
          y={90 + index * 22}
          width={[196, 176, 196, 150, 196, 168, 120][index]}
          height="7"
          rx="3.5"
          fill={index === 3 ? C.highlight : C.line}
        />
      ))}
      <circle cx="306" cy="252" r="36" fill={C.violetLight} />
      <circle cx="306" cy="252" r="27" fill="none" stroke={C.violet} strokeWidth="1.5" strokeDasharray="3 4" />
      <path d="M294 252l9 9 16-18" stroke={C.violet} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="34" y="196" width="112" height="64" rx="14" fill={C.surface2} />
      <rect x="50" y="214" width="64" height="7" rx="3.5" fill={C.lineStrong} />
      <rect x="50" y="230" width="80" height="7" rx="3.5" fill={C.line} />
    </Svg>
  );
}

/** Two options weighed against each other. */
export function ScalesIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="216" y="60" width="48" height="176" rx="10" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="160" y="236" width="160" height="20" rx="10" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <path d="M96 92h288" stroke={C.body} strokeWidth="4" strokeLinecap="round" />
      <circle cx="240" cy="92" r="12" fill={C.violet} />

      {[
        { x: 96, label: "A", tone: C.surface2, ink: C.body, lift: 0 },
        { x: 384, label: "B", tone: C.violetLight, ink: C.violet, lift: 14 },
      ].map((pan) => (
        <g key={pan.label}>
          <path d={`M${pan.x} 92v${56 + pan.lift}`} stroke={C.body} strokeWidth="2" />
          <path
            d={`M${pan.x - 66} ${148 + pan.lift}h132a66 44 0 0 1-132 0z`}
            fill={C.white}
            stroke={C.line}
            strokeWidth="1.5"
          />
          <rect x={pan.x - 34} y={112 + pan.lift} width="68" height="40" rx="10" fill={pan.tone} />
          <text x={pan.x} y={138 + pan.lift} textAnchor="middle" fontSize="16" fontWeight="700" fill={pan.ink}>
            {pan.label}
          </text>
        </g>
      ))}
    </Svg>
  );
}

/** A route through a set of waypoints. */
export function CompassIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <circle cx="150" cy="150" r="104" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <circle cx="150" cy="150" r="86" fill="none" stroke={C.surface2} strokeWidth="10" />
      {Array.from({ length: 24 }, (_, index) => {
        const angle = (index / 24) * Math.PI * 2;
        const inner = index % 6 === 0 ? 70 : 76;
        return (
          <path
            key={index}
            d={`M${r(150 + Math.cos(angle) * inner)} ${r(150 + Math.sin(angle) * inner)}L${r(150 + Math.cos(angle) * 82)} ${r(150 + Math.sin(angle) * 82)}`}
            stroke={index % 6 === 0 ? C.body : C.lineStrong}
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}
      <path d="M150 150l34-44-18 56z" fill={C.violet} />
      <path d="M150 150l-34 44 18-56z" fill={C.lineStrong} />
      <circle cx="150" cy="150" r="7" fill={C.ink} />

      <path d="M268 196c40 0 34-60 76-60s34 44 70 44" stroke={C.violet} strokeWidth="2.5" fill="none" strokeDasharray="2 8" strokeLinecap="round" />
      {[
        { x: 268, y: 196 },
        { x: 344, y: 136 },
        { x: 414, y: 180 },
      ].map((point, index) => (
        <circle key={point.x} cx={point.x} cy={point.y} r={index === 2 ? 12 : 8} fill={index === 2 ? C.violet : C.white} stroke={C.violet} strokeWidth="2" />
      ))}
      <path d="M410 180l4 4 8-9" stroke={C.white} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Three lessons, each ticked off. */
export function LessonsIllustration(props: Props) {
  const rows = [
    { y: 46, width: 300, done: true },
    { y: 122, width: 240, done: true },
    { y: 198, width: 270, done: false },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <path d="M74 70v160" stroke={C.line} strokeWidth="3" strokeLinecap="round" />
      <path d="M74 70v76" stroke={C.violet} strokeWidth="3" strokeLinecap="round" />
      {rows.map((row, index) => (
        <g key={row.y}>
          <circle cx="74" cy={row.y + 24} r="18" fill={row.done ? C.violet : C.white} stroke={row.done ? C.violet : C.lineStrong} strokeWidth="2" />
          {row.done ? (
            <path d={`M66 ${row.y + 24}l6 6 11-12`} stroke={C.white} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <text x="74" y={row.y + 29} textAnchor="middle" fontSize="13" fontWeight="700" fill={C.muted}>
              {index + 1}
            </text>
          )}
          <rect x="112" y={row.y} width="330" height="56" rx="14" fill={C.white} stroke={C.line} strokeWidth="1.5" />
          <rect x="132" y={row.y + 16} width={row.width - 60} height="8" rx="4" fill={C.lineStrong} />
          <rect x="132" y={row.y + 32} width={row.width - 130} height="7" rx="3.5" fill={C.line} />
        </g>
      ))}
    </Svg>
  );
}

/** A question, asked and answered. */
export function QuestionIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="60" y="34" width="300" height="170" rx="26" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <path d="M110 204l-22 34 46-34z" fill={C.white} stroke={C.line} strokeWidth="1.5" strokeLinejoin="round" />
      <path
        d="M188 96a26 26 0 1 1 38 23c-8 6-16 11-16 23"
        stroke={C.violet}
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="210" cy="166" r="6" fill={C.violet} />

      <rect x="268" y="196" width="176" height="62" rx="18" fill={C.violet} />
      <path d="M420 258l14 20-30-20z" fill={C.violet} />
      <rect x="290" y="214" width="120" height="7" rx="3.5" fill={C.white} />
      <rect x="290" y="232" width="84" height="7" rx="3.5" fill={C.white} fillOpacity="0.6" />

      <circle cx="70" cy="236" r="22" fill={C.violetLight} />
      <Person cx={70} cy={230} scale={0.6} fill={C.violet} />
    </Svg>
  );
}

/** A microphone and the shape of a conversation. */
export function PodcastIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="16" y="30" width="448" height="240" rx="20" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="206" y="70" width="68" height="112" rx="34" fill={C.violetLight} stroke={C.violet} strokeWidth="2" />
      {[0, 1, 2, 3].map((index) => (
        <rect key={index} x={224 + index * 11} y={100 + (index % 2) * 6} width="5" height={40 - (index % 2) * 12} rx="2.5" fill={C.violet} />
      ))}
      <path d="M182 146a58 58 0 0 0 116 0" stroke={C.body} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M240 204v34m-30 0h60" stroke={C.body} strokeWidth="3" strokeLinecap="round" />

      <Wave x={48} y={96} width={120} height={100} bars={16} seed={5} />
      <Wave x={312} y={96} width={120} height={100} bars={16} seed={9} />
    </Svg>
  );
}

/** A webinar: a slide, a presenter and an audience. */
export function WebinarIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="40" y="28" width="300" height="184" rx="16" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="58" y="46" width="264" height="148" rx="10" fill={C.surface} />
      <rect x="76" y="64" width="130" height="12" rx="6" fill={C.ink} />
      <rect x="76" y="86" width="96" height="8" rx="4" fill={C.lineStrong} />
      {[36, 58, 46, 72, 64].map((height, index) => (
        <rect key={index} x={84 + index * 34} y={172 - height} width="20" height={height} rx="5" fill={index === 3 ? C.violet : C.highlight} />
      ))}

      <rect x="358" y="60" width="96" height="124" rx="14" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <Person cx={406} cy={108} scale={1.1} fill={C.highlight} />
      <rect x="374" y="150" width="64" height="7" rx="3.5" fill={C.lineStrong} />

      {Array.from({ length: 9 }, (_, index) => (
        <circle key={index} cx={70 + index * 42} cy={252} r="13" fill={index === 4 ? C.violet : C.surface2} />
      ))}
      <rect x="40" y="228" width="400" height="48" rx="24" fill="none" stroke={C.line} strokeWidth="1.5" />
    </Svg>
  );
}

/** A roster of clients, each with its own clips. */
export function AgencyIllustration(props: Props) {
  const tiles = [
    { x: 28, y: 34, active: false },
    { x: 172, y: 34, active: true },
    { x: 316, y: 34, active: false },
    { x: 28, y: 166, active: false },
    { x: 172, y: 166, active: false },
    { x: 316, y: 166, active: false },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      {tiles.map((tile, index) => (
        <g key={`${tile.x}-${tile.y}`}>
          <rect
            x={tile.x}
            y={tile.y}
            width="132"
            height="116"
            rx="16"
            fill={C.white}
            stroke={tile.active ? C.violet : C.line}
            strokeWidth={tile.active ? "2" : "1.5"}
          />
          <rect x={tile.x + 16} y={tile.y + 16} width="52" height="8" rx="4" fill={tile.active ? C.violet : C.lineStrong} />
          <rect x={tile.x + 16} y={tile.y + 36} width="36" height="60" rx="8" fill={tile.active ? C.violetTint : C.surface} />
          <rect x={tile.x + 60} y={tile.y + 36} width="36" height="60" rx="8" fill={tile.active ? C.violetTint : C.surface} />
          <rect x={tile.x + 16} y={tile.y + 102} width="80" height="5" rx="2.5" fill={C.line} />
          <text x={tile.x + 116} y={tile.y + 24} textAnchor="end" fontSize="10" fontWeight="600" fill={C.muted}>
            {`0${index + 1}`}
          </text>
        </g>
      ))}
    </Svg>
  );
}

/** A week of posts, filled from one recording. */
export function CreatorIllustration(props: Props) {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="24" y="26" width="432" height="92" rx="16" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      {days.map((day, index) => (
        <g key={index}>
          <text x={62 + index * 59} y={54} textAnchor="middle" fontSize="11" fontWeight="600" fill={C.muted}>
            {day}
          </text>
          <rect
            x={42 + index * 59}
            y={66}
            width="40"
            height="36"
            rx="9"
            fill={[0, 2, 4].includes(index) ? C.violet : C.surface}
          />
          {[0, 2, 4].includes(index) ? (
            <path d={`M${57 + index * 59} 78l10 6-10 6z`} fill={C.white} />
          ) : null}
        </g>
      ))}

      <path d="M150 134v18m0 0h180m0 0v-18" stroke={C.body} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 7" />

      <rect x="40" y="164" width="124" height="110" rx="14" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="50" y="174" width="104" height="70" rx="9" fill={C.surface} />
      <Person cx={102} cy={204} scale={0.9} fill={C.lineStrong} />
      <rect x="52" y="252" width="76" height="6" rx="3" fill={C.lineStrong} />

      {[0, 1, 2].map((index) => (
        <g key={index}>
          <rect x={196 + index * 88} y={164} width="72" height="110" rx="12" fill={C.white} stroke={C.line} strokeWidth="1.5" />
          <rect x={204 + index * 88} y={172} width="56" height="76" rx="8" fill={C.violetTint} />
          <Person cx={232 + index * 88} cy={204} scale={0.7} fill={C.highlight} />
          <rect x={206 + index * 88} y={256} width="40" height="5" rx="2.5" fill={index === 1 ? C.violet : C.lineStrong} />
        </g>
      ))}
    </Svg>
  );
}

/** The backlog on the left, the finished clips on the right. */
export function BacklogIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      {[0, 1, 2, 3].map((index) => (
        <rect
          key={index}
          x={36 + index * 10}
          y={170 - index * 34}
          width="132"
          height="84"
          rx="12"
          fill={index === 3 ? C.white : C.surface2}
          stroke={C.line}
          strokeWidth="1.5"
        />
      ))}
      <rect x="66" y="68" width="72" height="8" rx="4" fill={C.lineStrong} />
      <rect x="66" y="86" width="48" height="7" rx="3.5" fill={C.line} />
      <circle cx="150" cy="196" r="26" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <path d="M150 182v14l9 6" stroke={C.body} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      <path d="M208 130h44m-10-9 10 9-10 9" stroke={C.violet} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      {[0, 1, 2].map((column) =>
        [0, 1].map((row) => (
          <g key={`${column}-${row}`}>
            <rect
              x={276 + column * 62}
              y={52 + row * 104}
              width="52"
              height="92"
              rx="10"
              fill={C.white}
              stroke={C.line}
              strokeWidth="1.5"
            />
            <rect
              x={282 + column * 62}
              y={58 + row * 104}
              width="40"
              height="62"
              rx="7"
              fill={column === 1 && row === 0 ? C.violetTint : C.surface}
            />
            <rect
              x={286 + column * 62}
              y={128 + row * 104}
              width="32"
              height="5"
              rx="2.5"
              fill={column === 1 && row === 0 ? C.violet : C.lineStrong}
            />
          </g>
        )),
      )}
    </Svg>
  );
}

/** The tools hub: three calculators. */
export function ToolsIllustration(props: Props) {
  const cards = [
    { x: 24, label: "9:16", kind: "frame" },
    { x: 172, label: "0:45", kind: "clock" },
    { x: 320, label: "24", kind: "bars" },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      {cards.map((card, index) => (
        <g key={card.label}>
          <rect x={card.x} y={44} width="136" height="200" rx="18" fill={C.white} stroke={C.line} strokeWidth="1.5" />
          {card.kind === "frame" ? (
            <g>
              <rect x={card.x + 44} y={70} width="48" height="86" rx="8" fill={C.violetTint} stroke={C.violet} strokeWidth="1.5" />
              <rect x={card.x + 24} y={100} width="88" height="26" rx="6" fill="none" stroke={C.lineStrong} strokeWidth="1.5" strokeDasharray="4 4" />
            </g>
          ) : null}
          {card.kind === "clock" ? (
            <g>
              <circle cx={card.x + 68} cy={112} r="42" fill={C.violetTint} stroke={C.violet} strokeWidth="1.5" />
              <path d={`M${card.x + 68} 86v26l18 12`} stroke={C.violet} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ) : null}
          {card.kind === "bars" ? (
            <g>
              {[28, 44, 62, 50, 76, 58, 40].map((height, bar) => (
                <rect
                  key={bar}
                  x={card.x + 26 + bar * 13}
                  y={152 - height}
                  width="8"
                  height={height}
                  rx="4"
                  fill={bar === 4 ? C.violet : C.highlight}
                />
              ))}
            </g>
          ) : null}
          <rect x={card.x + 24} y={178} width="88" height="9" rx="4.5" fill={index === 1 ? C.ink : C.lineStrong} />
          <rect x={card.x + 24} y={196} width="60" height="7" rx="3.5" fill={C.line} />
          <rect x={card.x + 24} y={214} width="44" height="16" rx="8" fill={C.violetLight} />
        </g>
      ))}
    </Svg>
  );
}

/** A blog header drawing, chosen by category. */
export function ArticleIllustration({
  category,
  ...props
}: Props & { category: "guide" | "explainer" | "comparison" | "pricing" }) {
  switch (category) {
    case "explainer":
      return <PipelineIllustration {...props} />;
    case "comparison":
      return <ScalesIllustration {...props} />;
    case "pricing":
      return <CreditsIllustration {...props} />;
    default:
      return <CompassIllustration {...props} />;
  }
}

/** A finished clip, with its parts labelled. */
export function ClipAnatomyIllustration(props: Props) {
  const callouts = [
    { y: 62, label: "The first second", note: "A reason to stay" },
    { y: 132, label: "The speaker", note: "Kept in frame" },
    { y: 202, label: "Captions", note: "Inside the safe area" },
    { y: 272, label: "The last line", note: "A complete thought" },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 340">
      <rect x="44" y="20" width="150" height="300" rx="26" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="54" y="30" width="130" height="280" rx="18" fill={C.violetTint} />
      <Person cx={119} cy={132} scale={1.75} fill={C.highlight} />

      <rect x="70" y="196" width="98" height="58" rx="12" fill={C.white} />
      <rect x="80" y="208" width="78" height="8" rx="4" fill={C.ink} />
      <rect x="80" y="222" width="30" height="8" rx="4" fill={C.violet} />
      <rect x="114" y="222" width="44" height="8" rx="4" fill={C.ink} />
      <rect x="80" y="236" width="56" height="8" rx="4" fill={C.ink} />

      <rect x="70" y="40" width="98" height="6" rx="3" fill={C.violet} fillOpacity="0.35" />
      <rect x="70" y="270" width="40" height="5" rx="2.5" fill={C.lineStrong} />

      {callouts.map((callout, index) => (
        <g key={callout.label}>
          <path d={`M204 ${callout.y}h34`} stroke={C.body} strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 6" />
          <circle cx="204" cy={callout.y} r="4" fill={C.violet} />
          <rect x="244" y={callout.y - 24} width="212" height="48" rx="12" fill={C.white} stroke={C.line} strokeWidth="1.5" />
          <circle cx="268" cy={callout.y} r="11" fill={C.violetLight} />
          <text x="268" y={callout.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={C.violet}>
            {index + 1}
          </text>
          <text x="290" y={callout.y - 2} fontSize="12.5" fontWeight="600" fill={C.ink}>
            {callout.label}
          </text>
          <text x="290" y={callout.y + 13} fontSize="11" fill={C.muted}>
            {callout.note}
          </text>
        </g>
      ))}
    </Svg>
  );
}

/** A vertical frame with a caption line, in one of three styles. */
export function CaptionStyleIllustration({
  style,
  ...props
}: Props & { style: "bold" | "karaoke" | "minimal" }) {
  const words = ["The", "whole", "point", "is", "this"];
  return (
    <Svg {...props} viewBox="0 0 300 440">
      <rect x="20" y="16" width="260" height="408" rx="34" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="32" y="28" width="236" height="384" rx="24" fill={C.violetTint} />
      <Person cx={150} cy={176} scale={2.4} fill={C.highlight} />

      {style === "bold" ? (
        <g>
          {words.slice(0, 3).map((word, index) => (
            <text
              key={word}
              x={150}
              y={300 + index * 30}
              textAnchor="middle"
              fontSize="26"
              fontWeight="800"
              fill={C.ink}
              stroke={C.white}
              strokeWidth="6"
              paintOrder="stroke"
            >
              {word}
            </text>
          ))}
        </g>
      ) : null}

      {style === "karaoke" ? (
        <g>
          <rect x="52" y="272" width="196" height="64" rx="14" fill={C.white} />
          <text x="150" y="300" textAnchor="middle" fontSize="19" fontWeight="700" fill={C.ink}>
            The whole point
          </text>
          <text x="150" y="324" textAnchor="middle" fontSize="19" fontWeight="700" fill={C.violet}>
            is this
          </text>
        </g>
      ) : null}

      {style === "minimal" ? (
        <g>
          <text x="150" y="312" textAnchor="middle" fontSize="15" fontWeight="500" fill={C.ink}>
            The whole point is this
          </text>
          <rect x="112" y="322" width="76" height="2" rx="1" fill={C.ink} fillOpacity="0.25" />
        </g>
      ) : null}

      <rect x="32" y="28" width="236" height="384" rx="24" fill="none" stroke={C.lineStrong} strokeWidth="1" strokeDasharray="4 6" />
    </Svg>
  );
}

/** Two people in conversation, with the answer carrying its own question. */
export function InterviewIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="16" y="34" width="448" height="232" rx="20" fill={C.white} stroke={C.line} strokeWidth="1.5" />

      <circle cx="112" cy="150" r="54" fill={C.surface} />
      <Person cx={112} cy={138} scale={1.3} fill={C.lineStrong} />
      <circle cx="368" cy="150" r="54" fill={C.violetTint} />
      <Person cx={368} cy={138} scale={1.3} fill={C.highlight} />

      <rect x="166" y="52" width="148" height="62" rx="16" fill={C.surface} />
      <path d="M186 114l-14 20 28-20z" fill={C.surface} />
      <rect x="184" y="70" width="112" height="7" rx="3.5" fill={C.lineStrong} />
      <rect x="184" y="86" width="76" height="7" rx="3.5" fill={C.line} />

      <rect x="166" y="186" width="148" height="62" rx="16" fill={C.violet} />
      <path d="M294 248l14 20-28-20z" fill={C.violet} />
      <rect x="184" y="204" width="112" height="7" rx="3.5" fill={C.white} />
      <rect x="184" y="220" width="52" height="7" rx="3.5" fill={C.white} fillOpacity="0.7" />
      <rect x="242" y="220" width="54" height="7" rx="3.5" fill={C.white} fillOpacity="0.7" />

      <path d="M170 150h140" stroke={C.lineStrong} strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
    </Svg>
  );
}

/** A procedure: steps down the left, a result on the right. */
export function StepsIllustration(props: Props) {
  const steps = [
    { y: 44, done: true },
    { y: 112, done: true },
    { y: 180, done: false },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <path d="M70 62v140" stroke={C.line} strokeWidth="3" strokeLinecap="round" />
      <path d="M70 62v70" stroke={C.violet} strokeWidth="3" strokeLinecap="round" />
      {steps.map((step, index) => (
        <g key={step.y}>
          <circle
            cx="70"
            cy={step.y + 18}
            r="17"
            fill={step.done ? C.violet : C.white}
            stroke={step.done ? C.violet : C.lineStrong}
            strokeWidth="2"
          />
          {step.done ? (
            <path d={`M62 ${step.y + 18}l6 6 10-11`} stroke={C.white} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <text x="70" y={step.y + 23} textAnchor="middle" fontSize="13" fontWeight="700" fill={C.muted}>
              {index + 1}
            </text>
          )}
          <rect x="104" y={step.y} width="178" height="36" rx="10" fill={C.white} stroke={C.line} strokeWidth="1.5" />
          <rect x="120" y={step.y + 14} width={[120, 90, 132][index]} height="7" rx="3.5" fill={C.lineStrong} />
        </g>
      ))}

      <rect x="312" y="44" width="144" height="196" rx="20" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="324" y="56" width="120" height="172" rx="13" fill={C.violetTint} />
      <Person cx={384} cy={122} scale={1.3} fill={C.highlight} />
      <rect x="344" y="170" width="80" height="7" rx="3.5" fill={C.ink} />
      <rect x="344" y="184" width="50" height="7" rx="3.5" fill={C.violet} />
      <circle cx="384" cy="210" r="9" fill={C.violet} />
      <path d="M381 205l8 5-8 5z" fill={C.white} />

      <path d="M290 142h14" stroke={C.body} strokeWidth="2" strokeLinecap="round" strokeDasharray="2 6" />
    </Svg>
  );
}

/** A search box, and the clips it returns. */
export function SearchIllustration(props: Props) {
  const results = [
    { y: 104, active: true },
    { y: 168, active: false },
    { y: 232, active: false },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="40" y="24" width="400" height="56" rx="28" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <circle cx="76" cy="50" r="11" fill="none" stroke={C.violet} strokeWidth="3" />
      <path d="M84 58l9 9" stroke={C.violet} strokeWidth="3" strokeLinecap="round" />
      <rect x="106" y="44" width="132" height="11" rx="5.5" fill={C.ink} />
      <rect x="244" y="44" width="3" height="16" rx="1.5" fill={C.violet} />

      {results.map((result, index) => (
        <g key={result.y}>
          <rect
            x="40"
            y={result.y}
            width="400"
            height="54"
            rx="14"
            fill={result.active ? C.violetTint : C.white}
            stroke={result.active ? C.violet : C.line}
            strokeWidth={result.active ? "2" : "1.5"}
          />
          <rect x={52} y={result.y + 8} width="30" height="38" rx="7" fill={result.active ? C.highlight : C.surface2} />
          <rect x={94} y={result.y + 14} width={[210, 170, 190][index]} height="8" rx="4" fill={result.active ? C.ink : C.lineStrong} />
          <rect x={94} y={result.y + 31} width={[150, 120, 136][index]} height="7" rx="3.5" fill={C.line} />
          <circle cx="414" cy={result.y + 27} r="12" fill={result.active ? C.violet : C.surface} />
          <text x="414" y={result.y + 31.5} textAnchor="middle" fontSize="12" fontWeight="700" fill={result.active ? C.white : C.muted}>
            {index + 1}
          </text>
        </g>
      ))}
    </Svg>
  );
}

/** Three numbered episodes in a row, the second one playing. */
export function SeriesIllustration(props: Props) {
  const episodes = [
    { x: 56, number: 1, active: false },
    { x: 188, number: 2, active: true },
    { x: 320, number: 3, active: false },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <path d="M160 120h28M292 120h28" stroke={C.lineStrong} strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
      {episodes.map((episode) => (
        <g key={episode.number}>
          <rect
            x={episode.x}
            y={44}
            width={104}
            height={152}
            rx="14"
            fill={C.white}
            stroke={episode.active ? C.violet : C.line}
            strokeWidth={episode.active ? "2" : "1.5"}
          />
          <rect x={episode.x + 8} y={52} width={88} height={136} rx="9" fill={episode.active ? C.violetLight : C.surface} />
          {episode.active ? (
            <>
              <circle cx={episode.x + 52} cy={112} r="20" fill={C.violet} />
              <path d={`M${episode.x + 47} 102l14 10-14 10z`} fill={C.white} />
            </>
          ) : (
            <Person cx={episode.x + 52} cy={104} fill={C.lineStrong} />
          )}
          <CaptionLines x={episode.x + 18} y={156} width={68} highlight={episode.active} />
          <circle
            cx={episode.x + 14}
            cy={58}
            r="12"
            fill={episode.active ? C.violet : C.white}
            stroke={episode.active ? C.violet : C.lineStrong}
            strokeWidth="1.5"
          />
          <text x={episode.x + 14} y={62.5} textAnchor="middle" fontSize="12" fontWeight="700" fill={episode.active ? C.white : C.muted}>
            {episode.number}
          </text>
        </g>
      ))}

      <rect x="150" y="226" width="180" height="44" rx="22" fill={C.violet} />
      <path d="M176 240l12 8-12 8z" fill={C.white} />
      <rect x="200" y="244" width="100" height="8" rx="4" fill={C.white} />
    </Svg>
  );
}

/** A retention curve drawn over the clip it describes. */
export function AnalyticsIllustration(props: Props) {
  const bars = [92, 74, 66, 58, 54, 49, 46, 44, 43, 42];
  const tops = bars.map((height, index) => ({ x: 67 + index * 38, y: 240 - height }));
  const curve = tops.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join("");
  const last = tops[tops.length - 1];

  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="24" y="24" width="432" height="252" rx="20" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="48" y="46" width="96" height="10" rx="5" fill={C.ink} />
      <rect x="48" y="66" width="60" height="7" rx="3.5" fill={C.lineStrong} />
      <rect x="336" y="44" width="96" height="26" rx="13" fill={C.violetLight} />
      <circle cx="352" cy="57" r="5" fill={C.violet} />
      <rect x="364" y="53.5" width="54" height="7" rx="3.5" fill={C.violet} />

      {[120, 160, 200].map((y) => (
        <path key={y} d={`M48 ${y}h384`} stroke={C.line} strokeWidth="1.5" strokeDasharray="3 6" strokeLinecap="round" />
      ))}
      {bars.map((height, index) => (
        <rect key={index} x={56 + index * 38} y={240 - height} width="22" height={height} rx="6" fill={index === 0 ? C.highlight : C.surface2} />
      ))}
      <path d={curve} stroke={C.violet} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={tops[0].x} cy={tops[0].y} r="7" fill={C.white} stroke={C.violet} strokeWidth="3" />
      <circle cx={last.x} cy={last.y} r="5" fill={C.violet} />

      <rect x="48" y="252" width="384" height="6" rx="3" fill={C.line} />
      <rect x="48" y="252" width="118" height="6" rx="3" fill={C.violet} />
      <circle cx="166" cy="255" r="6" fill={C.white} stroke={C.violet} strokeWidth="2" />
    </Svg>
  );
}

/** One clip, three languages: captions, subtitles and a dubbed track. */
export function LanguagesIllustration(props: Props) {
  const tracks = [
    { y: 70, tag: "EN", tone: C.surface2, ink: C.body, dubbed: false },
    { y: 130, tag: "ES", tone: C.violetLight, ink: C.violet, dubbed: true },
    { y: 190, tag: "HI", tone: C.surface2, ink: C.body, dubbed: false },
  ];
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="24" y="34" width="150" height="232" rx="18" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <rect x="36" y="46" width="126" height="208" rx="12" fill={C.violetTint} />
      <Person cx={99} cy={128} scale={1.5} fill={C.highlight} />
      <CaptionLines x={54} y={200} width={90} highlight />

      {tracks.map((track) => (
        <g key={track.tag}>
          <path
            d={`M186 150C204 150 202 ${track.y + 22} 224 ${track.y + 22}`}
            stroke={C.lineStrong}
            strokeWidth="2"
            strokeDasharray="2 7"
            strokeLinecap="round"
            fill="none"
          />
          <rect x="224" y={track.y} width="232" height="44" rx="14" fill={C.white} stroke={C.line} strokeWidth="1.5" />
          <rect x="234" y={track.y + 9} width="40" height="26" rx="9" fill={track.tone} />
          <text x="254" y={track.y + 26.5} textAnchor="middle" fontSize="12" fontWeight="700" fill={track.ink}>
            {track.tag}
          </text>
          <rect x="288" y={track.y + 12} width={track.dubbed ? 96 : 120} height="7" rx="3.5" fill={C.lineStrong} />
          <rect x="288" y={track.y + 25} width={track.dubbed ? 60 : 76} height="7" rx="3.5" fill={C.line} />
          {track.dubbed ? (
            <g>
              <path d={`M402 ${track.y + 17}h7l8-7v24l-8-7h-7z`} fill={C.violet} />
              <path d={`M423 ${track.y + 14}a10 10 0 0 1 0 16`} stroke={C.violet} strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      ))}
    </Svg>
  );
}

/** A five-pointed star, used for a rating. */
function Star({ cx, cy, size = 9 }: { cx: number; cy: number; size?: number }) {
  const points = Array.from({ length: 10 }, (_, index) => {
    const radius = index % 2 === 0 ? size : size * 0.42;
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    return `${r(cx + Math.cos(angle) * radius)} ${r(cy + Math.sin(angle) * radius)}`;
  });
  return <polygon points={points.join(" ")} fill={C.violet} />;
}

/** A product on screen, and a customer saying what changed. */
export function ProductDemoIllustration(props: Props) {
  return (
    <Svg {...props} viewBox="0 0 480 300">
      <rect x="20" y="36" width="270" height="196" rx="16" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <path d="M20 52a16 16 0 0 1 16-16h238a16 16 0 0 1 16 16v14H20z" fill={C.surface} />
      <path d="M20 66h270" stroke={C.line} strokeWidth="1.5" />
      {[0, 1, 2].map((index) => (
        <circle key={index} cx={40 + index * 16} cy={51} r="4.5" fill={C.lineStrong} />
      ))}
      <rect x="36" y="84" width="150" height="12" rx="6" fill={C.ink} />
      <rect x="36" y="106" width="110" height="8" rx="4" fill={C.lineStrong} />
      <rect x="36" y="128" width="104" height="84" rx="12" fill={C.surface} />
      <rect x="150" y="128" width="124" height="38" rx="12" fill={C.violetLight} />
      <rect x="150" y="174" width="124" height="38" rx="12" fill={C.surface} />
      <path d="M196 150l22 10-9 4-4 9z" fill={C.ink} />

      <circle cx="155" cy="232" r="26" fill={C.violet} />
      <path d="M148 220l18 12-18 12z" fill={C.white} />

      <rect x="312" y="60" width="150" height="200" rx="18" fill={C.white} stroke={C.line} strokeWidth="1.5" />
      <circle cx="348" cy="96" r="20" fill={C.violetTint} />
      <Person cx={348} cy={92} scale={0.7} fill={C.highlight} />
      <rect x="378" y="86" width="62" height="7" rx="3.5" fill={C.ink} />
      <rect x="378" y="100" width="42" height="6" rx="3" fill={C.lineStrong} />
      <rect x="330" y="134" width="114" height="7" rx="3.5" fill={C.lineStrong} />
      <rect x="330" y="150" width="96" height="7" rx="3.5" fill={C.lineStrong} />
      <rect x="330" y="166" width="106" height="7" rx="3.5" fill={C.lineStrong} />
      {[0, 1, 2, 3, 4].map((index) => (
        <Star key={index} cx={339 + index * 24} cy={212} />
      ))}
    </Svg>
  );
}
