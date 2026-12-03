export type NavLink = {
  label: string;
  href: string;
  description?: string;
};

/**
 * Header navigation.
 *
 * The header is deliberately small: five anchors into the homepage and one
 * call to action. Every other public route stays reachable from the footer
 * (see FOOTER_COLUMNS), so nothing is orphaned by keeping the header this
 * quiet.
 *
 * The anchors are written as `/#section` rather than `#section` so they work
 * from every page — on the homepage they are a same-page scroll.
 */
export const HOME_ANCHORS: NavLink[] = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Examples", href: "/#examples" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
];

/**
 * Footer navigation: three columns, the first carrying two labelled groups.
 *
 * The reference footer has three link columns. Zybble has more public routes
 * than fit three headings, so "Solutions" sits inside the Product column
 * rather than being dropped — losing the link would orphan those pages now
 * that the header no longer carries menus.
 */
export const FOOTER_COLUMNS: Array<{
  title: string;
  groups: Array<{ title?: string; links: NavLink[] }>;
}> = [
  {
    title: "Product",
    groups: [
      {
        links: [
          { label: "Features", href: "/features" },
          { label: "How it works", href: "/how-it-works" },
          { label: "Pricing", href: "/pricing" },
          { label: "Examples", href: "/examples" },
          { label: "AI video repurposing", href: "/ai-video-repurposing" },
          { label: "AI clip generator", href: "/ai-clip-generator" },
        ],
      },
      {
        title: "Solutions",
        links: [
          { label: "Long video to Shorts", href: "/long-video-to-shorts" },
          { label: "Podcast clip maker", href: "/podcast-clip-maker" },
          { label: "Webinar to clips", href: "/webinar-to-clips" },
          { label: "For creators", href: "/for-content-creators" },
          { label: "For agencies", href: "/for-agencies" },
        ],
      },
    ],
  },
  {
    title: "Resources",
    groups: [
      {
        links: [
          { label: "Blog", href: "/blog" },
          { label: "Free tools", href: "/tools" },
          { label: "Compare tools", href: "/compare" },
          { label: "Guides", href: "/guides" },
          { label: "Tutorials", href: "/tutorials" },
          { label: "Help Center", href: "/help-center" },
        ],
      },
    ],
  },
  {
    title: "Company",
    groups: [
      {
        links: [
          { label: "About", href: "/about" },
          { label: "Contact", href: "/contact" },
          { label: "Support", href: "/contact#support" },
          { label: "Log in", href: "/login" },
          { label: "Privacy Policy", href: "/privacy" },
          { label: "Terms", href: "/terms" },
          { label: "Refund Policy", href: "/refund-policy" },
        ],
      },
    ],
  },
];
