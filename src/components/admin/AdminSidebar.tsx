"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  ADMIN_NAV,
  ADMIN_NAV_FOOTER,
  type AdminNavItem,
} from "@/content/admin-nav";
import { AppSidebar, type AppNavGroup } from "@/components/layout/AppSidebar";
import {
  Activity,
  Badge,
  Billing,
  Chart,
  Clip,
  ExternalLink,
  Film,
  Home,
  Inbox,
  Layers,
  LogOut,
  Plug,
  Quote,
  Scroll,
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

const GROUPS: AppNavGroup[] = ADMIN_NAV.map((group) => ({
  id: group.id,
  label: group.label,
  items: group.items.map((item) => ({ ...item, icon: ICONS[item.icon] })),
}));

/**
 * Administration navigation.
 *
 * The rail itself is `AppSidebar`, shared with the customer dashboard so the
 * two shells cannot drift apart; this file only supplies the admin data and
 * its pinned footer links.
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
  return (
    <AppSidebar
      id="admin-sidebar"
      label="Administration"
      navLabel="Administration sections"
      homeHref="/admin"
      homeLabel="Zybble administration"
      subtitle="Administration"
      searchLabel="Search administration"
      groups={GROUPS}
      collapsed={collapsed}
      onToggleCollapse={onToggleCollapse}
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
      onOpenSearch={onOpenSearch}
      footer={({ collapsed: isCollapsed, onCloseMobile: close }) => (
        <ul className="flex flex-col gap-0.5">
          {ADMIN_NAV_FOOTER.map((item) => {
            const Icon = item.icon === "external" ? ExternalLink : LogOut;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  title={isCollapsed ? item.label : undefined}
                  className={cn(
                    "flex h-10 items-center gap-2.5 rounded-control px-2.5 text-base text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink",
                    isCollapsed && "justify-center px-0",
                  )}
                >
                  <Icon className="size-[1.125rem] shrink-0 text-muted" />
                  {!isCollapsed ? (
                    <span>{item.label}</span>
                  ) : (
                    <span className="sr-only">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    />
  );
}
