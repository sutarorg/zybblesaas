/**
 * Dashboard navigation.
 *
 * Customer-facing routes only. There is no admin group here and no
 * conditional admin link — an ordinary customer must never be shown an
 * administrative destination, so the structure simply does not contain one.
 */

export type DashboardNavItem = {
  label: string;
  href: string;
  icon:
    | "home"
    | "folder"
    | "upload"
    | "layers"
    | "film"
    | "wallet"
    | "receipt"
    | "settings";
  /** Matched with startsWith so detail pages keep the parent active. */
  matchPrefix?: string;
};

export type DashboardNavGroup = {
  id: string;
  label: string | null;
  items: DashboardNavItem[];
};

export const DASHBOARD_NAV: DashboardNavGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      { label: "Overview", href: "/dashboard", icon: "home" },
      {
        label: "Projects",
        href: "/dashboard/projects",
        icon: "folder",
        matchPrefix: "/dashboard/projects",
      },
      {
        label: "New clips",
        href: "/dashboard/projects/new",
        icon: "upload",
      },
      {
        label: "Generations",
        href: "/dashboard/generations",
        icon: "layers",
        matchPrefix: "/dashboard/generations",
      },
      {
        label: "Clips",
        href: "/dashboard/clips",
        icon: "film",
        matchPrefix: "/dashboard/clips",
      },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [
      { label: "Credits", href: "/dashboard/credits", icon: "wallet" },
      { label: "Purchases", href: "/dashboard/purchases", icon: "receipt" },
      {
        label: "Settings",
        href: "/dashboard/settings",
        icon: "settings",
        matchPrefix: "/dashboard/settings",
      },
    ],
  },
];

/** Human-readable titles for the header breadcrumb. */
export const ROUTE_TITLES: Array<{ pattern: RegExp; title: string; parent?: { label: string; href: string } }> = [
  { pattern: /^\/dashboard$/, title: "Overview" },
  { pattern: /^\/dashboard\/projects$/, title: "Projects" },
  {
    pattern: /^\/dashboard\/projects\/new$/,
    title: "New clips",
    parent: { label: "Projects", href: "/dashboard/projects" },
  },
  {
    pattern: /^\/dashboard\/projects\/[^/]+$/,
    title: "Project",
    parent: { label: "Projects", href: "/dashboard/projects" },
  },
  { pattern: /^\/dashboard\/generations$/, title: "Generations" },
  {
    pattern: /^\/dashboard\/generations\/[^/]+$/,
    title: "Generation",
    parent: { label: "Generations", href: "/dashboard/generations" },
  },
  { pattern: /^\/dashboard\/clips$/, title: "Clips" },
  {
    pattern: /^\/dashboard\/clips\/[^/]+$/,
    title: "Clip",
    parent: { label: "Clips", href: "/dashboard/clips" },
  },
  { pattern: /^\/dashboard\/credits$/, title: "Credits" },
  { pattern: /^\/dashboard\/purchases$/, title: "Purchases" },
  { pattern: /^\/dashboard\/settings$/, title: "Settings" },
  {
    pattern: /^\/dashboard\/settings\/profile$/,
    title: "Profile",
    parent: { label: "Settings", href: "/dashboard/settings" },
  },
  {
    pattern: /^\/dashboard\/settings\/security$/,
    title: "Security",
    parent: { label: "Settings", href: "/dashboard/settings" },
  },
];

export function resolveRoute(pathname: string) {
  const match = ROUTE_TITLES.find((entry) => entry.pattern.test(pathname));
  return match ?? { title: "Dashboard", parent: undefined };
}

/** Targets for the ⌘K search. Static destinations only — no record search
 *  until there are records to search. */
export const SEARCH_TARGETS = DASHBOARD_NAV.flatMap((group) =>
  group.items.map((item) => ({
    label: item.label,
    href: item.href,
    group: group.label ?? "Workspace",
  })),
).concat([
  // The two things a customer looks for when they run out of credits, and
  // the two support destinations, are the only entries that are not a nav
  // item. Both point at the place the action happens, not at a page that
  // describes it.
  {
    label: "Top up your balance",
    href: "/dashboard/credits#top-up",
    group: "Credits",
  },
  { label: "Help & Support", href: "/help-center", group: "Support" },
  { label: "Contact support", href: "/contact", group: "Support" },
  { label: "Profile settings", href: "/dashboard/settings/profile", group: "Account" },
  { label: "Security settings", href: "/dashboard/settings/security", group: "Account" },
]);
