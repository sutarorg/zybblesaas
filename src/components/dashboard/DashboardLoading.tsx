import { ZybbleMark } from "@/components/ui/Logo";
import { Spinner } from "@/components/ui/Icons";

/**
 * What a visitor sees while the application resolves who they are and loads
 * their workspace.
 *
 * It replaces the whole screen, including the sidebar, because until the
 * session is known there is nothing truthful to put in the navigation: a
 * signed-out shell with a signed-in page, or the reverse, is worse than a
 * blank one. It is deliberately quiet — the mark, a spinner and one line —
 * so a fast load is a blink rather than a production.
 */
export function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[100dvh] flex-col items-center justify-center gap-5 bg-canvas px-6"
    >
      <ZybbleMark className="size-10" />
      <Spinner
        className="size-5 animate-spin text-violet motion-reduce:animate-none"
        strokeWidth={2}
      />
      <p className="text-base text-body">Loading your workspace…</p>
    </div>
  );
}
