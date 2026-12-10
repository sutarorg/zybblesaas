"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Re-fetches the page on an interval for as long as it is mounted.
 *
 * A job page shows a snapshot of a job that is still moving. Without this,
 * the only way to see the next stage is to reload by hand. Mounted while the
 * job is in flight and unmounted when it reaches a final state, it is also
 * what keeps the queue moving for a job whose work outlasted the last kick —
 * every refresh renders the page again, and rendering an in-flight job
 * drains the queue once more.
 *
 * `router.refresh()` re-fetches the server components without losing client
 * state, so a half-filled form or an open panel survives it.
 */
export function AutoRefresh({ intervalMs = 10_000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = window.setInterval(() => {
      router.refresh();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
