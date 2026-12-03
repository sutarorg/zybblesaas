"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

/**
 * Sub-navigation for the settings area.
 *
 * A second level of navigation rather than tabs: each panel is its own URL,
 * so it can be linked to, bookmarked and reloaded.
 */
const LINKS = [
  { href: "/dashboard/settings", label: "Overview" },
  { href: "/dashboard/settings/profile", label: "Profile" },
  { href: "/dashboard/settings/security", label: "Security" },
];

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Settings sections" className="mb-6">
      <ul className="flex gap-1 overflow-x-auto rounded-control border border-line bg-white p-1">
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center whitespace-nowrap rounded-[7px] px-3.5 text-sm font-medium transition-colors duration-150",
                  active
                    ? "bg-violet-light text-violet"
                    : "text-body hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
