import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: 16,
  height: 16,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export function ChevronRight(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  );
}

export function ChevronLeft(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M10 3.5 5.5 8l4.5 4.5" />
    </svg>
  );
}

export function ChevronDown(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m3.5 6 4.5 4.5L12.5 6" />
    </svg>
  );
}

export function Check(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m3 8.5 3.2 3.2L13 5" />
    </svg>
  );
}

export function Plus(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 3.5v9M3.5 8h9" />
    </svg>
  );
}

export function Close(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m4 4 8 8M12 4l-8 8" />
    </svg>
  );
}

export function Menu(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
    </svg>
  );
}

export function Search(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="7.2" cy="7.2" r="4.2" />
      <path d="m10.4 10.4 2.6 2.6" />
    </svg>
  );
}

export function Play(props: IconProps) {
  return (
    <svg {...base} fill="currentColor" stroke="none" {...props}>
      <path d="M5.6 3.4a.7.7 0 0 1 1.06-.6l6 4.6a.7.7 0 0 1 0 1.2l-6 4.6a.7.7 0 0 1-1.06-.6V3.4Z" />
    </svg>
  );
}

export function Pause(props: IconProps) {
  return (
    <svg {...base} fill="currentColor" stroke="none" {...props}>
      <path d="M4.5 3h2.2v10H4.5zM9.3 3h2.2v10H9.3z" />
    </svg>
  );
}

export function Upload(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 11V3.5M5 6.2 8 3l3 3.2" />
      <path d="M2.8 10.5v1.8a1.2 1.2 0 0 0 1.2 1.2h8a1.2 1.2 0 0 0 1.2-1.2v-1.8" />
    </svg>
  );
}

export function Sparkle(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 2.2 9.3 6 13 7.2 9.3 8.5 8 12.2 6.7 8.5 3 7.2 6.7 6 8 2.2Z" />
      <path d="M12.6 11.4 13 12.6l1.2.4-1.2.4-.4 1.2-.4-1.2-1.2-.4 1.2-.4.4-1.2Z" />
    </svg>
  );
}

export function Download(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 3v7.6M5 7.6 8 10.8l3-3.2" />
      <path d="M2.8 11v1.3a1.2 1.2 0 0 0 1.2 1.2h8a1.2 1.2 0 0 0 1.2-1.2V11" />
    </svg>
  );
}

export function Captions(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="1.8" y="3.2" width="12.4" height="9.6" rx="2" />
      <path d="M6.6 7.4a1.6 1.6 0 1 0 0 2.2M11.4 7.4a1.6 1.6 0 1 0 0 2.2" />
    </svg>
  );
}

export function Crop(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4.2 1.6v10.2h10.2" />
      <path d="M1.6 4.2h10.2v10.2" />
    </svg>
  );
}

export function Clip(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="1.8" y="3.4" width="12.4" height="9.2" rx="2" />
      <path d="M6.6 6.6 10 8l-3.4 1.4V6.6Z" />
    </svg>
  );
}

export function Grid(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="2.2" y="2.2" width="4.6" height="4.6" rx="1.3" />
      <rect x="9.2" y="2.2" width="4.6" height="4.6" rx="1.3" />
      <rect x="2.2" y="9.2" width="4.6" height="4.6" rx="1.3" />
      <rect x="9.2" y="9.2" width="4.6" height="4.6" rx="1.3" />
    </svg>
  );
}

export function Home(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.6 6.8 8 2.4l5.4 4.4v6a1 1 0 0 1-1 1h-8.8a1 1 0 0 1-1-1v-6Z" />
    </svg>
  );
}

export function Library(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.2 4.6 8 2.2l5.8 2.4L8 7 2.2 4.6Z" />
      <path d="m2.2 8 5.8 2.4L13.8 8M2.2 11.4 8 13.8l5.8-2.4" />
    </svg>
  );
}

