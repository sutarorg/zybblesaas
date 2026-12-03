/**
 * Frontend analytics instrumentation.
 *
 * Phase 2 defines the event contract and wires every call site. No analytics
 * provider is loaded and no network request is made — that integration lands
 * in the backend phase. Until then `track()` is a no-op in production and a
 * console trace in development, so the instrumentation can be verified without
 * shipping a third-party script or setting a cookie.
 *
 * Deliberate constraints:
 *  - No personally identifying data in any payload.
 *  - No automatic page-view beacon; organic landing views are reported
 *    explicitly by the page that wants them counted.
 *  - Nothing here blocks rendering or runs before hydration.
 */

export type AnalyticsEvent =
  | {
      name: "organic_landing_view";
      /** Route path, e.g. "/podcast-clip-maker". */
      path: string;
      /** Which content family the page belongs to. */
      pageType: PageType;
      /** Primary topic the page is built around. */
      topic: string;
    }
  | {
      name: "cta_click";
      path: string;
      /** Where on the page the CTA sits. */
      placement: string;
      label: string;
      destination: string;
    }
  | {
      name: "signup_click";
      path: string;
      placement: string;
    }
  | {
      name: "pricing_view";
      path: string;
      /** How the pricing block was reached. */
      source: "page" | "section" | "anchor";
    }
  | {
      name: "free_tool_used";
      path: string;
      tool: ToolId;
      /** Coarse description of the action, never the user's input values. */
      action: string;
    }
  | {
      name: "article_engagement";
      path: string;
      slug: string;
      /** Scroll depth milestone, in percent. */
      depth: 25 | 50 | 75 | 100;
    };

export type PageType =
  | "home"
  | "solution"
  | "comparison"
  | "article"
  | "tool"
  | "pricing"
  | "support";

export type ToolId =
  | "video-aspect-ratio-calculator"
  | "clip-duration-calculator"
  | "video-repurposing-calculator";

type Listener = (event: AnalyticsEvent) => void;

const listeners = new Set<Listener>();

/**
 * Register a sink. The backend phase attaches the real provider here instead
 * of editing every call site.
 */
export function onAnalyticsEvent(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function track(event: AnalyticsEvent): void {
  for (const listener of listeners) {
    try {
      listener(event);
    } catch {
      // A broken sink must never break the page.
    }
  }

  if (process.env.NODE_ENV === "development") {
    console.debug("[analytics]", event.name, event);
  }
}
