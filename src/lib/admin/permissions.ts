import type { AdminRole } from "./types";

/**
 * The authorisation model, expressed as data.
 *
 * Two hard rules run through this file:
 *
 * 1. **This is the interface contract, and the server checks it.** Every
 *    API route and every read runs `requirePermission` against this list
 *    before it does anything, and an unknown permission is denied. Hiding a
 *    button is ergonomics; it is not access control. The UI is the *third*
 *    layer, after the API and the database.
 * 2. **Roles are named after jobs, not scopes.** "Finance operator" is a
 *    thing a person can be trusted to explain; "billing:write:org_scope" is
 *    not. A role whose name does not describe its work gets over-granted
 *    "to be safe", which is how privilege creep starts.
 *
 * Design notes carried from the research, so they are not rediscovered:
 * rows are actions written as verbs, grouped by resource; sensitive actions
 * sort to the top of their group; and a permission change should be
 * previewable as a diff of who gains and who loses before it is saved.
 */

/* ------------------------------------------------------------------ roles */

export type RoleDefinition = {
  id: AdminRole;
  label: string;
  /** The job this role is for — written to be read by a non-engineer. */
  job: string;
  /** Least privilege: what the role deliberately cannot do. */
  cannotDo: string;
  /** True when the role can grant roles to other administrators. */
  managesRoles: boolean;
};

export const ROLES: RoleDefinition[] = [
  {
    id: "owner",
    label: "Owner",
    job: "Full control of the business, including billing, staff access and application settings.",
    cannotDo: "Nothing is withheld. The owner is the root of the trust chain.",
    managesRoles: true,
  },
  {
    id: "finance",
    label: "Finance operator",
    job: "Reconciles payments and provider cost, and corrects credit balances with a reason.",
    cannotDo:
      "Cannot change what a customer sees publicly, cannot manage staff roles, cannot delete customer data.",
    managesRoles: false,
  },
  {
    id: "support",
    label: "Support agent",
    job: "Helps customers: reads accounts, retries failed generations and reads contact submissions.",
    cannotDo:
      "Cannot move money, cannot grant credits, cannot change public content, cannot see other administrators' activity.",
    managesRoles: false,
  },
  {
    id: "content",
    label: "Content manager",
    job: "Runs the public trust surfaces: showcase clips, testimonials and brand logos.",
    cannotDo:
      "Cannot see customer personal data, cannot touch payments or credits, cannot change application settings.",
    managesRoles: false,
  },
  {
    id: "auditor",
    label: "Read-only auditor",
    job: "Reviews everything that happened without being able to change any of it.",
    cannotDo: "Cannot perform any write action. This is the point of the role.",
    managesRoles: false,
  },
];

/* ------------------------------------------------------------ permissions */

export type PermissionGroup = {
  id: string;
  label: string;
  permissions: Permission[];
};

export type Permission = {
  id: string;
  /** A verb phrase a person would say out loud. */
  label: string;
  /** Deletions, exports, money and access management. */
  sensitive: boolean;
  /** What this grants, in plain words. */
  detail: string;
  /** Which roles hold it. */
  roles: AdminRole[];
};

/**
 * Every permission, grouped by the resource it acts on.
 *
 * Sensitive entries are listed first within their group so the most
 * consequential powers sit at the top of the matrix where a reviewer looks
 * first.
 */
