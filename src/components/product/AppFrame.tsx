import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ZybbleMark } from "@/components/ui/Logo";
import {
  Billing,
  Clip,
  Grid,
  Home,
  Library,
  Panel,
  Search,
  Settings,
  Upload,
} from "@/components/ui/Icons";

/**
 * A real, rendered Zybble application frame — not a screenshot, not generated
 * artwork. It is built from the same tokens as the rest of the site so the
 * marketing preview and the product stay honest about each other.
 *
 * Layout follows the supplied dashboard reference: persistent left sidebar,
 * brand at the top, search with a keyboard shortcut, grouped navigation
 * labels, one selected item on a soft background, a thin top header, a page
 * title with a subtitle and the primary action aligned right.
 */

type NavGroup = {
  label: string | null;
  items: Array<{
    label: string;
    icon: "home" | "upload" | "library" | "clip" | "grid";
    active?: boolean;
  }>;
};

const ICONS = {
  home: Home,
  upload: Upload,
  library: Library,
  clip: Clip,
  grid: Grid,
} as const;

const DEFAULT_NAV: NavGroup[] = [
  { label: null, items: [{ label: "Overview", icon: "home" }] },
  {
    label: "Create",
    items: [
      { label: "Upload", icon: "upload" },
      { label: "Projects", icon: "library" },
      { label: "Clips", icon: "clip", active: true },
    ],
  },
  {
    label: "Workspace",
    items: [{ label: "Captions", icon: "grid" }],
  },
];

export function AppFrame({
  title,
  subtitle,
  action,
  children,
  nav = DEFAULT_NAV,
  className,
  compact = false,
}: {
  title: string;
  subtitle: string;
  action: string;
  children: ReactNode;
  nav?: NavGroup[];
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex w-full overflow-hidden rounded-[0.875rem] border border-line bg-white text-left",
        className,
      )}
      // Decorative: the surrounding section headings carry the meaning.
      aria-hidden="true"
    >
      {/* ---- sidebar ---- */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col justify-between border-r border-line bg-white px-2.5 py-3 sm:flex",
          compact ? "w-[9.5rem]" : "w-[10.5rem] lg:w-[11.5rem]",
        )}
      >
        <div>
          <div className="flex items-center gap-1.5 px-1.5 pb-3">
            <ZybbleMark className="size-[1.125rem]" />
            <span className="text-[0.6875rem] font-bold uppercase tracking-[0.06em] text-ink">
              ZYBBLE
            </span>
          </div>

          <div className="mb-3 flex items-center gap-1.5 rounded-[0.4375rem] bg-surface px-2 py-[0.4375rem]">
            <Search className="size-3 text-muted" />
            <span className="text-[0.625rem] text-muted">Search</span>
            <kbd className="ml-auto rounded-[0.25rem] border border-line bg-white px-1 py-px font-sans text-[0.5625rem] font-medium text-muted">
              ⌘K
            </kbd>
          </div>

          <nav className="flex flex-col gap-3">
            {nav.map((group, groupIndex) => (
              <div key={group.label ?? `group-${groupIndex}`}>
                {group.label ? (
                  <p className="px-1.5 pb-1 text-[0.5625rem] font-medium uppercase tracking-[0.07em] text-muted">
                    {group.label}
                  </p>
                ) : null}
                <ul className="flex flex-col gap-px">
                  {group.items.map((item) => {
                    const Icon = ICONS[item.icon];
                    return (
                      <li key={item.label}>
                        <span
                          className={cn(
                            "flex items-center gap-1.5 rounded-[0.4375rem] px-1.5 py-[0.375rem] text-[0.65625rem]",
                            item.active
                              ? "bg-surface-2 font-medium text-ink"
                              : "text-body",
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-3",
                              item.active ? "text-violet" : "text-muted",
                            )}
                          />
                          {item.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <ul className="flex flex-col gap-px">
          <li>
            <span className="flex items-center gap-1.5 rounded-[0.4375rem] px-1.5 py-[0.375rem] text-[0.65625rem] text-body">
              <Billing className="size-3 text-muted" />
              Billing
            </span>
          </li>
          <li>
            <span className="flex items-center gap-1.5 rounded-[0.4375rem] px-1.5 py-[0.375rem] text-[0.65625rem] text-body">
              <Settings className="size-3 text-muted" />
              Settings
            </span>
          </li>
        </ul>
      </aside>

      {/* ---- main ---- */}
      <div className="min-w-0 flex-1 bg-white">
        <div className="flex h-9 items-center justify-between border-b border-line px-3">
          <Panel className="size-3.5 text-muted" />
          <div className="flex items-center gap-2">
            <span className="rounded-pill bg-violet-light px-2 py-[0.1875rem] text-[0.59375rem] font-medium text-violet">
              240 credits
            </span>
            <span className="size-[1.375rem] rounded-pill bg-surface-2" />
          </div>
        </div>

        <div className="px-3.5 py-3.5 sm:px-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[0.9375rem] font-semibold tracking-[-0.02em] text-ink">
                {title}
              </p>
              <p className="mt-0.5 truncate text-[0.65625rem] text-body">
                {subtitle}
              </p>
            </div>
            <span className="flex h-7 shrink-0 items-center gap-1 rounded-pill bg-violet px-2.5 text-[0.65625rem] font-medium text-white">
              <span aria-hidden="true">+</span>
              {action}
            </span>
          </div>

          <div className="mt-3.5">{children}</div>
        </div>
      </div>
    </div>
  );
}
