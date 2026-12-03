"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { HEADER_LINKS } from "@/content/nav";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { Close, Menu } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";

/**
 * Site header: logo, five links, one call to action.
 *
 * The reference header is this quiet, and the quietness is the point — the
 * page's own headings carry the navigation. Every other public route is
 * linked from the footer, which is where a reader looks for them.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mobilePanelId = useId();

  // Any route change closes the sheet — avoids a menu surviving navigation.
  // Adjusted during render rather than in an effect, which is the documented
  // pattern for resetting state when a prop changes.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // Lock the page behind the mobile sheet without shifting layout.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-canvas/90 backdrop-blur-md transition-[border-color,box-shadow] duration-200",
        scrolled ? "border-line shadow-xs" : "border-transparent",
      )}
    >
      <div className="container-site">
        <div className="relative flex h-[4.5rem] items-center justify-between gap-4 lg:h-[6.25rem]">
          {/* The one deliberate exception to the 80% site scale: the mark and
              the links are set a step larger so the header keeps its weight
              next to the zoomed-out page. */}
          <Logo markClassName="size-9" textClassName="text-[1.3125rem]" />

          {/* ---- desktop navigation ---- */}
          <nav
            aria-label="Primary"
            className="hidden lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2 lg:items-center lg:gap-1"
          >
            {HEADER_LINKS.map((item) => {
              const current = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap rounded-control px-3.5 py-2 text-[1.3125rem] font-medium tracking-[-0.015em] transition-colors duration-150",
                    current ? "text-violet" : "text-body hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* ---- desktop action ---- */}
          <div className="hidden items-center lg:flex">
            <ButtonLink href="/signup" size="sm" className="font-bold">
              Get started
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
        className="border-t border-line bg-canvas lg:hidden"
      >
        <nav
          aria-label="Mobile"
          className="container-site max-h-[calc(100dvh-4.5rem)] overflow-y-auto py-4"
        >
          <ul className="flex flex-col gap-0.5">
            {HEADER_LINKS.map((item) => {
              const current = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-11 items-center rounded-control px-3 text-md font-medium transition-colors duration-150",
                      current ? "text-violet" : "text-ink hover:bg-surface",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex flex-col gap-2 border-t border-line pt-5">
            <ButtonLink
              href="/signup"
              size="lg"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              Get started
            </ButtonLink>
            <ButtonLink
              href="/login"
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              Log in
            </ButtonLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
