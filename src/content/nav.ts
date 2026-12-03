export type NavLink = {
  label: string;
  href: string;
  description?: string;
};

export type NavItem =
  | { kind: "link"; label: string; href: string }
  | { kind: "menu"; label: string; id: string; items: NavLink[] };

/**
 * Five top-level items keeps the primary navigation inside the 5–7 range that
 * Hick's Law research recommends; the dropdowns use progressive disclosure
 * rather than flattening the whole site into the header.
 *
 * Phase 2 added solution, comparison and tool routes. They are reachable from
 * the Product and Resources menus rather than as new top-level items, so the
 * header stays the same size.
 */
export const PRIMARY_NAV: NavItem[] = [
  {
    kind: "menu",
    label: "Product",
    id: "product",
    items: [
      {
        label: "Features",
        href: "/features",
        description: "Highlight detection, captions, reframing and export.",
      },
      {
        label: "AI video repurposing",
        href: "/ai-video-repurposing",
        description: "The whole workflow, end to end.",
      },
      {
        label: "AI clip generator",
        href: "/ai-clip-generator",
        description: "How automatic clip selection decides what to cut.",
      },
      {
        label: "Long video to Shorts",
        href: "/long-video-to-shorts",
        description: "Formats, aspect ratios and platform specs.",
      },
      {
        label: "Examples",
        href: "/examples",
        description: "Short-form clips produced from long recordings.",
      },
    ],
  },
  {
    kind: "menu",
    label: "Solutions",
    id: "solutions",
    items: [
      {
        label: "Podcast clip maker",
        href: "/podcast-clip-maker",
        description: "Interview and conversation footage.",
      },
      {
        label: "Webinar to clips",
        href: "/webinar-to-clips",
        description: "Getting a month of posts from one event.",
      },
      {
        label: "For content creators",
        href: "/for-content-creators",
        description: "Fitting clip production into a weekly rhythm.",
      },
      {
        label: "For agencies",
        href: "/for-agencies",
        description: "Clip work across a client roster.",
      },
    ],
  },
  { kind: "link", label: "How it works", href: "/how-it-works" },
  { kind: "link", label: "Pricing", href: "/pricing" },
  {
    kind: "menu",
    label: "Resources",
    id: "resources",
    items: [
      {
        label: "Blog",
        href: "/blog",
        description: "Practical writing on repurposing long-form video.",
      },
      {
        label: "Free tools",
        href: "/tools",
        description: "Aspect ratio, duration and volume calculators.",
      },
      {
        label: "Compare tools",
        href: "/compare",
        description: "Zybble against OpusClip, Klap and Vizard.",
      },
      {
        label: "Guides",
        href: "/guides",
        description: "Walkthroughs of the Zybble workflow.",
      },
      {
        label: "Tutorials",
        href: "/tutorials",
        description: "Short lessons on getting better clips.",
      },
      {
        label: "Help Center",
        href: "/help-center",
        description: "Credits, uploads, exports and billing.",
      },
    ],
  },
];

export const FOOTER_NAV: Array<{ title: string; links: NavLink[] }> = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "How It Works", href: "/how-it-works" },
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
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Free tools", href: "/tools" },
      { label: "Compare tools", href: "/compare" },
      { label: "Guides", href: "/guides" },
      { label: "Tutorials", href: "/tutorials" },
      { label: "Help Center", href: "/help-center" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Support", href: "/contact#support" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Refund Policy", href: "/refund-policy" },
    ],
  },
];
