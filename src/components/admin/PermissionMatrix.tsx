"use client";

import { Fragment, useState } from "react";
import { cn } from "@/lib/cn";
import {
  ROLES,
  SENSITIVE_PERMISSIONS,
  can,
  explainAccess,
  orderedGroups,
  permissionsFor,
  canRemoveRole,
} from "@/lib/admin/permissions";
import type { AdminRole } from "@/lib/admin/types";
import { GovernanceGate, StatusPill } from "./Primitives";
import { Panel, PanelHeading } from "@/components/dashboard/Primitives";
import {
  Alert,
  Check,
  Close,
  Help,
  Lock,
  ShieldAlert,
  ShieldCheck,
  User,
} from "@/components/ui/Icons";

/**
 * Who can do what.
 *
 * Three views, answering the three questions an access review actually
 * asks — drawn from the same data so they cannot disagree:
 *
 *  1. **The matrix** — does this role have this power? Rows are actions
 *     written as verbs, grouped by resource, with the sensitive ones sorted
 *     to the top of their group so the consequential powers are read first.
 *  2. **Explain access** — why can this person do this? Access without
 *     provenance is a mystery, so every answer names the role, who granted
 *     it and who else holds it.
 *  3. **Sensitive actions** — who could do the dangerous things? The short
 *     list a reviewer needs before signing anything off.
 *
 * This table is a description of the model, and the model is what the server
 * checks: every API route and every read runs `requirePermission` against
 * this same list before it does anything. Rendering a tick here still grants
 * nothing, and withholding a control here withholds nothing either — the
 * check is on the server, where a request cannot talk its way past it.
 */
