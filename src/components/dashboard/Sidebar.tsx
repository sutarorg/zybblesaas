"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { DASHBOARD_NAV } from "@/content/dashboard-nav";
import { ZybbleMark } from "@/components/ui/Logo";
import {
  Close,
  Collapse,
  Expand,
  Film,
  Folder,
  Home,
  Layers,
  LifeBuoy,
  LogOut,
  Receipt,
  Search,
  Settings,
  Upload,
  User,
  Wallet,
} from "@/components/ui/Icons";

/** The platform never changes mid-session, so there is nothing to subscribe to. */
const subscribeNothing = () => () => {};
const readShortcutLabel = () =>
  /Mac|iPhone|iPad/.test(navigator.platform ?? "") ? "⌘ K" : "Ctrl K";
const serverShortcutLabel = () => "Ctrl K";

const ICONS = {
  home: Home,
  folder: Folder,
  upload: Upload,
  layers: Layers,
  film: Film,
  wallet: Wallet,
  receipt: Receipt,
  settings: Settings,
} as const;

/**
 * Left navigation.
 *
 * Follows the supplied reference: brand at the top, a search row with its
 * keyboard shortcut, grouped sections with small uppercase labels, line
 * icons, and account links pinned to the bottom. The selected item uses the
 * brand's light violet rather than the reference's grey, per the Zybble
 * palette.
 *
 * Two presentations, one component: a persistent column from `lg` up, and an
 * off-canvas drawer below it.
 */
export function Sidebar({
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
  return (
    <>
      {/* Drawer scrim */}
      <div
        hidden={!mobileOpen}
        onClick={onCloseMobile}
        className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px] lg:hidden"
        aria-hidden="true"
      />

      <aside
        id="dashboard-sidebar"
        aria-label="Dashboard"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-line bg-white",
          "transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
          collapsed ? "lg:w-[76px]" : "lg:w-[232px]",
        )}
      >
        <SidebarBody
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          onCloseMobile={onCloseMobile}
          onOpenSearch={onOpenSearch}
        />
      </aside>
    </>
  );
}

function SidebarBody({
  collapsed,
  onToggleCollapse,
  onCloseMobile,
  onOpenSearch,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onOpenSearch: () => void;
}) {
  const pathname = usePathname();

  // Platform is a browser-only fact, so it is read as an external store
  // rather than copied into state by an effect. The server snapshot is the
  // Ctrl label, which is what the server renders.
  const shortcut = useSyncExternalStore(
    subscribeNothing,
    readShortcutLabel,
    serverShortcutLabel,
  );

  const isActive = (href: string, prefix?: string) =>
    prefix ? pathname === href || pathname.startsWith(`${prefix}/`) : pathname === href;

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* ---- brand + controls ----
           Collapsed, the rail is 76px wide: the wordmark and the toggle
           cannot share a row without one of them being clipped, so the
           toggle moves to its own centred row underneath. */}
      <div
        className={cn(
          "flex shrink-0 items-center gap-2",
          collapsed ? "h-16 justify-center px-2" : "h-16 px-4",
        )}
      >
        <Link
          href="/dashboard"
          className="flex min-w-0 items-center gap-2 rounded-control"
          aria-label="Zybble dashboard"
        >
          <ZybbleMark className="size-7 shrink-0" />
          {!collapsed ? (
            <span className="truncate text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink">
              Zybble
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
      <div className="px-3 pb-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className={cn(
            "flex h-10 w-full items-center gap-2 rounded-control bg-surface text-sm text-muted",
            "transition-colors duration-150 hover:bg-surface-2 hover:text-body",
            collapsed ? "justify-center px-0" : "px-3",
          )}
        >
          <Search className="size-4 shrink-0" />
          {!collapsed ? (
            <>
              <span>Search</span>
              <kbd className="ml-auto rounded-[5px] border border-line bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted">
                {shortcut}
              </kbd>
            </>
          ) : (
            <span className="sr-only">Search</span>
          )}
        </button>
      </div>

      {/* ---- groups ---- */}
      <nav className="flex-1 px-3 pb-4">
        {DASHBOARD_NAV.map((group) => (
          <div key={group.id} className="mt-4 first:mt-2">
            {group.label && !collapsed ? (
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-muted">
                {group.label}
              </p>
            ) : null}
            {group.label && collapsed ? (
              <div className="mx-2 mb-2 border-t border-line" aria-hidden="true" />
            ) : null}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon];
                const active = isActive(item.href, item.matchPrefix);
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
      <div className="shrink-0 border-t border-line px-3 py-3">
        <Link
          href="/help-center"
          onClick={onCloseMobile}
          title={collapsed ? "Help & Support" : undefined}
          className={cn(
            "flex h-10 items-center gap-2.5 rounded-control px-2.5 text-base text-body transition-colors duration-150 hover:bg-surface hover:text-ink",
            collapsed && "justify-center px-0",
          )}
        >
          <LifeBuoy className="size-[18px] shrink-0 text-muted" />
          {!collapsed ? <span>Help &amp; Support</span> : <span className="sr-only">Help and Support</span>}
        </Link>

        <div className="mt-2 border-t border-line pt-2">
          <Link
            href="/dashboard/settings/profile"
            onClick={onCloseMobile}
            title={collapsed ? "Your profile" : undefined}
            className={cn(
              "flex h-12 items-center gap-2.5 rounded-control px-2 transition-colors duration-150 hover:bg-surface",
              collapsed && "justify-center px-0",
            )}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-surface-2 text-muted">
              <User className="size-4" />
            </span>
            {!collapsed ? (
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-base font-medium text-ink">
                  Your profile
                </span>
                <span className="block truncate text-xs text-muted">
                  Not signed in
                </span>
              </span>
            ) : (
              <span className="sr-only">Your profile</span>
            )}
          </Link>

          <Link
            href="/login"
            onClick={onCloseMobile}
            title={collapsed ? "Sign out" : undefined}
            className={cn(
              "mt-0.5 flex h-10 items-center gap-2.5 rounded-control px-2.5 text-base text-body transition-colors duration-150 hover:bg-surface hover:text-ink",
              collapsed && "justify-center px-0",
            )}
          >
            <LogOut className="size-[18px] shrink-0 text-muted" />
            {!collapsed ? <span>Sign out</span> : <span className="sr-only">Sign out</span>}
          </Link>
        </div>
      </div>
    </div>
  );
}
