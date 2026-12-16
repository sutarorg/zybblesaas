import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FIGURE_COLOURS as C, Person } from "./figures";

/**
 * Figures for the use-case and audience pages. Each one is drawn for the
 * page it sits on; none of them carries a number or a result.
 */

function Svg({
  children,
  label,
  className,
  height,
}: {
  children: ReactNode;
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

function Label({
  x,
  y,
  children,
  anchor = "middle",
  size = 13,
  weight = 600,
  fill = C.ink,
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
  size?: number;
  weight?: number;
  fill?: string;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={fill}>
      {children}
    </text>
  );
}

/** A small vertical clip: a speaker and two caption lines. */
function MiniClip({
  x,
  y,
  w,
  h,
  accent = true,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  accent?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="#ffffff" stroke={C.lineStrong} />
      <Person cx={x + w / 2} cy={y + h * 0.36} r={Math.min(w * 0.2, 9)} />
      <rect x={x + w * 0.18} y={y + h - 20} width={w * 0.64} height="4" rx="2" fill={C.ink} />
      <rect
        x={x + w * 0.28}
        y={y + h - 12}
        width={w * 0.44}
        height="4"
        rx="2"
        fill={accent ? C.violet : C.lineStrong}
      />
    </g>
  );
}

/** One long recording, and the short clips cut from it. */
export function LongToShortFigure({ className }: { className?: string }) {
  const segments = [
    { x: 30, w: 30, h: 132 },
    { x: 84, w: 18, h: 98 },
    { x: 126, w: 44, h: 164 },
    { x: 196, w: 26, h: 118 },
    { x: 244, w: 36, h: 146 },
  ];
  return (
    <Svg
      className={className}
      height={290}
      label="A long recording with five moments marked, and the five short vertical clips cut from them"
    >
      <rect width="320" height="290" rx="16" fill={C.surface} />
      <rect x="16" y="18" width="288" height="26" rx="13" fill={C.surface2} />
      {segments.map((segment) => (
        <rect
          key={segment.x}
          x={segment.x}
          y="18"
          width={segment.w}
          height="26"
          rx="6"
          fill={C.violet}
        />
      ))}
      {segments.map((segment) => (
        <g key={segment.x}>
          <path
            d={`M${segment.x + segment.w / 2} 48v22`}
            stroke={C.lineStrong}
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <MiniClip
            x={segment.x + segment.w / 2 - 20}
            y={74}
            w={40}
            h={segment.h}
            accent={segment.h > 110}
          />
        </g>
      ))}
      <path d="M16 262h288" stroke={C.lineStrong} strokeWidth="1.5" />
      <Label x={16} y={280} anchor="start" size={12} weight={500} fill={C.muted}>
        one long recording
      </Label>
      <Label x={304} y={280} anchor="end" size={12} weight={500} fill={C.muted}>
        five clips
      </Label>
    </Svg>
  );
}

/** Two speakers taking turns, with one exchange marked as a clip. */
export function TwoSpeakerFigure({ className }: { className?: string }) {
  const a = [
    { x: 34, w: 40 },
    { x: 106, w: 30 },
    { x: 232, w: 44 },
  ];
  const b = [
    { x: 80, w: 14 },
    { x: 142, w: 76 },
    { x: 284, w: 20 },
  ];
  return (
    <Svg
      className={className}
      height={190}
      label="A two-speaker recording: speaker A asks, speaker B answers, and the exchange between them is marked as one clip"
    >
      <rect width="320" height="190" rx="16" fill={C.surface} />
      <Label x={16} y={38} anchor="start" size={12} weight={700} fill={C.muted}>
        A
      </Label>
      <Label x={16} y={98} anchor="start" size={12} weight={700} fill={C.muted}>
        B
      </Label>
      {a.map((block) => (
        <rect key={block.x} x={block.x} y={22} width={block.w} height="24" rx="12" fill={C.lineStrong} />
      ))}
      {b.map((block) => (
        <rect key={block.x} x={block.x} y={82} width={block.w} height="24" rx="12" fill={C.lineStrong} />
      ))}
      <rect
        x="100"
        y="14"
        width="124"
        height="100"
        rx="12"
        fill={C.violet}
        fillOpacity="0.08"
        stroke={C.violet}
        strokeWidth="2"
      />
      <Label x={162} y={134} size={13} weight={700} fill={C.violet}>
        one clip
      </Label>
      <path d="M32 158h272" stroke={C.lineStrong} strokeWidth="1.5" />
      {[32, 100, 168, 236, 304].map((x) => (
        <path key={x} d={`M${x} 154v8`} stroke={C.lineStrong} strokeWidth="1.5" />
      ))}
      <Label x={32} y={178} anchor="start" size={12} weight={500} fill={C.muted}>
        question
      </Label>
      <Label x={304} y={178} anchor="end" size={12} weight={500} fill={C.muted}>
        answer
      </Label>
    </Svg>
  );
}

/** Two speakers close enough for one crop, and two who are not. */
export function TwoShotFramingFigure({ className }: { className?: string }) {
  return (
    <Svg
      className={className}
      height={170}
      label="Two speakers seated close together fit one vertical crop; two speakers at opposite edges do not"
    >
      <rect width="320" height="170" rx="16" fill={C.surface} />
      {/* close together */}
      <rect x="10" y="18" width="140" height="84" rx="8" fill="#ffffff" stroke={C.lineStrong} />
      <Person cx={64} cy={52} r={11} />
      <Person cx={98} cy={52} r={11} fill={C.surface2} />
      <rect
        x="46"
        y="18"
        width="70"
        height="84"
        rx="5"
        fill={C.violetLight}
        fillOpacity="0.7"
        stroke={C.violet}
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <Label x={80} y={126}>Close together</Label>
      <Label x={80} y={146} size={12} weight={500} fill={C.muted}>
        9:16 holds both
      </Label>
      {/* far apart */}
      <rect x="170" y="18" width="140" height="84" rx="8" fill="#ffffff" stroke={C.lineStrong} />
      <Person cx={196} cy={52} r={11} />
      <Person cx={284} cy={52} r={11} fill={C.surface2} />
      <rect
        x="216"
        y="18"
        width="47"
        height="84"
        rx="5"
        fill={C.violetLight}
        fillOpacity="0.7"
        stroke={C.violet}
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <Label x={240} y={126}>Far apart</Label>
      <Label x={240} y={146} size={12} weight={500} fill={C.muted}>
        no crop holds both
      </Label>
    </Svg>
  );
}

/** A webinar layout: slides with a small camera tile, and the two frames. */
export function SlideLayoutFigure({ className }: { className?: string }) {
  return (
    <Svg
      className={className}
      height={280}
      label="A webinar recording with slides and a small camera tile; at 16:9 the slide stays legible, at 9:16 only the tile is left"
    >
      <rect width="320" height="280" rx="16" fill={C.surface} />
      <rect x="40" y="14" width="240" height="135" rx="10" fill="#ffffff" stroke={C.lineStrong} />
      <rect x="54" y="28" width="120" height="12" rx="6" fill={C.ink} />
      <rect x="54" y="52" width="150" height="7" rx="3.5" fill={C.lineStrong} />
      <rect x="54" y="68" width="132" height="7" rx="3.5" fill={C.lineStrong} />
      <rect x="54" y="84" width="142" height="7" rx="3.5" fill={C.lineStrong} />
      <rect x="54" y="100" width="96" height="7" rx="3.5" fill={C.lineStrong} />
      <rect x="222" y="98" width="46" height="38" rx="6" fill={C.night} />
      <Person cx={245} cy={111} r={7} fill="#3b4057" />
      <path d="M160 156v12" stroke={C.lineStrong} strokeWidth="1.5" />

      <rect x="30" y="176" width="128" height="72" rx="8" fill="#ffffff" stroke={C.lineStrong} />
      <rect x="40" y="186" width="64" height="7" rx="3.5" fill={C.ink} />
      <rect x="40" y="200" width="80" height="5" rx="2.5" fill={C.lineStrong} />
      <rect x="40" y="211" width="70" height="5" rx="2.5" fill={C.lineStrong} />
      <rect x="40" y="222" width="52" height="5" rx="2.5" fill={C.lineStrong} />
      <rect x="124" y="214" width="26" height="24" rx="4" fill={C.night} />
      <Label x={94} y={268} size={12}>
        16:9 keeps the slide
      </Label>

      <rect x="214" y="170" width="56" height="96" rx="8" fill="#ffffff" stroke={C.lineStrong} />
      <Person cx={242} cy={204} r={13} />
      <rect x="226" y="238" width="32" height="4" rx="2" fill={C.ink} />
      <rect x="232" y="246" width="20" height="4" rx="2" fill={C.violet} />
      <Label x={242} y={280} size={12}>
        9:16 keeps the tile
      </Label>
    </Svg>
  );
}

/** A 60-minute webinar, by segment, shaded by how well it clips. */
export function SegmentMapFigure({ className }: { className?: string }) {
  const segments = [
    { name: "Housekeeping", minutes: 4, potential: "None", fill: C.surface2, ink: false },
    { name: "Framing talk", minutes: 7, potential: "High", fill: C.violet, ink: true },
    { name: "Slides", minutes: 22, potential: "Mixed", fill: C.violetLight, ink: false },
    { name: "Demo", minutes: 12, potential: "Low for speech", fill: "#ffffff", ink: false },
    { name: "Q&A", minutes: 11, potential: "Very high", fill: C.violet, ink: true },
    { name: "Recap", minutes: 4, potential: "High", fill: C.violet, ink: true },
  ];
  const total = segments.reduce((sum, segment) => sum + segment.minutes, 0);
  let x = 16;
  return (
    <Svg
      className={className}
      height={226}
      label="A 60-minute webinar split into six segments, shaded by how well each one clips: housekeeping none, framing talk high, slides mixed, demo low for speech, Q&A very high, recap high"
    >
      <rect width="320" height="226" rx="16" fill={C.surface} />
      {segments.map((segment) => {
        const width = (segment.minutes / total) * 288;
        const left = x;
        x += width;
        return (
          <rect
            key={segment.name}
            x={left}
            y="18"
            width={Math.max(width - 2, 2)}
            height="44"
            rx="5"
            fill={segment.fill}
            stroke={segment.fill === "#ffffff" ? C.violet : "none"}
            strokeWidth="1.5"
          />
        );
      })}
      {segments.map((segment, index) => (
        <g key={segment.name}>
          <rect
            x="16"
            y={84 + index * 22}
            width="12"
            height="12"
            rx="3"
            fill={segment.fill}
            stroke={segment.fill === "#ffffff" ? C.violet : C.lineStrong}
          />
          <Label x={38} y={94.5 + index * 22} anchor="start" size={12.5} weight={600}>
            {segment.name}
          </Label>
          <Label
            x={304}
            y={94.5 + index * 22}
            anchor="end"
            size={12.5}
            weight={500}
            fill={segment.ink ? C.violet : C.muted}
          >
            {segment.potential}
          </Label>
        </g>
      ))}
    </Svg>
  );
}

/** One recording, six days of posts. */
export function WeekPlanFigure({ className }: { className?: string }) {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <Svg
      className={className}
      height={190}
      label="One 60-minute recording filling six days of the week with a clip each"
    >
      <rect width="320" height="190" rx="16" fill={C.surface} />
      {days.map((day, index) => {
        const x = 10 + index * 43.5;
        const posted = index < 6;
        return (
          <g key={index}>
            <Label x={x + 18} y={30} size={12} weight={700} fill={C.muted}>
              {day}
            </Label>
            {posted ? (
              <MiniClip x={x} y={40} w={36} h={64} accent={index % 2 === 0} />
            ) : (
              <rect
                x={x}
                y={40}
                width="36"
                height="64"
                rx="6"
                fill="none"
                stroke={C.lineStrong}
                strokeDasharray="4 4"
              />
            )}
          </g>
        );
      })}
      <rect x="10" y="122" width="300" height="16" rx="8" fill={C.surface2} />
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <rect
          key={index}
          x={18 + index * 49}
          y="122"
          width="30"
          height="16"
          rx="4"
          fill={C.violet}
        />
      ))}
      <Label x={10} y={162} anchor="start" size={12} weight={500} fill={C.muted}>
        one 60-minute recording
      </Label>
      <Label x={310} y={162} anchor="end" size={12} weight={500} fill={C.muted}>
        six posts
      </Label>
    </Svg>
  );
}