export function Settings(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="8" cy="8" r="2.1" />
      <path d="M12.8 9.6a1.1 1.1 0 0 0 .22 1.21l.04.04a1.33 1.33 0 1 1-1.88 1.88l-.04-.04a1.1 1.1 0 0 0-1.21-.22 1.1 1.1 0 0 0-.67 1v.11a1.33 1.33 0 1 1-2.66 0v-.06a1.1 1.1 0 0 0-.72-1 1.1 1.1 0 0 0-1.21.22l-.04.04a1.33 1.33 0 1 1-1.88-1.88l.04-.04a1.1 1.1 0 0 0 .22-1.21 1.1 1.1 0 0 0-1-.67h-.11a1.33 1.33 0 1 1 0-2.66h.06a1.1 1.1 0 0 0 1-.72 1.1 1.1 0 0 0-.22-1.21l-.04-.04A1.33 1.33 0 1 1 4.57 2.3l.04.04a1.1 1.1 0 0 0 1.21.22h.05a1.1 1.1 0 0 0 .67-1v-.11a1.33 1.33 0 1 1 2.66 0v.06a1.1 1.1 0 0 0 .67 1 1.1 1.1 0 0 0 1.21-.22l.04-.04a1.33 1.33 0 1 1 1.88 1.88l-.04.04a1.1 1.1 0 0 0-.22 1.21v.05a1.1 1.1 0 0 0 1 .67h.11a1.33 1.33 0 1 1 0 2.66h-.06a1.1 1.1 0 0 0-1 .67Z" />
    </svg>
  );
}

export function Billing(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="1.8" y="3.6" width="12.4" height="8.8" rx="2" />
      <path d="M1.8 6.8h12.4M4.4 10h2.4" />
    </svg>
  );
}

export function Panel(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="1.8" y="2.8" width="12.4" height="10.4" rx="2" />
      <path d="M6.2 2.8v10.4" />
    </svg>
  );
}

export function Alert(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="8" cy="8" r="6.2" />
      <path d="M8 5v3.4M8 10.8h.01" />
    </svg>
  );
}

export function Mail(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="1.8" y="3.4" width="12.4" height="9.2" rx="2" />
      <path d="m2.4 4.6 5.6 4 5.6-4" />
    </svg>
  );
}

export function Eye(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M1.5 8s2.4-4.2 6.5-4.2S14.5 8 14.5 8s-2.4 4.2-6.5 4.2S1.5 8 1.5 8Z" />
      <circle cx="8" cy="8" r="1.9" />
    </svg>
  );
}

export function EyeOff(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6.3 3.97A6.6 6.6 0 0 1 8 3.8c4.1 0 6.5 4.2 6.5 4.2a12 12 0 0 1-1.86 2.4M4.2 4.95A11.8 11.8 0 0 0 1.5 8s2.4 4.2 6.5 4.2a6.7 6.7 0 0 0 2.5-.47" />
      <path d="M6.7 6.73a1.9 1.9 0 0 0 2.62 2.62M2 2l12 12" />
    </svg>
  );
}

export function Spinner(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 1.8a6.2 6.2 0 1 0 6.2 6.2" />
    </svg>
  );
}

export function MailOpen(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M1.8 6.6 8 2.4l6.2 4.2v5.8a1.2 1.2 0 0 1-1.2 1.2H3a1.2 1.2 0 0 1-1.2-1.2V6.6Z" />
      <path d="m1.8 6.6 6.2 4.2 6.2-4.2" />
    </svg>
  );
}

export function Lock(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3.2" y="7" width="9.6" height="6.4" rx="1.6" />
      <path d="M5.6 7V5.2a2.4 2.4 0 0 1 4.8 0V7" />
    </svg>
  );
}

export function ShieldCheck(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 1.8 13 3.6v4.1c0 3.1-2.1 5.4-5 6.5-2.9-1.1-5-3.4-5-6.5V3.6L8 1.8Z" />
      <path d="m5.9 7.9 1.5 1.5 3-3" />
    </svg>
  );
}

/* ---- dashboard ---- */

export function Folder(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M1.8 4.2a1.2 1.2 0 0 1 1.2-1.2h2.8l1.4 1.8h5a1.2 1.2 0 0 1 1.2 1.2v6a1.2 1.2 0 0 1-1.2 1.2H3a1.2 1.2 0 0 1-1.2-1.2V4.2Z" />
    </svg>
  );
}

export function Film(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="1.8" y="2.8" width="12.4" height="10.4" rx="1.6" />
      <path d="M5 2.8v10.4M11 2.8v10.4M1.8 8h12.4" />
    </svg>
  );
}

