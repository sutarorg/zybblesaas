"use client";

import { useEffect, useRef } from "react";
import { track, type PageType } from "@/lib/analytics";

/**
 * Reports a single `organic_landing_view` for the page it is mounted on.
 *
 * Mounted explicitly by pages that want the event rather than wired as a
 * global router listener, so the instrumentation is visible where it applies.
 * No provider is attached in this phase, so nothing leaves the browser.
 */
export function LandingView({
  path,
  pageType,
  topic,
}: {
  path: string;
  pageType: PageType;
  topic: string;
}) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    track({ name: "organic_landing_view", path, pageType, topic });
  }, [path, pageType, topic]);

  return null;
}
