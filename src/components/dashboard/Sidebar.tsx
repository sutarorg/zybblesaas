"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { DASHBOARD_NAV } from "@/content/dashboard-nav";
import { formatCredits } from "@/lib/dashboard/format";
import type { Account, CreditBalance } from "@/lib/dashboard/types";
import { AppSidebar, type AppNavGroup } from "@/components/layout/AppSidebar";
import {
  Film,
  Folder,
  Home,
  Layers,
  LifeBuoy,
  LogOut,
  Plus,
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
  balance,
  account,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSearch: () => void;
  balance: CreditBalance | null;
  account: Account | null;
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
          <BalanceCard
            balance={balance}
            collapsed={isCollapsed}
            onNavigate={close}
          />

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
                    {account?.fullName || "Your profile"}
                  </span>
                  <span className="block truncate text-xs text-muted">
                    {account?.email || "Not signed in"}
                  </span>
                </span>
              ) : (
                <span className="sr-only">
                  {account ? `Your profile, ${account.email}` : "Your profile"}
                </span>
              )}
            </Link>

            <form method="post" action="/api/auth/signout" className="mt-0.5">
              <button
                type="submit"
                title={isCollapsed ? "Sign out" : undefined}
                className={cn(
                  "flex h-10 w-full items-center gap-2.5 rounded-control px-2.5 text-base text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink",
                  isCollapsed && "justify-center px-0",
                )}
              >
                <LogOut className="size-[1.125rem] shrink-0 text-muted" />
                {!isCollapsed ? (
                  <span>Sign out</span>
                ) : (
                  <span className="sr-only">Sign out</span>
                )}
              </button>
            </form>
          </div>
        </>
      )}
    />
  );
}

/**
 * The balance card pinned above the account links.
 *
 * It answers the two questions a customer has between jobs — "what have I
 * got left" and "where do I get more" — without opening a page. Credits are
 * spent at one per started minute of source video, so the balance is also
 * shown as the amount of recording it covers; that is a fact about the
 * pricing, not a forecast.
 *
 * A balance that could not be read is shown as a dash. A guessed number in
 * the navigation would be worse than no number.
 */
function BalanceCard({
  balance,
  collapsed,
  onNavigate,
}: {
  balance: CreditBalance | null;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const available = balance?.available ?? null;
  const minutes = available ?? 0;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const covers =
    hours > 0
      ? `About ${hours} h ${rest} min of source video`
      : `About ${rest} min of source video`;

  if (collapsed) {
    return (
      <Link
        href="/dashboard/credits#top-up"
        onClick={onNavigate}
        title={available === null ? "Credits" : `${formatCredits(available)} credits`}
        className="mb-2 flex h-10 items-center justify-center rounded-control bg-violet-light text-sm font-semibold tabular-nums text-violet transition-colors duration-150 hover:bg-highlight"
      >
        <span aria-hidden="true">{available === null ? "—" : formatCredits(available)}</span>
        <span className="sr-only">
          {available === null
            ? "Credit balance unavailable"
            : `${formatCredits(available)} credits available. Top up.`}
        </span>
      </Link>
    );
  }

  return (
    <div className="mb-2 rounded-card bg-violet-light p-3">
      <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-violet">
        Balance
      </p>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold leading-none tabular-nums text-ink">
          {available === null ? "—" : formatCredits(available)}
        </span>
        <span className="text-sm text-body">credits</span>
      </p>
      <p className="mt-1.5 text-xs leading-snug text-body">
        {available === null ? "Balance unavailable" : covers}
      </p>
      {balance && balance.reserved > 0 ? (
        <p className="mt-0.5 text-xs leading-snug text-muted">
          {formatCredits(balance.reserved)} held by running jobs
        </p>
      ) : null}
      <Link
        href="/dashboard/credits#top-up"
        onClick={onNavigate}
        className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-control bg-white text-sm font-medium text-violet transition-colors duration-150 hover:bg-violet-tint"
      >
        <Plus className="size-3.5" />
        Top up
      </Link>
    </div>
  );
}
