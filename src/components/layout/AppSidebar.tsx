"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { cn } from "@/lib/cn";
import { ZybbleMark } from "@/components/ui/Logo";
import { Close, Collapse, Expand, Search } from "@/components/ui/Icons";

/** The platform never changes mid-session, so there is nothing to subscribe to. */
const subscribeNothing = () => () => {};
const readShortcutLabel = () =>
  /Mac|iPhone|iPad/.test(navigator.platform ?? "") ? "⌘ K" : "Ctrl K";
const serverShortcutLabel = () => "Ctrl K";

export type AppNavIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type AppNavItem = {
  label: string;
  href: string;
  icon: AppNavIcon;
  /** Matched with startsWith so detail pages keep the parent active. */
  matchPrefix?: string;
};

export type AppNavGroup = {
  id: string;
  /** `null` renders a group with no heading. */
  label: string | null;
  items: AppNavItem[];
};

/**
 * Rail widths shared by every application shell, in one place so the sidebar
 * and the content column can never drift apart.
 *
 * Each width is written for exactly one breakpoint range (`max-lg` or `lg`),
 * so no two of them can ever apply at the same time and the winner never
 * depends on stylesheet order.
 */
export const APP_RAIL = {
  drawer: "max-lg:w-[17rem]",
  expanded: "lg:w-[16rem]",
  collapsed: "lg:w-[4.75rem]",
} as const;

/**
 * The two colour schemes the rail is drawn in.
 *
 * `light` is the admin panel. `dark` is the customer dashboard: a navy rail
 * beside the light working column, so navigation and content are told apart
 * at a glance and the balance card at the bottom stands out.
 *
 * The dark values are the `--color-rail-*` tokens from globals.css, which
 * are a separate scale from the page neutrals because each pair is chosen
 * for its contrast against the rail and would not hold on the canvas.
 */
const TONES = {
  light: {
    rail: "bg-surface",
    wordmark: "text-ink",
    subtitle: "text-muted",
    control: "text-muted hover:bg-surface-2 hover:text-ink",
    search: "bg-white text-muted hover:bg-surface-2 hover:text-body",
    kbd: "bg-surface text-muted",
    groupLabel: "text-muted",
    rule: "border-line",
    item: "text-body hover:bg-surface-2 hover:text-ink",
    itemActive: "bg-violet-light font-medium text-ink",
    icon: "text-muted",
    iconActive: "text-violet",
    footer: "border-line",
  },
  dark: {
    rail: "bg-rail",
    wordmark: "text-rail-text",
    subtitle: "text-rail-muted",
    control: "text-rail-muted hover:bg-white/8 hover:text-rail-text",
    search: "bg-rail-raised text-rail-muted hover:bg-white/8 hover:text-rail-text",
    kbd: "bg-white/8 text-rail-muted",
    groupLabel: "text-rail-muted",
    rule: "border-rail-line",
    item: "text-rail-muted hover:bg-white/8 hover:text-rail-text",
    itemActive: "bg-violet font-medium text-white",
    icon: "text-rail-muted",
    iconActive: "text-white",
    footer: "border-rail-line",
  },
} as const;

export type AppSidebarTone = keyof typeof TONES;

/**
 * The navigation rail used by the customer dashboard and the admin panel.
 *
 * One component for both, because they are the same surface: brand at the
 * top, a search row with its keyboard shortcut, grouped sections with small
 * uppercase labels, line icons, and a pinned footer. Only the data and the
 * tone differ between the two shells.
 *
 * Two presentations: a persistent column from `lg` up, and an off-canvas
 * drawer below it.
 */
