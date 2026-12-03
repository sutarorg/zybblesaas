"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { DASHBOARD_NAV } from "@/content/dashboard-nav";
import { AppSidebar, type AppNavGroup } from "@/components/layout/AppSidebar";
import {
  Film,
  Folder,
  Home,
  Layers,
  LifeBuoy,
  LogOut,
  Receipt,
  Settings,
  Upload,
  User,
  Wallet,
} from "@/components/ui/Icons";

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

const GROUPS: AppNavGroup[] = DASHBOARD_NAV.map((group) => ({
  id: group.id,
  label: group.label,
  items: group.items.map((item) => ({ ...item, icon: ICONS[item.icon] })),
}));

/**
 * Customer dashboard navigation.
 *
 * The rail itself is `AppSidebar`, shared with the admin panel so the two
 * shells cannot drift apart; this file only supplies the dashboard's data
 * and its pinned account links.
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
    <AppSidebar
      id="dashboard-sidebar"
      label="Dashboard"
      navLabel="Dashboard sections"
      homeHref="/dashboard"
      homeLabel="Zybble dashboard"
      searchLabel="Search dashboard"
      groups={GROUPS}
      collapsed={collapsed}
      onToggleCollapse={onToggleCollapse}
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
      onOpenSearch={onOpenSearch}
      footer={({ collapsed: isCollapsed, onCloseMobile: close }) => (
        <>
          <Link
            href="/help-center"
            onClick={close}
            title={isCollapsed ? "Help & Support" : undefined}
            className={cn(
              "flex h-10 items-center gap-2.5 rounded-control px-2.5 text-base text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink",
              isCollapsed && "justify-center px-0",
            )}
          >
            <LifeBuoy className="size-[1.125rem] shrink-0 text-muted" />
            {!isCollapsed ? (
              <span>Help &amp; Support</span>
            ) : (
              <span className="sr-only">Help and Support</span>
            )}
          </Link>

          <div className="mt-2 border-t border-line pt-2">
            <Link
              href="/dashboard/settings/profile"
              onClick={close}
              title={isCollapsed ? "Your profile" : undefined}
              className={cn(
                "flex h-12 items-center gap-2.5 rounded-control px-2 transition-colors duration-150 hover:bg-surface-2",
                isCollapsed && "justify-center px-0",
              )}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-surface-2 text-muted">
                <User className="size-4" />
              </span>
              {!isCollapsed ? (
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
              onClick={close}
              title={isCollapsed ? "Sign out" : undefined}
              className={cn(
                "mt-0.5 flex h-10 items-center gap-2.5 rounded-control px-2.5 text-base text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink",
                isCollapsed && "justify-center px-0",
              )}
            >
              <LogOut className="size-[1.125rem] shrink-0 text-muted" />
              {!isCollapsed ? (
                <span>Sign out</span>
              ) : (
                <span className="sr-only">Sign out</span>
              )}
            </Link>
          </div>
        </>
      )}
    />
  );
}
