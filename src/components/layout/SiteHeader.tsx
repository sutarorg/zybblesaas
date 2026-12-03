"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { PRIMARY_NAV } from "@/content/nav";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { ChevronDown, Close, Menu } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";

export function SiteHeader() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const mobilePanelId = useId();

  // Any route change closes everything — avoids a menu surviving navigation.
  // Adjusted during render rather than in an effect, which is the documented
  // pattern for resetting state when a prop changes.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpenMenu(null);
    setMobileOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!openMenu && !mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      setMobileOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current?.contains(event.target as Node)) return;
      setOpenMenu(null);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openMenu, mobileOpen]);

  // Lock the page behind the mobile sheet without shifting layout.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const isActive = useCallback(
    (href: string) => pathname === href || pathname.startsWith(`${href}/`),
    [pathname],
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md transition-[border-color,box-shadow] duration-200",
        scrolled ? "border-line shadow-xs" : "border-transparent",
      )}
    >
      <div className="container-site">
        <div className="flex h-[68px] items-center justify-between gap-4">
          <Logo />

          {/* ---- desktop navigation ---- */}
          <div
            ref={navRef}
            className="hidden lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2 lg:items-center lg:gap-1"
          >
            {PRIMARY_NAV.map((item) => {
              if (item.kind === "link") {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "rounded-control px-3 py-2 text-base font-medium transition-colors duration-150",
                      isActive(item.href)
                        ? "text-ink"
                        : "text-body hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              }

              const open = openMenu === item.id;
              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(item.id)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`nav-${item.id}`}
                    onClick={() => setOpenMenu(open ? null : item.id)}
                    className={cn(
                      "flex items-center gap-1 rounded-control px-3 py-2 text-base font-medium transition-colors duration-150",
                      open ? "text-ink" : "text-body hover:text-ink",
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "size-3.5 transition-transform duration-200",
                        open && "rotate-180",
                      )}
                    />
                  </button>

                  <div
                    id={`nav-${item.id}`}
                    hidden={!open}
                    className="absolute left-1/2 top-full w-[21rem] -translate-x-1/2 pt-2"
                  >
                    <div className="rounded-panel border border-line bg-white p-2 shadow-float">
                      {item.items.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          className="block rounded-[0.75rem] px-3 py-2.5 transition-colors duration-150 hover:bg-surface"
                        >
                          <span className="block text-base font-medium text-ink">
                            {link.label}
                          </span>
                          {link.description ? (
                            <span className="mt-0.5 block text-sm leading-snug text-body">
                              {link.description}
                            </span>
                          ) : null}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ---- desktop actions ----
               Both authentication routes are reachable from the header, with
               the labels people scan for: "Log in" and "Sign up". Pointing
               "Login" at /contact was a placeholder from before the auth
               pages existed, and left /signup unreachable from here. */}
          <div className="hidden items-center gap-1.5 lg:flex">
            <Link
              href="/login"
              className="rounded-control px-3 py-2 text-base font-medium text-body transition-colors duration-150 hover:text-ink"
            >
              Log in
            </Link>
            <ButtonLink href="/signup" size="md">
              Sign up
            </ButtonLink>
          </div>

          {/* ---- mobile trigger ---- */}
          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-controls={mobilePanelId}
            className="flex size-11 items-center justify-center rounded-control border border-line text-ink transition-colors duration-150 hover:bg-surface lg:hidden"
          >
            <span className="sr-only">
              {mobileOpen ? "Close menu" : "Open menu"}
            </span>
            {mobileOpen ? (
              <Close className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </div>

      {/* ---- mobile sheet ---- */}
      <div
        id={mobilePanelId}
        hidden={!mobileOpen}
        className="border-t border-line bg-white lg:hidden"
      >
        <nav
          aria-label="Mobile"
          className="container-site max-h-[calc(100dvh-69px)] overflow-y-auto py-4"
        >
          <ul className="flex flex-col gap-0.5">
            {PRIMARY_NAV.map((item) => {
              if (item.kind === "link") {
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center rounded-control px-3 text-md font-medium transition-colors duration-150",
                        isActive(item.href)
                          ? "bg-surface text-ink"
                          : "text-ink hover:bg-surface",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              }

              return (
                <li key={item.id} className="mt-2">
                  <p className="px-3 pb-1 text-xs font-medium uppercase tracking-[0.06em] text-muted">
                    {item.label}
                  </p>
                  <ul>
                    {item.items.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="flex min-h-11 items-center rounded-control px-3 text-md text-body transition-colors duration-150 hover:bg-surface hover:text-ink"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex flex-col gap-2 border-t border-line pt-5">
            <ButtonLink href="/signup" size="lg" className="w-full">
              Sign up
            </ButtonLink>
            <ButtonLink
              href="/login"
              variant="secondary"
              size="lg"
              className="w-full"
            >
              Log in
            </ButtonLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