export const PERMISSIONS: PermissionGroup[] = [
  {
    id: "users",
    label: "Customers",
    permissions: [
      {
        id: "users:delete",
        label: "Delete a customer and their data",
        sensitive: true,
        detail:
          "Removes the account, its uploaded video and every generated clip. Not reversible.",
        roles: ["owner"],
      },
      {
        id: "users:suspend",
        label: "Suspend or reactivate an account",
        sensitive: true,
        detail:
          "Blocks sign-in and processing until reactivated. Existing credits are preserved.",
        roles: ["owner", "support"],
      },
      {
        id: "users:view_contact",
        label: "Read customer personal data",
        sensitive: true,
        detail: "Names, email addresses and contact-form messages.",
        roles: ["owner", "support", "finance"],
      },
      {
        id: "users:view",
        label: "View customer accounts",
        sensitive: false,
        detail: "Account status, registration date and usage counts.",
        roles: ["owner", "support", "finance", "auditor"],
      },
      {
        id: "users:note",
        label: "Write an administrative note",
        sensitive: false,
        detail: "Notes are visible to other administrators and are audited.",
        roles: ["owner", "support"],
      },
    ],
  },
  {
    id: "money",
    label: "Money and credits",
    permissions: [
      {
        id: "credits:adjust",
        label: "Adjust a credit balance",
        sensitive: true,
        detail:
          "Creates an immutable ledger transaction. A written reason is mandatory and the change is never silent.",
        roles: ["owner", "finance"],
      },
      {
        id: "credits:grant",
        label: "Grant promotional credits",
        sensitive: true,
        detail:
          "Adds credits outside a purchase. Recorded as a distinct ledger kind so it can be audited apart from revenue.",
        roles: ["owner", "finance"],
      },
      {
        id: "payments:refund",
        label: "Record a refund or dispute",
        sensitive: true,
        detail:
          "Marks a payment as refunded or disputed and posts the reversal to the ledger.",
        roles: ["owner", "finance"],
      },
      {
        id: "payments:view",
        label: "View payments and the credit ledger",
        sensitive: true,
        detail: "Payment amounts, references and every balance movement.",
        roles: ["owner", "finance", "auditor"],
      },
      {
        id: "credits:view",
        label: "View provider cost and margin",
        sensitive: false,
        detail: "ClipSDK expenditure and the derived contribution margin.",
        roles: ["owner", "finance", "auditor"],
      },
    ],
  },
  {
    id: "processing",
    label: "Processing and delivery",
    permissions: [
      {
        id: "assets:delete",
        label: "Delete stored media assets",
        sensitive: true,
        detail:
          "Removes source video or rendered clips from storage. Customer-facing download links break immediately.",
        roles: ["owner"],
      },
      {
        id: "generations:retry",
        label: "Retry a failed generation",
        sensitive: false,
        detail:
          "Resubmits an identical job to the provider. Consumes credits exactly as the original would have.",
        roles: ["owner", "support"],
      },
      {
        id: "generations:reconcile",
        label: "Reconcile a generation against the provider",
        sensitive: true,
        detail:
          "Re-reads the provider's own record and corrects the local cost and status to match it.",
        roles: ["owner", "finance"],
      },
      {
        id: "webhooks:replay",
        label: "Replay a webhook event",
        sensitive: true,
        detail:
          "Re-processes a provider event. Idempotency keys make this safe; the audit log records it regardless.",
        roles: ["owner"],
      },
      {
        id: "processing:view",
        label: "View generations, clips, jobs and webhooks",
        sensitive: false,
        detail: "Provider identifiers, statuses, timings and errors.",
        roles: ["owner", "support", "finance", "auditor"],
      },
    ],
  },
  {
    id: "content",
    label: "Public content",
    permissions: [
      {
        id: "content:publish",
        label: "Publish or unpublish public content",
        sensitive: true,
        detail:
          "Affects what the public website shows. Governance gates are checked on every publish.",
        roles: ["owner", "content"],
      },
      {
        id: "content:edit",
        label: "Edit showcase, testimonials and brand logos",
        sensitive: false,
        detail:
          "Includes reordering and featuring. Quote text is never rewritten by the system.",
        roles: ["owner", "content"],
      },
      {
        id: "content:governance",
        label: "Record rights, consent and licence verification",
        sensitive: true,
        detail:
          "Marks an asset as cleared to use. This is the gate between private inventory and a public claim.",
        roles: ["owner", "content"],
      },
      {
        id: "content:view",
        label: "View content inventory",
        sensitive: false,
        detail: "Showcase clips, testimonials and brand logo entries.",
        roles: ["owner", "content", "auditor"],
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    permissions: [
      {
        id: "roles:manage",
        label: "Change who can do what",
        sensitive: true,
        detail:
          "Grants or removes roles. Cannot remove the last owner, and every change is audited with a before and after.",
        roles: ["owner"],
      },
      {
        id: "settings:manage",
        label: "Change application settings",
        sensitive: true,
        detail:
          "Upload limits, retention periods, credit display and application status. Never stores or reveals API secrets.",
        roles: ["owner"],
      },
      {
        id: "audit:view",
        label: "View audit logs",
        sensitive: true,
        detail:
          "Who did what, to what, when and why. Includes request metadata for sensitive actions.",
        roles: ["owner", "auditor"],
      },
      {
        id: "contact:view",
        label: "View contact submissions",
        sensitive: true,
        detail: "Includes names and email addresses of people who wrote in.",
        roles: ["owner", "support"],
      },
      {
        id: "contact:manage",
        label: "Mark a contact submission as read",
        sensitive: false,
        detail:
          "Records that a message has been dealt with, or puts it back as unread. Audited, and reversible.",
        roles: ["owner", "support"],
      },
      {
        id: "settings:view",
        label: "View application settings",
        sensitive: false,
        detail: "Non-secret configuration and application status.",
        roles: ["owner", "auditor"],
      },
    ],
  },
];

/* ------------------------------------------------------------- access math */

const PERMISSION_INDEX = new Map<string, Permission>();
for (const group of PERMISSIONS) {
  for (const permission of group.permissions) {
    PERMISSION_INDEX.set(permission.id, permission);
  }
}

export function can(role: AdminRole, permissionId: string): boolean {
  return PERMISSION_INDEX.get(permissionId)?.roles.includes(role) ?? false;
}

/** Every permission a role holds, sensitive first. */
export function permissionsFor(role: AdminRole): Permission[] {
  return PERMISSIONS.flatMap((group) => group.permissions).filter((permission) =>
    permission.roles.includes(role),
  );
}

/**
 * "Why can this person do this?"
 *
 * Access without provenance is a mystery. Every role assignment carries who
 * granted it and when, so an access review can be answered instead of
 * investigated.
 */
export function explainAccess(
  identity: { name: string; role: AdminRole; grantedBy: string | null; grantedAt: string | null },
  permissionId: string,
): string | null {
  const permission = PERMISSION_INDEX.get(permissionId);
  if (!permission || !permission.roles.includes(identity.role)) return null;

  const role = ROLES.find((entry) => entry.id === identity.role);
  const granted = identity.grantedBy
    ? `granted by ${identity.grantedBy} on ${identity.grantedAt ?? "an unknown date"}`
    : "with no recorded grant";
  const scope = permission.roles.length === 1 ? "only" : "along with";

  return `${identity.name} can ${permission.label.toLowerCase()} because they hold the ${
    role?.label ?? identity.role
  } role (${granted}) — ${scope} ${permission.roles
    .map((id) => ROLES.find((entry) => entry.id === id)?.label ?? id)
    .join(", ")}.`;
}

/** Roles that could be removed without leaving the system unmanageable. */
export function canRemoveRole(
  role: AdminRole,
  currentHolders: number,
): { allowed: boolean; reason: string } {
  const definition = ROLES.find((entry) => entry.id === role);
  if (role === "owner" && currentHolders <= 1) {
    return {
      allowed: false,
      reason:
        "Every organisation needs at least one owner. Promote someone else to owner first.",
    };
  }
  return {
    allowed: true,
    reason: definition ? `Removing the ${definition.label} role.` : "",
  };
}

/** Sensitive permissions, for the "who can do the dangerous things" view. */
export const SENSITIVE_PERMISSIONS: Permission[] = PERMISSIONS.flatMap(
  (group) => group.permissions,
).filter((permission) => permission.sensitive);

/** Stable ordering for the matrix: sensitive first inside each group. */
export function orderedGroups(): PermissionGroup[] {
  return PERMISSIONS.map((group) => ({
    ...group,
    permissions: [...group.permissions].sort(
      (a, b) => Number(b.sensitive) - Number(a.sensitive),
    ),
  }));
}
