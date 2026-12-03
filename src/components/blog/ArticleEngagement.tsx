"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics";

const MILESTONES = [25, 50, 75, 100] as const;

/**
 * Reports scroll-depth milestones for an article, once each.
 *
 * Uses a passive scroll listener with rAF throttling so it cannot affect
 * scrolling performance or INP. Reports nothing but the slug and the
 * milestone — no reading time, no pointer data, no identifiers.
 */
export function ArticleEngagement({ slug }: { slug: string }) {
  const reported = useRef(new Set<number>());

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const percent = Math.round((window.scrollY / scrollable) * 100);

      for (const milestone of MILESTONES) {
        if (percent >= milestone && !reported.current.has(milestone)) {
          reported.current.add(milestone);
          track({
            name: "article_engagement",
            path: `/blog/${slug}`,
            slug,
            depth: milestone,
          });
        }
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    measure();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [slug]);

  return null;
}
