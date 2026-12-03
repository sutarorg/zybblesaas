import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";

/**
 * The frame every authentication screen sits in.
 *
 * One centred column on the site canvas, the site's own mark in the top bar
 * and nothing else: no site navigation, no illustration panel, no card. The
 * marketing pages lead with type and flat tiles, so these pages do the same —
 * the form is the only object on the page and the heading above it says what
 * it is for.
 *
 * The chrome is deliberately thin. Someone who lands here from a shared link
 * still gets the logo and a way back to the site, and someone who came to
 * finish a task is not asked to read a menu first.
 *
 * Indexing is decided by the route group's layout, not here.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="container-site flex h-[4.5rem] shrink-0 items-center justify-between gap-4 lg:h-[6.25rem]">
        <Logo markClassName="size-9" textClassName="text-[1.3125rem]" />
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-[1.3125rem] font-medium tracking-[-0.015em] text-body transition-colors duration-150 hover:text-ink"
        >
          <ChevronLeft className="size-4" />
          Back to home
        </Link>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center px-5 pt-4 pb-16 sm:px-8 sm:pt-8 sm:pb-20 lg:pt-10">
        {children}
      </div>

      <footer className="shrink-0 border-t border-line">
        <div className="container-site flex flex-col items-center justify-between gap-2 py-5 text-base text-muted sm:flex-row">
          <p>© 2026 Zybble</p>
          <nav
            aria-label="Legal and support"
            className="flex flex-wrap items-center justify-center gap-x-2"
          >
            {[
              { label: "Terms", href: "/terms" },
              { label: "Privacy", href: "/privacy" },
              { label: "Help center", href: "/help-center" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center rounded-control px-2 transition-colors duration-150 hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
