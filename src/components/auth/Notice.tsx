import type { ReactNode, Ref } from "react";
import { Alert, Check, Mail } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

const TONES = {
  error: {
    box: "bg-error-soft",
    icon: "text-error-ink",
    Icon: Alert,
    role: "alert",
  },
  warning: {
    box: "bg-warning-soft",
    icon: "text-warning-ink",
    Icon: Alert,
    role: "alert",
  },
  success: {
    box: "bg-success-soft",
    icon: "text-success-ink",
    Icon: Check,
    role: "status",
  },
  info: { box: "bg-white", icon: "text-violet", Icon: Mail, role: "status" },
} as const;

export type NoticeTone = keyof typeof TONES;

/**
 * A message attached to a form or a result screen.
 *
 * Flat and soft-tinted, like every other status surface on the site: the
 * colour and the icon say which kind of message it is before the words are
 * read. Errors and warnings are announced (`role="alert"`); confirmations are
 * polite (`role="status"`).
 *
 * `ref` is there so a form can move focus to its message after a failed
 * submit — the message is then read from the top instead of being discovered
 * halfway down the page.
 */
export function Notice({
  tone = "error",
  title,
  children,
  ref,
  className,
}: {
  tone?: NoticeTone;
  title?: string;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}) {
  const { box, icon, Icon, role } = TONES[tone];

  return (
    <div
      ref={ref}
      role={role}
      tabIndex={-1}
      className={cn(
        "flex gap-3 rounded-card p-4 text-left outline-none",
        box,
        className,
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", icon)} strokeWidth={1.8} />
      <div className="min-w-0">
        {title ? <p className="text-md font-medium text-ink">{title}</p> : null}
        <div
          className={cn(
            "text-md leading-relaxed text-body",
            title ? "mt-1" : undefined,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