export function Layers(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 1.8 14.2 5 8 8.2 1.8 5 8 1.8Z" />
      <path d="m2.6 8 5.4 2.8L13.4 8M2.6 11l5.4 2.8L13.4 11" />
    </svg>
  );
}

export function User(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="8" cy="5.6" r="2.8" />
      <path d="M2.8 13.6a5.2 5.2 0 0 1 10.4 0" />
    </svg>
  );
}

export function LogOut(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6 13.4H3.6a1.2 1.2 0 0 1-1.2-1.2V3.8a1.2 1.2 0 0 1 1.2-1.2H6" />
      <path d="m10.4 11.2 3.2-3.2-3.2-3.2M13.6 8H6.2" />
    </svg>
  );
}

export function LifeBuoy(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="8" cy="8" r="6.2" />
      <circle cx="8" cy="8" r="2.4" />
      <path d="m3.6 3.6 2.7 2.7M9.7 9.7l2.7 2.7M12.4 3.6 9.7 6.3M6.3 9.7l-2.7 2.7" />
    </svg>
  );
}

export function Trash(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.6 4.2h10.8M6 4.2V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.2" />
      <path d="M3.9 4.2 4.5 13a1.1 1.1 0 0 0 1.1 1h4.8a1.1 1.1 0 0 0 1.1-1l.6-8.8" />
    </svg>
  );
}

export function Filter(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.2 3.4h11.6L9.4 8.5v4.3l-2.8 1.4V8.5L2.2 3.4Z" />
    </svg>
  );
}

export function Sort(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4.4 2.6v10.8M2.2 11.2l2.2 2.2 2.2-2.2M11.6 13.4V2.6M9.4 4.8l2.2-2.2 2.2 2.2" />
    </svg>
  );
}

export function ExternalLink(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12.6 8.9v3.3a1.2 1.2 0 0 1-1.2 1.2H3.8a1.2 1.2 0 0 1-1.2-1.2V4.6a1.2 1.2 0 0 1 1.2-1.2h3.3" />
      <path d="M10 2.4h3.6V6M7.2 8.8l6.2-6.2" />
    </svg>
  );
}

export function Clock(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="8" cy="8" r="6.2" />
      <path d="M8 4.4V8l2.4 1.4" />
    </svg>
  );
}

export function Refresh(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M13.4 6.8a5.6 5.6 0 0 0-9.6-2.3L2 6.4" />
      <path d="M2.6 9.2a5.6 5.6 0 0 0 9.6 2.3L14 9.6" />
      <path d="M2 2.9v3.5h3.5M14 13.1V9.6h-3.5" />
    </svg>
  );
}

export function Sidebar(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="1.8" y="2.8" width="12.4" height="10.4" rx="2" />
      <path d="M6.4 2.8v10.4" />
    </svg>
  );
}

export function Collapse(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9.6 4.4 6 8l3.6 3.6M13.2 2.8v10.4" />
    </svg>
  );
}

export function Expand(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6.4 4.4 10 8l-3.6 3.6M2.8 2.8v10.4" />
    </svg>
  );
}

export function Bell(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12.2 6.4a4.2 4.2 0 1 0-8.4 0c0 4.2-1.6 5.4-1.6 5.4h11.6s-1.6-1.2-1.6-5.4Z" />
      <path d="M9.2 13.8a1.4 1.4 0 0 1-2.4 0" />
    </svg>
  );
}

export function FileVideo(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9 1.8H4.6a1.2 1.2 0 0 0-1.2 1.2v10a1.2 1.2 0 0 0 1.2 1.2h6.8a1.2 1.2 0 0 0 1.2-1.2V5.2L9 1.8Z" />
      <path d="M8.8 1.9v3.4h3.5M6.6 8.6 9.6 10l-3 1.4V8.6Z" />
    </svg>
  );
}

export function Wallet(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2 5.2a1.4 1.4 0 0 1 1.4-1.4h8.2A1.4 1.4 0 0 1 13 5.2" />
      <rect x="2" y="5.2" width="12" height="7.6" rx="1.6" />
      <circle cx="11" cy="9" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Receipt(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3.4 1.8h9.2v12.4l-1.8-1.1-1.8 1.1-1.8-1.1-1.8 1.1-1.8-1.1-1.8 1.1V1.8h1.6Z" />
      <path d="M5.8 5.4h4.4M5.8 8.2h4.4" />
    </svg>
  );
}

