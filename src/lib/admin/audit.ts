import { createAdminClient } from "@/lib/supabase/admin";
import type { AdminIdentity } from "@/lib/authz";
import type { Json } from "@/lib/supabase/database.types";
import { logServerError } from "@/lib/api/log";

/**
 * Audit entries.
 *
 * Written **before** the action takes effect, because the confirmation
 * dialog tells the administrator that is what happens — and because an entry
 * that records an attempt is more useful than one that only records success.
 * A change that landed without a record is the failure mode this exists to
 * prevent, so `recordAudit` returning false means the action is refused.
 */
export type AuditInput = {
  actor: AdminIdentity;
  action: string;
  resourceType: string;
  resourceId: string;
  resourceLabel?: string | null;
  previousValue?: string | null;
  newValue?: string | null;
  reason: string;
  request?: Request;
};

export async function recordAudit(input: AuditInput): Promise<boolean> {
  const db = createAdminClient();

  const ip =
    input.request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const userAgent = input.request?.headers.get("user-agent")?.slice(0, 400) ?? null;

  const { error } = await db.from("admin_audit_logs").insert({
    actor_id: input.actor.id,
    actor_name: input.actor.email,
    actor_role: input.actor.operationalRole ?? input.actor.role,
    action: input.action,
    resource_type: input.resourceType,
    resource_id: input.resourceId,
    resource_label: input.resourceLabel ?? null,
    previous_value: input.previousValue ?? null,
    new_value: input.newValue ?? null,
    reason: input.reason.trim(),
    request_ip: ip,
    user_agent: userAgent,
  });

  if (error) {
    logServerError("lib/admin/audit", error, { stage: "insert" });
    return false;
  }
  return true;
}

/** A short, quotable description of a value change. */
export function describeChange(
  before: string | number | boolean | null,
  after: string | number | boolean | null,
): { previous: string; next: string } {
  return {
    previous: before === null ? "—" : String(before),
    next: after === null ? "—" : String(after),
  };
}

export type { Json };
