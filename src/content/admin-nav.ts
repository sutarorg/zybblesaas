/**
 * Administration navigation.
 *
 * Structured for operations work rather than for the shape of the database:
 * the four business surfaces an operator opens every day sit together, the
 * plumbing they troubleshoot sits together, the public trust surfaces sit
 * together, and the governance surfaces sit at the end where they are found
 * on purpose rather than by accident.
 *
 * Labels are nouns, not verbs — "Users", not "Manage Users". The work is
 * implied by the surface.
 *
 * Every item is shown to every administrator, whatever their role. A link
 * to a page the reader cannot use is a small annoyance; hiding one would be
 * an access control decision made in the browser, and `lib/admin/permissions.ts`
 * is enforced on the server instead — by the layout, by each read and by
 * each API route. Nothing in this navigation grants or withholds anything.
 */

export type AdminNavItem = {
  label: string;
  href: string;
  icon:
    | "home"
    | "user"
    | "wallet"
    | "billing"
    | "chart"
    | "layers"
    | "film"
    | "activity"
    | "plug"
    | "clip"
    | "quote"
    | "badge"
    | "inbox"
    | "settings"
    | "shield"
    | "scroll";
  /** Matched with startsWith so detail pages keep the parent active. */
  matchPrefix?: string;
  /** Sub-label shown when the sidebar is collapsed to icons. */
  hint?: string;
};

export type AdminNavGroup = {
  id: string;
  label: string;
  items: AdminNavItem[];
};

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/admin",
        icon: "home",
      },
    ],
  },
  {
    id: "business",
    label: "Business",
    items: [
      {
        label: "Users",
        href: "/admin/users",
        icon: "user",
        matchPrefix: "/admin/users",
      },
      {
        label: "Payments",
        href: "/admin/payments",
        icon: "wallet",
      },
      {
        label: "Credit Ledger",
        href: "/admin/credits",
        icon: "billing",
      },
      {
        label: "Analytics",
        href: "/admin/analytics",
        icon: "chart",
      },
    ],
  },
  {
    id: "processing",
    label: "Processing",
    items: [
      {
        label: "Generations",
        href: "/admin/generations",
        icon: "layers",
        matchPrefix: "/admin/generations",
      },
      {
        label: "Clips",
        href: "/admin/clips",
        icon: "film",
      },
      {
        label: "Background Jobs",
        href: "/admin/jobs",
        icon: "activity",
      },
      {
        label: "Webhooks",
        href: "/admin/webhooks",
        icon: "plug",
      },
    ],
  },
  {
    id: "content",
    label: "Content",
    items: [
      {
        label: "Showcase Clips",
        href: "/admin/showcase",
        icon: "clip",
      },
      {
        label: "Testimonials",
        href: "/admin/testimonials",
        icon: "quote",
      },
      {
        label: "Brand Logos",
        href: "/admin/brand-logos",
        icon: "badge",
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    items: [
      {
        label: "Contact Submissions",
        href: "/admin/contact-submissions",
        icon: "inbox",
      },
      {
        label: "Settings",
        href: "/admin/settings",
        icon: "settings",
      },
      {
        label: "Admin Roles",
        href: "/admin/roles",
        icon: "shield",
      },
      {
        label: "Audit Logs",
        href: "/admin/audit-logs",
        icon: "scroll",
      },
    ],
  },
];

/** The two pinned actions at the bottom of the rail. */
export const ADMIN_NAV_FOOTER = [
  {
    label: "Back to Customer App",
    href: "/dashboard",
    icon: "external" as const,
  },
  {
    label: "Logout",
    href: "/login",
    icon: "logout" as const,
  },
];

/** Human-readable titles for the top-bar breadcrumb. */
export const ADMIN_ROUTE_TITLES: Array<{
  pattern: RegExp;
  title: string;
  parent?: { label: string; href: string };
}> = [
  { pattern: /^\/admin$/, title: "Dashboard" },
  { pattern: /^\/admin\/users$/, title: "Users" },
  {
    pattern: /^\/admin\/users\/[^/]+$/,
    title: "User",
    parent: { label: "Users", href: "/admin/users" },
  },
  { pattern: /^\/admin\/generations$/, title: "Generations" },
  {
    pattern: /^\/admin\/generations\/[^/]+$/,
    title: "Generation",
    parent: { label: "Generations", href: "/admin/generations" },
  },
  { pattern: /^\/admin\/clips$/, title: "Clips" },
  { pattern: /^\/admin\/payments$/, title: "Payments" },
  {
    pattern: /^\/admin\/transactions$/,
    title: "All transactions",
    parent: { label: "Credit Ledger", href: "/admin/credits" },
  },
  { pattern: /^\/admin\/credits$/, title: "Credit Ledger" },
  { pattern: /^\/admin\/analytics$/, title: "Analytics" },
  { pattern: /^\/admin\/jobs$/, title: "Background Jobs" },
  { pattern: /^\/admin\/webhooks$/, title: "Webhooks" },
  { pattern: /^\/admin\/showcase$/, title: "Showcase Clips" },
  { pattern: /^\/admin\/testimonials$/, title: "Testimonials" },
  { pattern: /^\/admin\/brand-logos$/, title: "Brand Logos" },
  { pattern: /^\/admin\/contact-submissions$/, title: "Contact Submissions" },
  { pattern: /^\/admin\/settings$/, title: "Settings" },
  {
    pattern: /^\/admin\/roles$/,
    title: "Admin Roles",
    parent: { label: "Settings", href: "/admin/settings" },
  },
  { pattern: /^\/admin\/audit-logs$/, title: "Audit Logs" },
];

export function resolveAdminRoute(pathname: string) {
  const match = ADMIN_ROUTE_TITLES.find((entry) => entry.pattern.test(pathname));
  return match ?? { title: "Administration", parent: undefined };
}

/**
 * Destinations for the ⌘K palette.
 *
 * Surfaces only. Record search — "jump to this user, this payment, this job
 * id" — needs the data layer, and the palette says so rather than offering a
 * search box that cannot find anything.
 */
export const ADMIN_SEARCH_TARGETS = ADMIN_NAV.flatMap((group) =>
  group.items.map((item) => ({
    label: item.label,
    href: item.href,
    group: group.label,
  })),
).concat([
  {
    label: "All credit transactions",
    href: "/admin/transactions",
    group: "Business",
  },
  {
    label: "Customer application",
    href: "/dashboard",
    group: "Jump",
  },
  {
    label: "Public website",
    href: "/",
    group: "Jump",
  },
]);
