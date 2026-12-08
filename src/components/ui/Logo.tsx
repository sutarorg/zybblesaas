import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { SITE } from "@/content/site";

/**
 * The Zybble mark.
 *
 * The owner has supplied the artwork three times as the identity settled, and
 * this is the current file: an abstract black letterform on a cream disc,
 * transparent outside the circle.
 *
 * It is used exactly as supplied — no compositing, no recolouring, no redraw.
 * Unlike the previous mark (cream linework over black shapes), this one is
 * self-sufficient on every surface: the black shapes carry it on the white
 * header and the cream disc carries it on the dark admin rail and in a
 * browser tab. A logo restyled per context is not the logo.
 */
export function ZybbleMark({ className }: { className?: string }) {
  return (
    <Image
      src="/images/zybble-logo.png"
      alt=""
      width={32}
      height={32}
      priority={false}
      sizes="(max-width: 640px) 28px, 32px"
      className={cn("shrink-0", className)}
    />
  );
}

/**
 * The wordmark as it is set everywhere: capitals, bold, slightly open.
 *
 * The same string is the site's name in search results (`SITE.wordmark`), so
 * the logo and the metadata cannot drift apart.
 */
export const WORDMARK = SITE.wordmark;

/**
 * Mark plus wordmark.
 *
 * The mark is fixed artwork; only the wordmark responds to the surface it
 * sits on. `markClassName` and `textClassName` size the two parts — the site
 * header sets both a step larger than the footer and the application rails.
 */
export function Logo({
  className,
  tone = "default",
  href = "/",
  markClassName,
  textClassName,
}: {
  className?: string;
  tone?: "default" | "onDark";
  href?: string;
  markClassName?: string;
  textClassName?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 rounded-control",
        className,
      )}
      aria-label="Zybble — home"
    >
      <ZybbleMark className={cn("size-7", markClassName)} />
      <span
        className={cn(
          "text-[1.0625rem] font-bold uppercase tracking-[0.06em]",
          tone === "onDark" ? "text-white" : "text-ink",
          textClassName,
        )}
      >
        {WORDMARK}
      </span>
    </Link>
  );
}
