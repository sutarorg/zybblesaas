import Link from "next/link";
import { FOOTER_COLUMNS } from "@/content/nav";
import { SITE } from "@/content/site";
import { Logo } from "@/components/ui/Logo";
import {
  LinkedInSocial,
  XSocial,
  YouTubeSocial,
} from "@/components/ui/Icons";

const SOCIAL_ICONS = {
  x: XSocial,
  youtube: YouTubeSocial,
  linkedin: LinkedInSocial,
} as const;

/**
 * Footer: brand block, three link columns, a legal row and a cookie link.
 *
 * Social icons render only for profiles the owner has confirmed in
 * SITE.social — an icon pointing nowhere is worse than no icon.
 */
export function SiteFooter() {
  const year = 2026;

  return (
    <footer className="border-t border-line bg-canvas">
      <div className="container-site pt-16 pb-12 lg:pt-20 lg:pb-14">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] lg:gap-x-8 xl:grid-cols-[minmax(0,1fr)_16rem_16rem_9.5rem]">
          <div className="max-w-[26rem] xl:max-w-[31rem]">
            <Logo />
            <p className="mt-5 text-[1.25rem] leading-[1.5] tracking-[-0.003em] text-body">
              Zybble turns podcasts, interviews and long-form video into
              short-form clips you can download and post yourself.
            </p>

            {SITE.social.length > 0 ? (
              <ul className="mt-6 flex items-center gap-4">
                {SITE.social.map((item) => {
                  const Icon = SOCIAL_ICONS[item.icon];
                  return (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="flex size-9 items-center justify-center rounded-control text-body transition-colors duration-150 hover:text-ink"
                        rel="me noreferrer"
                        target="_blank"
                      >
                        <Icon className="size-4" />
                        <span className="sr-only">{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:col-span-3 lg:grid-cols-subgrid"
          >
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                {column.groups.map((group, groupIndex) => (
                  <div key={group.title ?? "primary"} className={groupIndex > 0 ? "mt-8" : undefined}>
                    <h2 className="text-[1.1875rem] font-semibold tracking-[-0.009em] text-ink">
                      {group.title ?? column.title}
                    </h2>
                    <ul className="mt-4 flex flex-col gap-3.5">
                      {group.links.map((link) => (
                        <li key={`${group.title ?? column.title}-${link.href}`}>
                          <Link
                            href={link.href}
                            className="text-[1.1875rem] text-body transition-colors duration-150 hover:text-ink"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-line pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[1rem] tracking-[0.01em] text-body">
            © {year} {SITE.name}. All rights reserved.
          </p>
          <p className="text-[1rem] tracking-[0.015em] text-body">
            One upload. Short clips you can actually use.
          </p>
        </div>

        {/* No consent tool is installed yet, so this points at the cookie
            section of the Privacy Policy rather than opening a dialog that
            would have nothing to save. Swap it for the consent tool's own
            trigger when one is added. */}
        <p className="mt-11 text-center">
          <Link
            href="/privacy#cookies"
            className="text-[1.15625rem] text-body underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-ink"
          >
            Cookie preferences
          </Link>
        </p>
      </div>
    </footer>
  );
}
