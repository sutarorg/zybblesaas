"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { resolveRoute } from "@/content/dashboard-nav";
import type { BackendStatus } from "@/lib/dashboard/capabilities";
import { formatCredits } from "@/lib/dashboard/format";
import type { Account, CreditBalance } from "@/lib/dashboard/types";
import { Sidebar } from "./Sidebar";
import { CommandSearch } from "./CommandSearch";
import { ChatWidget } from "./ChatWidget";
import { TopUpProvider } from "./TopUpModal";
import {
  Alert,
  ChevronRight,
  Menu,
  Search,
  User,
  Wallet,
} from "@/components/ui/Icons";

const COLLAPSE_KEY = "zybble.sidebar-collapsed";

/**
 * localStorage as an external store.
 *
 * The collapse preference lives outside React, so it is read with
 * `useSyncExternalStore` rather than copied into state by an effect. The
 * server snapshot is `false`, which is what the server renders, so the
 * first client paint matches and there is no hydration mismatch.
 */
const collapseStore = {
  listeners: new Set<() => void>(),

  subscribe(listener: () => void) {
    collapseStore.listeners.add(listener);
    return () => {
      collapseStore.listeners.delete(listener);
    };
  },

  getSnapshot(): boolean {
    try {
      return window.localStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
      // Storage disabled (private mode, blocked cookies) — default to
      // expanded rather than failing to render the navigation.
      return false;
    }
  },

  getServerSnapshot(): boolean {
    return false;
  },

  toggle() {
    const next = !collapseStore.getSnapshot();
    try {
      window.localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
    } catch {
      /* non-fatal: the sidebar simply reverts on the next load */
    }
    for (const listener of collapseStore.listeners) listener();
  },
};

/**
 * The authenticated application frame: sidebar, top bar, content column.
 *
 * The sidebar is persistent from `lg` up and an off-canvas drawer below it.
 * Collapse state is remembered across navigations in localStorage, read
 * after mount so the server and client markup agree.
 */
export function DashboardShell({
  balance,
  account,
  backend,
  children,
}: {
  /** The customer's credit balance, or null when it could not be read. */
  balance: CreditBalance | null;
  /** The signed-in customer, or null when there is no session. */
  account: Account | null;
  /** What is configured, as the server read its own environment. */
  backend: BackendStatus;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const route = resolveRoute(pathname);

  const collapsed = useSyncExternalStore(
    collapseStore.subscribe,
    collapseStore.getSnapshot,
    collapseStore.getServerSnapshot,
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const toggleCollapse = useCallback(() => collapseStore.toggle(), []);

  // Close the drawer on navigation, adjusted during render rather than in an
  // effect (the documented pattern for resetting state when a prop changes).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (mobileOpen) setMobileOpen(false);
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const shell = (
    // `relative` is load-bearing. Visually hidden controls (`sr-only`) are
    // absolutely positioned, and without a positioned ancestor here their
    // containing block would be the page itself: they would escape this
    // frame's clipping and stretch the document to wherever the last one
    // sits, so the whole shell would scroll behind the column that is meant
    // to be the only thing that moves.
    //
    // `overflow-clip` rather than `overflow-hidden` is load-bearing for the
    // same reason. A control far down the column has a layout position past
    // the bottom of this frame, and when the browser reveals a focused
    // control it walks the scroll containers from the outside in. With
    // `overflow-hidden` this frame is one — an `overflow: hidden` box still
    // scrolls when something asks it to — so focusing a clip setting slid
    // the whole column up and left the rest of the page blank white. `clip`
    // is not a scroll container, so nothing can move this frame.
    <div className="relative h-[100dvh] overflow-clip bg-canvas">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
        balance={balance}
        account={account}
      />
      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

      <div
        className={cn(
          // The frame is the scroll container: the rail and the top bar stay
          // where they are and only this column moves.
          "thin-scrollbar flex h-full min-w-0 flex-col overflow-y-auto transition-[padding] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          collapsed ? "lg:pl-[4.75rem]" : "lg:pl-[16rem]",
        )}
      >
        {/* ---- top bar ---- */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 bg-canvas/90 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-expanded={mobileOpen}
            aria-controls="dashboard-sidebar"
            className="flex size-10 shrink-0 items-center justify-center rounded-control border border-line text-ink transition-colors duration-150 hover:bg-surface lg:hidden"
          >
            <span className="sr-only">Open navigation</span>
            <Menu className="size-4" />
          </button>

          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="flex items-center gap-1.5 text-base">
              {route.parent ? (
                <>
                  <li className="hidden sm:block">
                    <Link
                      href={route.parent.href}
                      className="text-body transition-colors duration-150 hover:text-ink"
                    >
                      {route.parent.label}
                    </Link>
                  </li>
                  <li className="hidden sm:block" aria-hidden="true">
                    <ChevronRight className="size-3 text-muted" />
                  </li>
                </>
              ) : null}
              <li className="truncate font-medium text-ink" aria-current="page">
                {route.title}
              </li>
            </ol>
          </nav>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex size-10 shrink-0 items-center justify-center rounded-control text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink lg:hidden"
          >
            <span className="sr-only">Search</span>
            <Search className="size-4" />
          </button>

          {/* Credit balance. A dash means it could not be read — a number
              is never shown for a balance that is not known. */}
          <Link
            href="/dashboard/credits"
            data-credit-chip
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-pill bg-surface px-3 text-sm transition-colors duration-150 hover:bg-surface-2"
            title="Credit balance"
          >
            <Wallet className="size-3.5 text-violet" />
            <span className="sr-only">Credit balance:</span>
            <span className="font-medium tabular-nums text-ink">
              {balance ? formatCredits(balance.available) : "—"}
            </span>
            <span className="hidden text-muted sm:inline">credits</span>
          </Link>

          {/* No notification control: there is no notification source, and a
              bell that never rings is furniture. */}

          <Link
            href="/dashboard/settings/profile"
            className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-surface text-muted transition-colors duration-150 hover:bg-violet-light hover:text-violet"
          >
            <span className="sr-only">Your account</span>
            <User className="size-4" />
          </Link>
        </header>

        {/* ---- build notice ---- */}
        {!backend.ready ? <BackendNotice backend={backend} /> : null}

        <div className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[92rem]">{children}</div>
        </div>
      </div>

      <ChatWidget email={account?.email} />
    </div>
  );

  // The dialog is mounted once, here, so the rail's balance card and any page
  // that is short of credits can open it without leaving what they are doing.
  return <TopUpProvider balance={balance}>{shell}</TopUpProvider>;
}

/**
 * Says once, at the top of the application, that nothing below is connected.
 *
 * Without this the empty states would read as "you have no projects" when
 * the truth is "there is no account". One honest notice is better than
 * thirteen hedged pages.
 */
function BackendNotice({ backend }: { backend: BackendStatus }) {
  const pending = Object.values(backend.services)
    .filter((service) => !service.connected)
    .map((service) => service.name)
    .join(", ");

  return (
    <div className="border-b border-warning/30 bg-warning-soft px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[92rem] items-start gap-2.5">
        <Alert className="mt-0.5 size-4 shrink-0 text-warning" />
        <p className="text-base leading-relaxed text-ink">
          <strong className="font-medium">
            Interface preview — no account is connected.
          </strong>{" "}
          <span className="text-body">
            {pending} {pending.length === 1 ? "is" : "are"} not configured, so
            every screen below is the real interface showing its genuine empty
            state; no example projects, clips, jobs, payments or balances have
            been invented.
          </span>
        </p>
      </div>
    </div>
  );
}
