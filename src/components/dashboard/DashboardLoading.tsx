import { Spinner } from "@/components/ui/Icons";

/**
 * What a visitor sees while the application resolves who they are and loads
 * their workspace.
 *
 * It replaces the whole screen, including the sidebar, because until the
 * session is known there is nothing truthful to put in the navigation: a
 * signed-out shell with a signed-in page, or the reverse, is worse than a
 * blank one. It is deliberately quiet — a spinner and one line — so a fast
 * load is a blink rather than a production. The brand mark is not repeated
 * here: it is already in the browser tab, and a logo above a spinner reads
 * as a second thing to look at while the first is still loading.
 */
export function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-canvas px-6"
    >
      <Spinner
        className="size-5 animate-spin text-violet motion-reduce:animate-none"
        strokeWidth={2}
      />
      <p className="text-base text-body">Loading your workspace…</p>
    </div>
  );
}
