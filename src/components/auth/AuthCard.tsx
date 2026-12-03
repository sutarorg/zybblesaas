import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The form column every auth screen sits in. One heading level (h1) per
 * page, supplied here so no screen can accidentally ship two or none.
 *
 * Since the layout became two panels, this is no longer a floating card: the
 * right panel is already white and already bounded, so a border and a shadow
 * around the form would be a box inside a box. The structure and the spacing
 * are unchanged, so all six auth screens render without touching them.
 */
export function AuthCard({
  title,
  description,
  children,
  footer,
  icon,
  align = "left",
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** Optional status glyph for the non-form screens. */
  icon?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <section
      className={cn(
        "rounded-tile bg-surface p-6 sm:p-8",
        align === "center" && "text-center",
      )}
    >
      {icon ? (
        <div className={cn("mb-5 flex", align === "center" && "justify-center")}>
          {icon}
        </div>
      ) : null}

      <h1 className="text-subsection text-ink">{title}</h1>
      {description ? (
        <p
          className={cn(
            "mt-2 text-base leading-relaxed text-body",
            align === "center" ? "mx-auto max-w-[36ch]" : "max-w-[42ch]",
          )}
        >
          {description}
        </p>
      ) : null}

      <div className="mt-7">{children}</div>

      {footer ? (
        <div className="mt-7 border-t border-line pt-5 text-base text-body">
          {footer}
        </div>
      ) : null}
    </section>
  );
}

/** Circular status glyph used by the verification and callback screens. */
export function AuthStatusIcon({
  tone,
  children,
}: {
  tone: "violet" | "success" | "warning" | "error";
  children: ReactNode;
}) {
  const tones = {
    violet: "bg-violet-light text-violet",
    success: "bg-success-soft text-success-ink",
    warning: "bg-warning-soft text-warning-ink",
    error: "bg-error-soft text-error-ink",
  } as const;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-12 items-center justify-center rounded-pill",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
