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
import type { BackendStatus } from "@/lib/dashboard/capabilities";
import type { AdminRole } from "@/lib/admin/types";
import { AdminSidebar } from "./AdminSidebar";
import { AdminCommandSearch } from "./AdminCommandSearch";
import {
  Alert,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  User,
} from "@/components/ui/Icons";

const COLLAPSE_KEY = "zybble.admin-sidebar-collapsed";

/** Who the panel is being shown to, as the layout resolved them. */
export type AdminIdentitySummary = {
  email: string;
  role: "admin" | "super_admin";
  operationalRole: AdminRole;
};

const ROLE_LABELS: Record<AdminRole, string> = {
  owner: "Owner",
  finance: "Finance operator",
  support: "Support agent",
  content: "Content manager",
  auditor: "Auditor",
};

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
export function AdminShell({
  children,
  identity,
  backend,
}: {
  children: React.ReactNode;
  identity: AdminIdentitySummary;
  backend: BackendStatus;
}) {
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
    <div className="min-h-[100dvh] bg-canvas">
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
          collapsed ? "lg:pl-[4.75rem]" : "lg:pl-[16rem]",
        )}
      >
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 bg-canvas/90 px-4 backdrop-blur-md sm:px-6">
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
            className="flex size-10 shrink-0 items-center justify-center rounded-control text-body transition-colors duration-150 hover:bg-surface-2 hover:text-ink lg:hidden"
          >
            <span className="sr-only">Search</span>
            <Search className="size-4" />
          </button>

          <ProfileMenu
            identity={identity}
            open={profileOpen}
            onToggle={() => setProfileOpen((current) => !current)}
            onClose={() => setProfileOpen(false)}
          />
        </header>

        <PanelNotice identity={identity} backend={backend} />

        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[92rem]">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- identity */

function ProfileMenu({
  identity,
  open,
  onToggle,
  onClose,
}: {
  identity: AdminIdentitySummary;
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
        className="flex size-9 items-center justify-center rounded-pill bg-surface text-muted transition-colors duration-150 hover:bg-violet-light hover:text-violet"
      >
        <span className="sr-only">Administrator menu</span>
        <User className="size-4" />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-12 w-[19rem] overflow-hidden rounded-tile bg-white shadow-float"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-base font-medium text-ink">
              {identity.email}
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-muted">
              {ROLE_LABELS[identity.operationalRole]} ·{" "}
              {identity.role === "super_admin"
                ? "Super administrator"
                : "Administrator"}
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
              {/* A link to /login does not end the session; this posts to the
                  sign-out route, which clears the cookies and redirects. */}
              <form method="post" action="/api/auth/signout">
                <button
                  type="submit"
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-body transition-colors duration-150 hover:bg-surface hover:text-ink"
                >
                  <LogOut className="size-4 text-muted" />
                  Log out
                </button>
              </form>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- notices */

/**
 * What an administrator should know before they read anything below, said
 * once, above the content.
 *
 * The first paragraph used to say that nothing was access-controlled. That
 * stopped being true when the layout began requiring a grant and the routes
 * began requiring a permission; leaving it would have told an administrator
 * to distrust a panel that is now checking them. The second paragraph is
 * still true and stays: the operational reads are not implemented, and a
 * panel that shows invented rows is worse than one that shows none.
 */
function PanelNotice({
  identity,
  backend,
}: {
  identity: AdminIdentitySummary;
  backend: BackendStatus;
}) {
  const unconfigured = Object.values(backend.services)
    .filter((service) => !service.connected)
    .map((service) => service.name);

  return (
    <div className="border-b border-warning/30 bg-warning-soft px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[92rem] flex-col gap-2.5">
        <p className="flex items-start gap-2.5 text-base leading-relaxed text-ink">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success-ink" />
          <span>
            <strong className="font-medium">Access is enforced.</strong>{" "}
            <span className="text-body">
              Every page here requires an administrator grant, and every
              action is checked against the permissions of the{" "}
              {ROLE_LABELS[identity.operationalRole].toLowerCase()} role.
            </span>
          </span>
        </p>

        {unconfigured.length > 0 ? (
          <p className="flex items-start gap-2.5 text-base leading-relaxed text-ink">
            <Alert className="mt-0.5 size-4 shrink-0 text-warning-ink" />
            <span>
              <strong className="font-medium">Not configured:</strong>{" "}
              <span className="text-body">
                {unconfigured.join(", ")}. Anything that depends on them
                will fail until their environment variables are set.
              </span>
            </span>
          </p>
        ) : null}

        <p className="flex items-start gap-2.5 text-base leading-relaxed text-ink">
          <Alert className="mt-0.5 size-4 shrink-0 text-warning-ink" />
          <span>
            <strong className="font-medium">
              Operational records are not implemented.
            </strong>{" "}
            <span className="text-body">
              Users, payments, generations, jobs and webhooks have no rows to
              show yet. Content inventory is read from the real files in this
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
