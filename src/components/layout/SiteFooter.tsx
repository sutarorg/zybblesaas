import Link from "next/link";
import { FOOTER_NAV } from "@/content/nav";
import { SITE } from "@/content/site";
import { Logo } from "@/components/ui/Logo";

export function SiteFooter() {
  const year = 2026;

  return (
    <footer className="border-t border-line bg-white">
      <div className="container-site py-12 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,2fr)]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-base leading-relaxed text-body">
              Zybble turns podcasts, interviews and long-form video into
              short-form clips you can download and post yourself.
            </p>

            {SITE.social.length > 0 ? (
              <ul className="mt-5 flex items-center gap-2">
                {SITE.social.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="flex size-9 items-center justify-center rounded-control border border-line text-body transition-colors duration-150 hover:text-ink"
                      rel="me noreferrer"
                      target="_blank"
                    >
                      <span className="sr-only">{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4"
          >
            {FOOTER_NAV.map((group) => (
              <div key={group.title}>
                <h2 className="text-sm font-semibold text-ink">
                  {group.title}
                </h2>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {group.links.map((link) => (
                    <li key={`${group.title}-${link.href}`}>
                      <Link
                        href={link.href}
                        className="text-base text-body transition-colors duration-150 hover:text-ink"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            © {year} {SITE.name}. All rights reserved.
          </p>
          <p className="text-sm text-muted">
            One upload. Short clips you can actually use.
          </p>
        </div>
      </div>
    </footer>
  );
}