export function PermissionMatrix() {
  const [explainRole, setExplainRole] = useState<AdminRole>("support");
  const [explainPermission, setExplainPermission] = useState(
    "generations:retry",
  );

  const identity = {
    name: "This administrator",
    role: explainRole,
    grantedBy: "the owner",
    grantedAt: "on file in the audit log",
  };

  const explanation = explainAccess(identity, explainPermission);
  const groups = orderedGroups();

  return (
    <div className="flex flex-col gap-5">
      <GovernanceGate
        satisfied={false}
        title="This screen cannot change who holds a role"
        pendingText="Every permission listed here is enforced on the server: each API route and each read checks it before it runs, and the role is read from the database on every request. What is missing is a way to grant or revoke a role from this panel — admin_roles is changed in the database directly, so a grant is only as good as the change management around it."
        satisfiedText=""
      />

      {/* ---- the roles ---- */}
      <Panel>
        <PanelHeading
          title="Roles"
          description="Named after the work, not after a scope string. A role whose name does not describe its job gets over-granted “to be safe”, which is how privilege creep starts."
        />
        <ul className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {ROLES.map((role) => {
            const count = permissionsFor(role.id).length;
            return (
              <li
                key={role.id}
                className="flex flex-col rounded-tile bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-ink">
                      {role.label}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-body">
                      {role.job}
                    </p>
                  </div>
                  <StatusPill tone={role.id === "owner" ? "info" : "neutral"}>
                    {count} powers
                  </StatusPill>
                </div>

                <p className="mt-3 rounded-control bg-surface-2 p-3 text-sm leading-relaxed text-body">
                  <strong className="font-medium text-ink">Cannot:</strong>{" "}
                  {role.cannotDo}
                </p>

                {role.id === "owner" ? (
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-muted">
                    <Lock className="mt-0.5 size-3 shrink-0" />
                    At least one owner must always exist. Removing the last one
                    is blocked: promote another administrator first.
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Panel>

      {/* ---- explain access ---- */}
      <Panel>
        <PanelHeading
          title="Explain access"
          description="Ask why a person can do a thing, and get the chain of reasoning rather than a guess."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="explain-role"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Role
            </label>
            <select
              id="explain-role"
              value={explainRole}
              onChange={(event) => setExplainRole(event.target.value as AdminRole)}
              className="h-11 w-full appearance-none rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              {ROLES.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="explain-permission"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Action
            </label>
            <select
              id="explain-permission"
              value={explainPermission}
              onChange={(event) => setExplainPermission(event.target.value)}
              className="h-11 w-full appearance-none rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              {groups.map((group) => (
                <optgroup key={group.id} label={group.label}>
                  {group.permissions.map((permission) => (
                    <option key={permission.id} value={permission.id}>
                      {permission.label}
                      {permission.sensitive ? " (sensitive)" : ""}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        <div
          role="status"
          className={cn(
            "mt-4 rounded-control p-4",
            explanation ? "bg-success-soft" : "bg-white",
          )}
        >
          <p className="flex items-start gap-2.5 text-base leading-relaxed">
            {explanation ? (
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success-ink" />
            ) : (
              <Close className="mt-0.5 size-4 shrink-0 text-muted" />
            )}
            <span className="text-ink">
              {explanation ??
                `The ${ROLES.find((role) => role.id === explainRole)?.label} role cannot perform this action.`}
            </span>
          </p>
        </div>
      </Panel>

      {/* ---- sensitive actions ---- */}
      <Panel>
        <PanelHeading
          title="Sensitive actions"
          description="Deletions, exports, money and access management. These are the powers an access review starts with."
          action={<StatusPill tone="warning">{SENSITIVE_PERMISSIONS.length} total</StatusPill>}
        />
        <ul className="flex flex-col divide-y divide-[var(--color-line)]">
          {SENSITIVE_PERMISSIONS.map((permission) => (
            <li key={permission.id} className="py-3.5">
              <div className="flex flex-wrap items-start gap-2">
                <p className="min-w-0 flex-1 text-base font-medium text-ink">
                  {permission.label}
                </p>
                <p className="flex flex-wrap gap-1.5">
                  {permission.roles.map((role) => (
                    <span
                      key={role}
                      className="inline-flex rounded-pill bg-surface-2 px-2 py-0.5 text-xs text-body"
                    >
                      {ROLES.find((entry) => entry.id === role)?.label ?? role}
                    </span>
                  ))}
                </p>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-body">
                {permission.detail}
              </p>
            </li>
          ))}
        </ul>
      </Panel>

      {/* ---- the matrix ---- */}
      <Panel padded={false} className="overflow-hidden">
        <div className="p-5 sm:p-6">
          <PanelHeading
            title="Permission matrix"
            description="Rows are actions grouped by resource. Sensitive actions are sorted to the top of their group. A tick means the role holds the power today."
          />
        </div>

        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[52rem] border-collapse text-left">
            <caption className="sr-only">
              Which role holds which permission
            </caption>
            <thead>
              <tr className="border-b border-line bg-surface-2">
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-medium uppercase tracking-[0.06em] text-muted"
                >
                  Action
                </th>
                {ROLES.map((role) => (
                  <th
                    key={role.id}
                    scope="col"
                    className="px-3 py-3 text-center text-xs font-medium uppercase tracking-[0.06em] text-muted"
                  >
                    {role.label}
                    <span className="mt-0.5 block text-[0.625rem] font-normal normal-case tracking-normal text-muted">
                      {permissionsFor(role.id).length} powers
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <Fragment key={group.id}>
                  <tr className="bg-surface-2">
                    <th
                      colSpan={ROLES.length + 1}
                      scope="colgroup"
                      className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-[0.08em] text-ink"
                    >
                      {group.label}
                    </th>
                  </tr>

                  {group.permissions.map((permission) => (
                    <tr
                      key={permission.id}
                      className="border-t border-line transition-colors duration-150 hover:bg-surface-2"
                    >
                      <th scope="row" className="px-4 py-3 text-left font-normal">
                        <span className="flex items-start gap-2">
                          {permission.sensitive ? (
                            <Alert
                              className="mt-0.5 size-3.5 shrink-0 text-warning-ink"
                              aria-label="Sensitive"
                            />
                          ) : null}
                          <span>
                            <span className="block text-base text-ink">
                              {permission.label}
                            </span>
                            <span className="mt-0.5 block max-w-[34rem] text-sm leading-relaxed text-muted">
                              {permission.detail}
                            </span>
                          </span>
                        </span>
                      </th>

                      {ROLES.map((role) => {
                        const held = can(role.id, permission.id);
                        return (
                          <td
                            key={role.id}
                            className="px-3 py-3 text-center"
                          >
                            {held ? (
                              <span className="inline-flex size-6 items-center justify-center rounded-pill bg-violet-light text-violet">
                                <Check className="size-3.5" />
                                <span className="sr-only">
                                  {role.label} holds {permission.label}
                                </span>
                              </span>
                            ) : (
                              <span
                                aria-label={`${role.label} does not hold ${permission.label}`}
                                className="inline-flex size-6 items-center justify-center text-muted/50"
                              >
                                —
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* ---- removal guard ---- */}
      <Panel>
        <PanelHeading
          title="Change management"
          description="What a role change does before it is saved."
        />
        <ul className="flex flex-col gap-2.5">
          {[
            [
              "A diff before the save",
              "Any role edit is previewed as who gains and who loses access, then applied in one step that writes to the audit log.",
            ],
            [
              "The last owner is protected",
              canRemoveRole("owner", 1).reason,
            ],
            [
              "Every grant carries provenance",
              "Role assignments record who granted them and when, so an access review can be answered rather than investigated.",
            ],
            [
              "Changes take effect on the next request",
              "Not on the next login. A revoked permission should stop working immediately.",
            ],
          ].map(([title, detail]) => (
            <li key={title} className="flex gap-2.5">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted" />
              <span className="text-base leading-relaxed text-body">
                <strong className="font-medium text-ink">{title}:</strong>{" "}
                {detail}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-start gap-2.5 rounded-tile bg-white p-4">
          <Help className="mt-0.5 size-4 shrink-0 text-muted" />
          <p className="text-sm leading-relaxed text-body">
            <strong className="font-medium text-ink">
              There is no public administrator sign-up.
            </strong>{" "}
            A person reaches this panel through a role granted on an existing
            account. There is no registration page for administrators, no
            request-access form, and no self-service elevation — because the
            one thing worse than an over-privileged account is an account that
            can grant itself privilege.
          </p>
        </div>
      </Panel>
    </div>
  );
}

/** Small read-only summary, used on the settings page. */
export function RoleSummary() {
  return (
    <ul className="flex flex-col gap-2">
      {ROLES.map((role) => (
        <li
          key={role.id}
          className="flex items-center gap-3 rounded-control bg-white p-3"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-violet-light text-violet">
            <User className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">{role.label}</p>
            <p className="truncate text-xs text-muted">{role.job}</p>
          </div>
          <span className="shrink-0 text-sm tabular-nums text-muted">
            {permissionsFor(role.id).length}
          </span>
        </li>
      ))}
    </ul>
  );
}