export function AppSidebar({
  id,
  label,
  navLabel,
  homeHref,
  homeLabel,
  subtitle,
  searchLabel,
  groups,
  footer,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenSearch,
  tone = "light",
  navigationScrollbar = "thin",
}: {
  id: string;
  /** Accessible name of the rail, e.g. "Dashboard". */
  label: string;
  /** Accessible name of the section list, e.g. "Dashboard sections". */
  navLabel: string;
  homeHref: string;
  homeLabel: string;
  /** Small line under the wordmark, e.g. "Administration". */
  subtitle?: string;
  searchLabel: string;
  groups: AppNavGroup[];
  footer: (context: {
    collapsed: boolean;
    onCloseMobile: () => void;
  }) => ReactNode;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSearch: () => void;
  tone?: AppSidebarTone;
  /**
   * Whether the section list shows a scrollbar when it is taller than the
   * rail. `hidden` leaves it scrollable — by wheel, trackpad and keyboard —
   * but draws no bar, for a rail whose sections are short enough that a bar
   * is noise rather than information.
   */
  navigationScrollbar?: "thin" | "hidden";
}) {
  const pathname = usePathname();
  const t = TONES[tone];

  // Platform is a browser-only fact, so it is read as an external store
  // rather than copied into state by an effect. The server snapshot is the
  // Ctrl label, which is what the server renders.
  const shortcut = useSyncExternalStore(
    subscribeNothing,
    readShortcutLabel,
    serverShortcutLabel,
  );

  // A prefix match keeps the parent active on detail pages, but it must not
  // light up alongside a sibling that matches the path exactly:
  // `/dashboard/projects/new` belongs to "New clips", not to both.
  const exactHrefs = new Set(
    groups.flatMap((group) => group.items.map((item) => item.href)),
  );

  const isActive = (item: AppNavItem) =>
    item.matchPrefix
      ? pathname === item.href ||
        (pathname.startsWith(`${item.matchPrefix}/`) && !exactHrefs.has(pathname))
      : pathname === item.href;

  return (
    <>
      {/* Backdrop — below the drawer so the drawer stays clickable. */}
      <div
        aria-hidden="true"
        onClick={onCloseMobile}
        className={cn(
          "fixed inset-0 z-40 bg-ink/40 transition-opacity duration-200 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id={id}
        aria-label={label}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col",
          t.rail,
          "transition-[width,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
          APP_RAIL.drawer,
          collapsed ? APP_RAIL.collapsed : APP_RAIL.expanded,
        )}
      >
        {/* The rail itself never scrolls. Brand, search and the pinned footer
            stay where they are and only the section list moves, so the
            account controls at the bottom cannot be pushed off-screen by a
            long navigation on a short window. `overflow-clip` rather than
            `overflow-hidden`: a hidden box is still a scroll container and
            the browser would scroll it to reveal a focused link further
            down the list, which slid the brand and the footer out of view. */}
        <div className="flex h-full flex-col overflow-clip">
          {/* ---- brand + controls ----
               Collapsed, the rail is too narrow for the wordmark and the
               toggle to share a row, so the toggle moves to its own centred
               row underneath. */}
          <div
            className={cn(
              "flex shrink-0 items-center gap-2",
              collapsed ? "h-16 justify-center px-2" : "h-16 px-4",
            )}
          >
            <Link
              href={homeHref}
              className="flex min-w-0 items-center gap-2 rounded-control"
              aria-label={homeLabel}
            >
              <ZybbleMark className="size-7 shrink-0" />
              {!collapsed ? (
                <span className="flex min-w-0 flex-col leading-tight">
                  <span
                    className={cn(
                      "truncate text-[1.0625rem] font-bold uppercase tracking-[0.06em]",
                      t.wordmark,
                    )}
                  >
                    ZYBBLE
                  </span>
                  {subtitle ? (
                    <span
                      className={cn(
                        "truncate text-[0.625rem] font-medium uppercase tracking-[0.12em]",
                        t.subtitle,
                      )}
                    >
                      {subtitle}
                    </span>
                  ) : null}
                </span>
              ) : null}
            </Link>

            {!collapsed ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                className={cn(
                  "ml-auto hidden size-8 shrink-0 items-center justify-center rounded-control transition-colors duration-150 lg:flex",
                  t.control,
                )}
              >
                <span className="sr-only">Collapse sidebar</span>
                <Collapse className="size-4" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={onCloseMobile}
              className={cn(
                "ml-auto flex size-9 shrink-0 items-center justify-center rounded-control transition-colors duration-150 lg:hidden",
                t.control,
              )}
            >
              <span className="sr-only">Close navigation</span>
              <Close className="size-4" />
            </button>
          </div>

          {collapsed ? (
            <div className="hidden shrink-0 justify-center pb-2 lg:flex">
              <button
                type="button"
                onClick={onToggleCollapse}
                className={cn(
                  "flex size-9 items-center justify-center rounded-control transition-colors duration-150",
                  t.control,
                )}
              >
                <span className="sr-only">Expand sidebar</span>
                <Expand className="size-4" />
              </button>
            </div>
          ) : null}

          {/* ---- search ---- */}
          <div className="shrink-0 px-3 pb-2">
            <button
              type="button"
              onClick={onOpenSearch}
              className={cn(
                "flex h-10 w-full items-center gap-2 rounded-control text-sm transition-colors duration-150",
                t.search,
                collapsed ? "justify-center px-0" : "px-3",
              )}
            >
              <Search className="size-4 shrink-0" />
              {!collapsed ? (
                <>
                  <span>Search</span>
                  <kbd
                    className={cn(
                      "ml-auto rounded-[0.3125rem] px-1.5 py-0.5 font-sans text-[0.625rem] font-medium",
                      t.kbd,
                    )}
                  >
                    {shortcut}
                  </kbd>
                </>
              ) : (
                <span className="sr-only">{searchLabel}</span>
              )}
            </button>
          </div>

          {/* ---- groups ---- */}
          <nav
            aria-label={navLabel}
            className={cn(
              navigationScrollbar === "hidden"
                ? "no-scrollbar"
                : "thin-scrollbar",
              "min-h-0 flex-1 overflow-y-auto px-3 pb-4",
            )}
          >
            {groups.map((group) => (
              <div key={group.id} className="mt-4 first:mt-2">
                {group.label && !collapsed ? (
                  <p
                    className={cn(
                      "px-2 pb-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.07em]",
                      t.groupLabel,
                    )}
                  >
                    {group.label}
                  </p>
                ) : null}
                {group.label && collapsed ? (
                  <div
                    aria-hidden="true"
                    className={cn("mx-2 mb-2 border-t", t.rule)}
                  />
                ) : null}
                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onCloseMobile}
                          aria-current={active ? "page" : undefined}
                          title={collapsed ? item.label : undefined}
                          className={cn(
                            "flex h-10 items-center gap-2.5 rounded-control px-2.5 text-base transition-colors duration-150",
                            collapsed && "justify-center px-0",
                            active ? t.itemActive : t.item,
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-[1.125rem] shrink-0",
                              active ? t.iconActive : t.icon,
                            )}
                          />
                          {!collapsed ? (
                            <span className="truncate">{item.label}</span>
                          ) : (
                            <span className="sr-only">{item.label}</span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* ---- pinned bottom ---- */}
          <div className={cn("shrink-0 border-t px-3 py-3", t.footer)}>
            {footer({ collapsed, onCloseMobile })}
          </div>
        </div>
      </aside>
    </>
  );
}