/* ==========================================================================
   Administration. Added in Phase 5 — line icons on the same 16px grid and
   stroke weight as everything above, so the two applications stay coherent.
   ========================================================================== */

export function Chart(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.2 13.2h11.6" />
      <path d="M4.6 11V8.2M7.4 11V4.4M10.2 11V6.4M13 11v-2" />
    </svg>
  );
}

export function Activity(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M1.8 8h2.8l1.7-4.4L8.9 12l1.7-4h3.6" />
    </svg>
  );
}

export function Plug(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6.2 2.2v3.2M9.8 2.2v3.2" />
      <path d="M4.2 5.4h7.6v2.2a3.8 3.8 0 0 1-3.8 3.8 3.8 3.8 0 0 1-3.8-3.8z" />
      <path d="M8 11.4v2.4" />
    </svg>
  );
}

export function Quote(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.4 8.4c0-2.6 1.5-4.4 3.4-5.2M9.4 8.4c0-2.6 1.5-4.4 3.4-5.2" />
      <path d="M2.4 8.4c0 1.5.7 2.6 1.9 2.6 1 0 1.7-.7 1.7-1.6 0-.9-.6-1.6-1.5-1.6" />
      <path d="M9.4 8.4c0 1.5.7 2.6 1.9 2.6 1 0 1.7-.7 1.7-1.6 0-.9-.6-1.6-1.5-1.6" />
    </svg>
  );
}

export function Badge(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="2" y="2" width="12" height="12" rx="3" />
      <path d="M5.4 8h5.2M8 5.4v5.2" />
    </svg>
  );
}

export function Scroll(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3.2 2.4h9.6v11.2H3.2z" />
      <path d="M5.8 5.2h4.4M5.8 8h4.4M5.8 10.8h2.6" />
    </svg>
  );
}

export function Inbox(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.2 8.6 4 3.2h8l1.8 5.4" />
      <path d="M2.2 8.6h3.2l.8 1.6h3.6l.8-1.6h3.2v3.6a1.6 1.6 0 0 1-1.6 1.6H3.8a1.6 1.6 0 0 1-1.6-1.6z" />
    </svg>
  );
}

export function ShieldAlert(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 1.8 13 3.6v4c0 3-2 5.6-5 6.6-3-1-5-3.6-5-6.6v-4z" />
      <path d="M8 5.6v2.6M8 10.6h.01" />
    </svg>
  );
}

export function TrendingUp(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2 12.4 6.2 8l2.8 2.6L13.4 5" />
      <path d="M10.2 5h3.4v3.4" />
    </svg>
  );
}

export function Help(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="8" cy="8" r="6.2" />
      <path d="M6.3 6.2a1.8 1.8 0 1 1 2.4 1.7c-.5.2-.7.6-.7 1.1v.3" />
      <path d="M8 11.6h.01" />
    </svg>
  );
}

export function ImageIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="2" y="3" width="12" height="10" rx="2" />
      <circle cx="5.8" cy="6.4" r="1" />
      <path d="m2.6 11.2 2.8-2.6 2.4 2.2 2-1.8 2.6 2.4" />
    </svg>
  );
}

export function Star(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 2.2 9.7 5.7l3.8.5-2.8 2.7.7 3.8L8 10.9l-3.4 1.8.7-3.8-2.8-2.7 3.8-.5z" />
    </svg>
  );
}

export function History(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.6 8a5.4 5.4 0 1 0 1.6-3.8" />
      <path d="M2.2 2.6v3.2h3.2" />
      <path d="M8 5.2V8l1.9 1.1" />
    </svg>
  );
}

/* ==========================================================================
   Recording formats (hero row and the chips under "Three steps")
   ========================================================================== */

export function Mic(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="5.6" y="1.8" width="4.8" height="7.6" rx="2.4" />
      <path d="M3.4 7.6a4.6 4.6 0 0 0 9.2 0M8 12.2v2" />
    </svg>
  );
}

export function Messages(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.2 4.2a1.6 1.6 0 0 1 1.6-1.6h6a1.6 1.6 0 0 1 1.6 1.6v3.6a1.6 1.6 0 0 1-1.6 1.6H6l-2.6 2v-2A1.6 1.6 0 0 1 2.2 7.8z" />
      <path d="M11.4 6.2h.8a1.6 1.6 0 0 1 1.6 1.6v2.6a1.6 1.6 0 0 1-1.6 1.6h-.4v1.8l-2.2-1.8H8" />
    </svg>
  );
}

