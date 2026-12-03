"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "@/lib/cn";
import { resolveAdminRoute } from "@/content/admin-nav";
import { ADMIN_BACKEND } from "@/lib/dashboard/capabilities";
import { AdminSidebar } from "./AdminSidebar";
import { AdminCommandSearch } from "./AdminCommandSearch";
import {
  Alert,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  ShieldAlert,
  ShieldCheck,
  User,
} from "@/components/ui/Icons";

const COLLAPSE_KEY = "zybble.admin-sidebar-collapsed";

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
      /* non-fatal: the rail simply reverts on the next load */
    }
    for (const listener of collapseStore.listeners) listener();
  },
};

/**
 * The administration application frame.
 *
 * Deliberately not a page inside the customer dashboard. An operations panel
 * and a customer workspace answer different questions to different people
 * under different risks, and sharing a shell would invite the two to grow
 * into each other. The tokens, icons and type scale are the same; the frame
 * and the navigation are not.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const route = resolveAdminRoute(pathname);

  const collapsed = useSyncExternalStore(
    collapseStore.subscribe,
    collapseStore.getSnapshot,
    collapseStore.getServerSnapshot,
  );
  const toggleCollapse = useCallback(() => collapseStore.toggle(), []);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Close the drawer on navigation by adjusting state during render, not in
  // an effect — the documented pattern for resetting state when a prop
  // changes, and the one the customer shell already uses.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (mobileOpen) setMobileOpen(false);
    if (profileOpen) setProfileOpen(false);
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

  return (
    <div className="min-h-[100dvh] bg-surface">
      <AdminSidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
      />
      <AdminCommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

      <div
        className={cn(
          "flex min-h-[100dvh] flex-col transition-[padding] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          collapsed ? "lg:pl-[76px]" : "lg:pl-[248px]",
        )}
      >
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-expanded={mobileOpen}
            aria-controls="admin-sidebar"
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
            className="flex size-10 shrink-0 items-center justify-center rounded-control text-body transition-colors duration-150 hover:bg-surface hover:text-ink lg:hidden"
          >
            <span className="sr-only">Search</span>
            <Search className="size-4" />
          </button>

          <ProfileMenu
            open={profileOpen}
            onToggle={() => setProfileOpen((current) => !current)}
            onClose={() => setProfileOpen(false)}
          />
        </header>

        <AuthorizationNotice />

        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[92rem]">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- identity */

function ProfileMenu({
  open,
  onToggle,
  onClose,
}: {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex size-10 items-center justify-center rounded-pill bg-surface-2 text-muted transition-colors duration-150 hover:bg-violet-light hover:text-violet"
      >
        <span className="sr-only">Administrator menu</span>
        <User className="size-4" />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-12 w-[19rem] overflow-hidden rounded-panel border border-line bg-white shadow-float"
        >
          <div className="border-b border-line bg-surface px-4 py-3">
            <p className="text-base font-medium text-ink">
              {ADMIN_BACKEND.ready ? "Administrator" : "Not signed in"}
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-muted">
              {ADMIN_BACKEND.ready
                ? "Role and grant provenance load with the session."
                : "No administrator session exists in this build, so there is no identity to show and no role to check."}
            </p>
          </div>

          <ul className="py-1">
            <li>
              <Link
                href="/dashboard"
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-body transition-colors duration-150 hover:bg-surface hover:text-ink"
              >
                <ExternalLink className="size-4 text-muted" />
                Back to Customer App
              </Link>
            </li>
            <li>
              <Link
                href="/login"
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-body transition-colors duration-150 hover:bg-surface hover:text-ink"
              >
                <LogOut className="size-4 text-muted" />
                Logout
              </Link>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- notices */

/**
 * Two facts an administrator needs before they trust anything on the page,
 * and both are things the interface could otherwise imply are settled.
 *
 * Stated once, above the content, rather than hedged into every panel: the
 * reason is structural and applies to everything below at once.
 */
function AuthorizationNotice() {
  const unconnected = Object.values(ADMIN_BACKEND.services)
    .filter((service) => !service.connected)
    .map((service) => service.name);

  return (
    <div className="border-b border-warning/30 bg-warning-soft px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[92rem] flex-col gap-2.5">
        <p className="flex items-start gap-2.5 text-base leading-relaxed text-ink">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning-ink" />
          <span>
            <strong className="font-medium">
              Frontend only — nothing is access-controlled.
            </strong>{" "}
            <span className="text-body">
              Server-side authorization, role verification and row-level
              security are not connected in this build. Hiding a control is
              ergonomics, not access control, so treat every action you see
              here as if it were already available to everyone.
            </span>
          </span>
        </p>

        <p className="flex items-start gap-2.5 text-base leading-relaxed text-ink">
          <Alert className="mt-0.5 size-4 shrink-0 text-warning-ink" />
          <span>
            <strong className="font-medium">
              No operational records are connected.
            </strong>{" "}
            <span className="text-body">
              {unconnected.join(", ")} are wired in the backend phase, so
              users, payments, generations, jobs and webhooks have no rows to
              show. Content inventory is read from the real files in this
              repository. No revenue, user counts or records have been
              invented.
            </span>
          </span>
        </p>
      </div>
    </div>
  );
}

/** Where the data behind a panel came from, and when it was last read. */
export function DataFreshness({
  label = "Live",
  at,
}: {
  label?: string;
  at?: string | null;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <ShieldCheck className="size-3.5 shrink-0" />
      {at ? `${label} · ${at}` : `${label} · read on page load`}
    </span>
  );
}