/** Where the hours go in client work, and what stays human. */
export function BottleneckFigure({ className }: { className?: string }) {
  const hours = ["Watch", "Decide", "Crop", "Caption", "Export"];
  const thinking = ["Judge", "Write", "Publish"];
  return (
    <Svg
      className={className}
      height={196}
      label="The hours in client work: watching, deciding where to cut, cropping, captioning and exporting; and the thinking that stays with you: judging, writing and publishing"
    >
      <rect width="320" height="196" rx="16" fill={C.surface} />
      <path d="M8 30V22h304v8" fill="none" stroke={C.violet} strokeWidth="1.5" />
      <Label x={160} y={16} size={12} weight={700} fill={C.violet}>
        the hours Zybble takes
      </Label>
      {hours.map((label, index) => (
        <g key={label}>
          <rect
            x={8 + index * 61.5}
            y="32"
            width="56"
            height="38"
            rx="8"
            fill={C.violetLight}
          />
          <Label x={36 + index * 61.5} y={55} size={12}>
            {label}
          </Label>
        </g>
      ))}
      <path d="M8 134v-8h304v8" fill="none" stroke={C.lineStrong} strokeWidth="1.5" />
      <Label x={160} y={118} size={12} weight={700} fill={C.muted}>
        the thinking that stays with you
      </Label>
      {thinking.map((label, index) => (
        <g key={label}>
          <rect
            x={8 + index * 104}
            y="136"
            width="96"
            height="38"
            rx="8"
            fill="#ffffff"
            stroke={C.lineStrong}
          />
          <Label x={56 + index * 104} y={159} size={12}>
            {label}
          </Label>
        </g>
      ))}
    </Svg>
  );
}

