/**
 * The kinds of recording Zybble is built for.
 *
 * These are statements about what the product is for, not claims about who
 * uses it, so they are safe to publish. They appear twice on the homepage, as
 * the reference does with its platform row: once as a quiet icon row above
 * the headline and once as labelled chips under "Three steps".
 *
 * `icon` keys map to the line icons in components/ui/Icons.tsx.
 */

export type Format = {
  id: string;
  label: string;
  icon: "mic" | "messages" | "presentation" | "users" | "cap" | "broadcast";
};

export const FORMATS: Format[] = [
  { id: "podcasts", label: "Podcasts", icon: "mic" },
  { id: "interviews", label: "Interviews", icon: "messages" },
  { id: "webinars", label: "Webinars", icon: "presentation" },
  { id: "panels", label: "Panel talks", icon: "users" },
  { id: "courses", label: "Course recordings", icon: "cap" },
  { id: "livestreams", label: "Livestream replays", icon: "broadcast" },
];
