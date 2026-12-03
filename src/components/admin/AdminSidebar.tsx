"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import {
  ADMIN_NAV,
  ADMIN_NAV_FOOTER,
  type AdminNavItem,
} from "@/content/admin-nav";
import { ZybbleMark } from "@/components/ui/Logo";
import {
  Activity,
  Badge,
  Billing,
  Chart,
  Clip,
  Close,
  Collapse,
  ExternalLink,
  Expand,
  Film,
  Home,
  Inbox,
  Layers,
  LogOut,
  Plug,
  Quote,
  Scroll,
  Search,
  Settings,
  ShieldCheck,
  User,
  Wallet,
} from "@/components/ui/Icons";

const ICONS: Record<AdminNavItem["icon"], typeof Home> = {
  home: Home,
  user: User,
  wallet: Wallet,
  billing: Billing,
  chart: Chart,
  layers: Layers,
  film: Film,
  activity: Activity,
  plug: Plug,
  clip: Clip,
  quote: Quote,
  badge: Badge,
  inbox: Inbox,
  settings: Settings,
  shield: ShieldCheck,
  scroll: Scroll,
};

/** The platform never changes mid-session, so there is nothing to subscribe to. */
const subscribeNothing = () => () => {};
const readShortcutLabel = () =>
  /Mac|iPhone|iPad/.test(navigator.platform ?? "") ? "⌘ K" : "Ctrl K";
const serverShortcutLabel = () => "Ctrl K";

/**
 * Administration navigation rail.
 *
 * Wider than the customer rail because the labels are operational
 * ("Contact Submissions", "Background Jobs") and truncating a name that
 * identifies a system surface is worse than spending 16 extra pixels.
 *
 * Collapsed, the same problem the customer rail hit appears: a 76px column
 * cannot hold a logo, a gap and a toggle on one row. The toggle moves to its
 * own centred row underneath, so nothing is clipped.
 */
export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenSearch,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSearch: () => void;
}) {
  const pathname = usePathname();
  const shortcut = useSyncExternalStore(
    subscribeNothing,
    readShortcutLabel,
    serverShortcutLabel,
  );

  const isActive = (item: AdminNavItem) =>
    item.matchPrefix
      ? pathname === item.href || pathname.startsWith(`${item.matchPrefix}/`)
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
        id="admin-sidebar"
        aria-label="Administration"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[288px] flex-col border-r border-line bg-white",
          "transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0 lg:transition-[width]",
          collapsed ? "lg:w-[76px]" : "lg:w-[248px]",
        )}
      >
        <div className="flex h-full flex-col">
          {/* ---- brand ---- */}
          <div
            className={cn(
              "flex shrink-0 items-center gap-2",
              collapsed ? "h-16 justify-center px-2" : "h-16 px-4",
            )}
          >
            <Link
              href="/admin"
              className="flex min-w-0 items-center gap-2 rounded-control"
              aria-label="Zybble administration"
            >
              <ZybbleMark className="size-7 shrink-0" />
              {!collapsed ? (
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink">
                    Zybble
                  </span>
                  <span className="truncate text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                    Administration
                  </span>
                </span>
              ) : null}
            </Link>

            {!collapsed ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="ml-auto hidden size-8 shrink-0 items-center justify-center rounded-control text-muted transition-colors duration-150 hover:bg-surface hover:text-ink lg:flex"
              >
                <span className="sr-only">Collapse sidebar</span>
                <Collapse className="size-4" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={onCloseMobile}
              className="ml-auto flex size-9 shrink-0 items-center justify-center rounded-control text-body transition-colors duration-150 hover:bg-surface lg:hidden"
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
                className="flex size-9 items-center justify-center rounded-control text-muted transition-colors duration-150 hover:bg-surface hover:text-ink"
              >
                <span className="sr-only">Expand sidebar</span>
                <Expand className="size-4" />
              </button>
            </div>
          ) : null}

          {/* ---- search ---- */}
          <div className="shrink-0 px-3 pb-3">
            <button
              type="button"
              onClick={onOpenSearch}
              className={cn(
                "flex h-10 w-full items-center gap-2 rounded-control bg-surface text-sm text-muted",
                "transition-colors duration-150 hover:bg-surface-2 hover:text-body",
                collapsed && "justify-center px-0",
              )}
            >
              <Search className="size-4 shrink-0" />
              {!collapsed ? (
                <>
                  <span className="flex-1 text-left">Search</span>
                  <kbd className="rounded-control border border-line bg-white px-1.5 py-0.5 text-[10px] font-medium text-muted">
                    {shortcut}
                  </kbd>
                </>
              ) : null}
              <span className="sr-only">Search administration</span>
            </button>
          </div>

          {/* ---- groups ---- */}
          <nav
            aria-label="Administration sections"
            className="min-h-0 flex-1 overflow-y-auto pb-4"
          >
            {ADMIN_NAV.map((group) => (
              <div key={group.id} className="mb-3">
                {!collapsed ? (
                  <p className="px-4 pb-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                    {group.label}
                  </p>
                ) : (
                  <div
                    aria-hidden="true"
                    className="mx-3 mb-2 border-t border-line"
                  />
                )}
                <ul className="flex flex-col gap-0.5 px-2">
                  {group.items.map((item) => {
                    const Icon = ICONS[item.icon];
                    const active = isActive(item);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          title={collapsed ? item.label : undefined}
                          className={cn(
                            "flex h-9 items-center gap-2.5 rounded-control px-3 text-sm transition-colors duration-150",
                            collapsed && "justify-center px-0",
                            active
                              ? "bg-violet-light font-medium text-ink"
                              : "text-body hover:bg-surface hover:text-ink",
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-[18px] shrink-0",
                              active ? "text-violet" : "text-muted",
                            )}
                          />
                          {!collapsed ? (
                            <span className="truncate">{item.label}</span>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* ---- pinned ---- */}
          <div className="shrink-0 border-t border-line p-2">
            <ul className="flex flex-col gap-0.5">
              {ADMIN_NAV_FOOTER.map((item) => {
                const Icon = item.icon === "external" ? ExternalLink : LogOut;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "flex h-9 items-center gap-2.5 rounded-control px-3 text-sm text-body transition-colors duration-150 hover:bg-surface hover:text-ink",
                        collapsed && "justify-center px-0",
                      )}
                    >
                      <Icon className="size-[18px] shrink-0 text-muted" />
                      {!collapsed ? <span>{item.label}</span> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </aside>
    </>
  );
}