/** From the account to the client, without a portal. */
export function HandoffFigure({ className }: { className?: string }) {
  const files = ["MP4", "JPG", "SRT", "VTT"];
  return (
    <Svg
      className={className}
      height={170}
      label="The handoff: four files leave Zybble, are named in a folder you control, and go to the client through the channel you already use"
    >
      <rect width="320" height="170" rx="16" fill={C.surface} />
      <rect x="10" y="18" width="86" height="100" rx="10" fill="#ffffff" stroke={C.lineStrong} />
      {files.map((file, index) => (
        <g key={file}>
          <rect x="20" y={28 + index * 21} width="66" height="16" rx="5" fill={C.surface} />
          <Label x={53} y={40 + index * 21} size={11.5} weight={700}>
            {file}
          </Label>
        </g>
      ))}
      <Label x={53} y={140} size={12.5}>
        Zybble
      </Label>

      <path d="M102 68h14m-6-6 6 6-6 6" fill="none" stroke={C.violet} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="122" y="18" width="86" height="100" rx="10" fill="#ffffff" stroke={C.lineStrong} />
      <rect x="132" y="34" width="66" height="30" rx="5" fill={C.violetTint} />
      <Label x={165} y={53} size={10.5} weight={700} fill={C.violet}>
        clip03.mp4
      </Label>
      <rect x="132" y="70" width="66" height="30" rx="5" fill={C.surface} />
      <Label x={165} y={89} size={10.5} weight={700} fill={C.muted}>
        clip03.srt
      </Label>
      <Label x={165} y={140} size={12.5}>
        Your folder
      </Label>

      <path d="M214 68h14m-6-6 6 6-6 6" fill="none" stroke={C.violet} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="234" y="18" width="76" height="100" rx="10" fill="#ffffff" stroke={C.lineStrong} />
      <rect x="246" y="34" width="52" height="34" rx="8" fill={C.surface} />
      <path d="M258 68l-4 8 10-6" fill={C.surface} />
      <rect x="254" y="82" width="36" height="5" rx="2.5" fill={C.lineStrong} />
      <rect x="254" y="93" width="24" height="5" rx="2.5" fill={C.lineStrong} />
      <Label x={272} y={140} size={12.5}>
        Client review
      </Label>
    </Svg>
  );
}

