import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/content/site";
import { Logo } from "@/components/ui/Logo";
import { Check } from "@/components/ui/Icons";

/**
 * Page frame for every authentication route.
 *
 * Two panels, as an authentication screen is usually read twice: the left is
 * the brand side — the illustration and the three sentences that say what
 * this product does — and the right is the working side, where the fields
 * are.
 *
 * **Scrolling is the right panel's alone.** From `lg` the page is exactly one
 * viewport tall and the grid is clipped: the left panel is fixed and never
 * scrolls, and the form column is the only thing that moves. A brand panel
 * that drifts up the page while someone types is a distraction in the one
 * screen where the user is trying to concentrate.
 *
 * To make "never scrolls" true rather than aspirational, the left panel is
 * allowed to shrink instead of overflow: the illustration takes whatever
 * height the heading and the footer leave it, and scales down on short
 * viewports. Nothing is clipped and nothing is hidden behind a scrollbar.
 *
 * Below `md` the whole thing collapses to one column and the page scrolls
 * normally — there is no room for an illustration beside a form without
 * pushing the submit button under the keyboard, which was an explicit
 * requirement in Phase 3.
 *
 * Deliberately not the marketing chrome: no primary navigation and nothing
 * to click away to except what a stuck user actually needs.
 */

/** The three sentences are the site's own three-step workflow — no new claims. */
const POINTS = [
  "Upload one long recording",
  "Get several short clips with captions",
  "Preview, then download what you keep",
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    // Below `lg` this is ordinary flow and the page scrolls normally.
    // From `md` it is a fixed viewport. `position: fixed` is the only
    // construction that guarantees the document cannot scroll: a clipped
    // grid with an `overflow-y: auto` child still let that child's
    // overflowing content extend the document's scrollable area by 59 px on
    // the signup form, so the whole page nudged even though every box in the
    // tree measured correctly. A fixed element contributes no scrollable
    // overflow at all, so the only scroll region left is the form column.
    <div className="relative min-h-[100dvh] bg-white md:fixed md:inset-0 md:grid md:grid-cols-2 md:overflow-hidden">
      {/* ---- left: brand and illustration. Never scrolls. ---- */}
      <aside className="relative hidden flex-col overflow-hidden bg-[linear-gradient(160deg,var(--color-violet-light)_0%,var(--color-violet-tint)_55%,var(--color-surface)_100%)] px-8 py-8 md:flex lg:px-10 xl:px-14 xl:py-10">
        <div className="relative z-10 shrink-0">
          <Logo />
        </div>

        <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-center py-6">
          {/* The illustration yields height first, so the panel always fits
              the viewport and never needs a scrollbar of its own. */}
          <div className="hidden min-h-0 flex-1 items-center justify-center lg:flex">
            <div className="w-full max-w-[20rem] overflow-hidden rounded-[28px] bg-[#ece3f8] shadow-card xl:max-w-[23rem]">
              <Image
                src="/images/auth-illustration.png"
                alt=""
                width={792}
                height={900}
                priority
                sizes="(max-width: 1024px) 0px, 40vw"
                className="h-auto max-h-[46vh] w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="shrink-0">
            <h2 className="mt-6 text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.025em] text-ink xl:text-section">
              Turn long videos into short clips with AI.
            </h2>
            <p className="mt-3 max-w-[40ch] text-base leading-relaxed text-body">
              One recording in, several captioned clips out. You see the cost
              before anything runs, and you keep every clip you download.
            </p>

            <ul className="mt-5 flex flex-col gap-2">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill bg-white text-violet">
                    <Check className="size-3" />
                  </span>
                  <span className="text-[0.9375rem] text-body">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative z-10 shrink-0">
          <p className="text-sm text-muted">
            <Link
              href="/"
              className="transition-colors duration-150 hover:text-ink"
            >
              Back to {SITE.name}
            </Link>
            {" · "}
            <Link
              href="/pricing"
              className="transition-colors duration-150 hover:text-ink"
            >
              Pricing
            </Link>
          </p>
          <p className="mt-1.5 text-xs text-muted">
            © 2026 {SITE.name}.{" "}
            <Link href="/privacy" className="underline-offset-2 hover:underline">
              Privacy
            </Link>{" "}
            ·{" "}
            <Link href="/terms" className="underline-offset-2 hover:underline">
              Terms
            </Link>
          </p>
        </div>
      </aside>

      {/* ---- right: the form. The only scrolling region. ---- */}
      <div className="flex min-h-[100dvh] flex-col md:h-full md:min-h-0 md:overflow-y-auto">
        {/* Mobile keeps a short brand strip so the screen is not anonymous. */}
        <header className="shrink-0 px-5 pt-6 sm:px-8 md:hidden">
          <Logo />
        </header>

        {/* Not a <main>: app/layout.tsx already renders <main id="main">, and
            a nested main is invalid and splits the screen-reader landmark. */}
        <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8 sm:py-12">
          <div className="w-full max-w-[21rem] lg:max-w-[26rem]">{children}</div>
        </div>

        <footer className="shrink-0 px-5 pb-8 sm:px-8 md:hidden">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-body">
              <Link
                href="/"
                className="transition-colors duration-150 hover:text-ink"
              >
                Back to {SITE.name}
              </Link>
            </p>
            <p className="text-xs text-muted">
              © 2026 {SITE.name}.{" "}
              <Link
                href="/privacy"
                className="underline-offset-2 hover:underline"
              >
                Privacy
              </Link>{" "}
              ·{" "}
              <Link href="/terms" className="underline-offset-2 hover:underline">
                Terms
              </Link>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