export function Presentation(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="1.8" y="2.4" width="12.4" height="8" rx="1.6" />
      <path d="M8 10.4v3.2M5.4 13.6h5.2M5.6 7.6l1.8-2 1.6 1.4 1.8-2.4" />
    </svg>
  );
}

export function Users(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="6" cy="5.4" r="2.4" />
      <path d="M1.8 13.2a4.2 4.2 0 0 1 8.4 0" />
      <path d="M10.4 3.4a2.2 2.2 0 0 1 0 4.2M11.6 9.6a4 4 0 0 1 2.6 3.6" />
    </svg>
  );
}

export function Cap(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M1.6 6.2 8 3l6.4 3.2L8 9.4z" />
      <path d="M4.2 7.6v3.2c0 .9 1.7 1.8 3.8 1.8s3.8-.9 3.8-1.8V7.6M14.4 6.2v4" />
    </svg>
  );
}

export function Broadcast(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="8" cy="8" r="1.8" />
      <path d="M4.6 4.6a4.8 4.8 0 0 0 0 6.8M11.4 4.6a4.8 4.8 0 0 1 0 6.8M2.6 2.6a7.6 7.6 0 0 0 0 10.8M13.4 2.6a7.6 7.6 0 0 1 0 10.8" />
    </svg>
  );
}

/* ==========================================================================
   Marks
   ========================================================================== */

/** The opening double quote that sits above every testimonial. */
export function QuoteMark(props: IconProps) {
  return (
    <svg
      width={16}
      height={12}
      viewBox="0 0 16 12"
      fill="currentColor"
      aria-hidden
      focusable={false}
      {...props}
    >
      <path d="M0 7.4C0 3.4 2.2.9 5.6 0l.7 1.9C4.3 2.6 3.2 4 3.1 5.6c1.4.1 2.5 1.2 2.5 2.6C5.6 9.8 4.6 11 3.2 11 1.3 11 0 9.6 0 7.4z" />
      <path d="M10.4 7.4c0-4 2.2-6.5 5.6-7.4l.7 1.9c-2 .7-3.1 2.1-3.2 3.7 1.4.1 2.5 1.2 2.5 2.6 0 1.6-1 2.8-2.4 2.8-1.9 0-3.2-1.4-3.2-3.6z" />
    </svg>
  );
}

/* ==========================================================================
   Social marks (only rendered when a real, verified profile URL exists)
   ========================================================================== */

export function XSocial(props: IconProps) {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
      focusable={false}
      {...props}
    >
      <path d="M12.3 1.5h2.3L9.9 7.2l5.5 7.3h-4.3L7.7 10.4 3.9 14.5H1.6l5-5.8L1.3 1.5h4.4l3 4 3.6-4zM11.6 13h1.3L4.9 2.9H3.5z" />
    </svg>
  );
}

export function YouTubeSocial(props: IconProps) {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
      focusable={false}
      {...props}
    >
      <path d="M15.2 4.6a1.9 1.9 0 0 0-1.3-1.3C12.7 3 8 3 8 3s-4.7 0-5.9.3a1.9 1.9 0 0 0-1.3 1.3C.5 5.8.5 8 .5 8s0 2.2.3 3.4a1.9 1.9 0 0 0 1.3 1.3C3.3 13 8 13 8 13s4.7 0 5.9-.3a1.9 1.9 0 0 0 1.3-1.3c.3-1.2.3-3.4.3-3.4s0-2.2-.3-3.4zM6.5 10.3V5.7L10.4 8z" />
    </svg>
  );
}

export function LinkedInSocial(props: IconProps) {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden
      focusable={false}
      {...props}
    >
      <path d="M3.4 14.5H.9V5.4h2.5zM2.2 4.1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM14.5 14.5H12V10c0-1.1-.4-1.8-1.4-1.8-.7 0-1.2.5-1.4 1-.1.2-.1.5-.1.8v4.5H6.7V5.4h2.4v1.2c.3-.5 1.1-1.3 2.6-1.3 1.9 0 2.8 1.2 2.8 3.7z" />
    </svg>
  );
}