/** One vertical file, accepted everywhere, with the 90-second clip inside the three-minute limit. */
export function ShortsFrameFigure({ className }: { className?: string }) {
  const platforms = ["Shorts", "Reels", "TikTok"];
  return (
    <Svg
      className={className}
      height={240}
      label="One 1080 by 1920 clip, accepted by Shorts, Reels and TikTok; its longest length, 90 seconds, sits inside the three-minute limit"
    >
      <rect width="320" height="240" rx="16" fill={C.surface} />
      <rect x="20" y="18" width="104" height="186" rx="14" fill="#ffffff" stroke={C.lineStrong} />
      <Person cx={72} cy={78} r={19} />
      <rect x="38" y="142" width="68" height="7" rx="3.5" fill={C.ink} />
      <rect x="50" y="155" width="44" height="7" rx="3.5" fill={C.violet} />
      <Label x={72} y={222} size={11.5} weight={600} fill={C.muted}>
        1080 × 1920
      </Label>

      {platforms.map((platform, index) => (
        <g key={platform}>
          <circle cx="158" cy={38 + index * 32} r="10" fill={C.violetLight} />
          <path
            d={`M153.5 ${38 + index * 32}l3 3 5.5-6`}
            fill="none"
            stroke={C.violet}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Label x={178} y={42.5 + index * 32} anchor="start" size={13.5}>
            {platform}
          </Label>
        </g>
      ))}

      <rect x="146" y="158" width="154" height="10" rx="5" fill={C.surface2} />
      <rect x="146" y="158" width="77" height="10" rx="5" fill={C.violet} />
      <Label x={146} y={148} anchor="start" size={12} weight={700} fill={C.violet}>
        90 s
      </Label>
      <Label x={300} y={148} anchor="end" size={12} weight={500} fill={C.muted}>
        3:00 limit
      </Label>
      <Label x={146} y={188} anchor="start" size={12} weight={500} fill={C.muted}>
        longest clip Zybble makes
      </Label>
    </Svg>
  );
}
