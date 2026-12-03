import Link from "next/link";
import { cn } from "@/lib/cn";
import { ChevronRight } from "@/components/ui/Icons";

export type Crumb = { name: string; path: string };

/**
 * Visible breadcrumb trail. Always paired with BreadcrumbList JSON-LD on the
 * same page — Google's structured data policy requires markup to match what
 * the user can see.
 *
 * The last crumb is the current page and is not a link.
 */
export function Breadcrumbs({
  trail,
  className,
}: {
  trail: Crumb[];
  className?: string;
}) {
  if (trail.length < 2) return null;

  return (
    <nav aria-label="Breadcrumb" className={cn("w-full", className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
        {trail.map((crumb, index) => {
          const isLast = index === trail.length - 1;
          return (
            <li key={crumb.path} className="flex items-center gap-1.5">
              {index > 0 ? (
                <ChevronRight
                  className="size-3 shrink-0 text-muted"
                  aria-hidden="true"
                />
              ) : null}
              {isLast ? (
                <span aria-current="page" className="font-medium text-ink">
                  {crumb.name}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className="rounded-sm text-body transition-colors duration-150 hover:text-ink"
                >
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
