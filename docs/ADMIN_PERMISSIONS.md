# Admin Permissions

The authorisation model, its rationale, and the enforcement work Phase 6 must
do.

Source of truth: `src/lib/admin/permissions.ts`. The matrix on `/admin/roles`
is generated from it, and this document is the reasoning behind it. If they
ever disagree, the code wins — but a disagreement is a bug.

---

## 1. The one thing this document must not mislead you about

**The interface is not the security boundary.**

Hiding a control is ergonomics. It protects against a mis-click and against
nothing else. Phase 5 renders every permission as a tick or an em dash and
enforces none of them, because there is no server to enforce them on.

Every permission listed below must be checked in **two** places in Phase 6:

1. **The API layer** — every Server Action and route handler must verify the
   actor holds the permission before acting. Never trust the frontend.
2. **The database layer** — row-level security keyed to `auth.uid()`, so a
   direct query cannot do what the API would have refused.

The UI is the third layer and the least important one. The panel says this at
the top of every page rather than letting a rendered tick imply it grants
anything.

---

## 2. Roles are named after jobs

Five roles, each described by the work rather than by an internal scope
string.

| Role | The job | Deliberately cannot |
| --- | --- | --- |
| **Owner** | Full control of the business, including billing, staff access and settings. | Nothing. This role is the root of the trust chain. |
| **Finance operator** | Reconciles payments and provider cost, and corrects credit balances with a reason. | Change what customers see publicly; manage staff roles; delete customer data. |
| **Support agent** | Helps customers: reads accounts, retries failed generations, reads contact submissions. | Move money; grant credits; change public content; see other administrators' activity. |
| **Content manager** | Runs the public trust surfaces: showcase, testimonials, brand logos. | See customer personal data; touch payments or credits; change settings. |
| **Read-only auditor** | Reviews everything that happened without being able to change any of it. | Perform any write action. This is the point of the role. |

Why job names: **a role whose name does not describe its work gets
over-granted "to be safe"**, which is how privilege creep starts. "Finance
operator" is a thing a person can be trusted to explain in an access review;
`billing:write:org_scope` is not.

Start with the minimum viable set and add roles only when a genuine need
emerges. Each additional role multiplies the combinations to test, document
and support.

---

## 3. Permissions

Twenty-four permissions in five groups. Each is an action written as a verb a
person would say out loud, not a scope string.

### Customers

| Action | Sensitive | Roles |
| --- | --- | --- |
| Delete a customer and their data | ✅ | Owner |
| Suspend or reactivate an account | ✅ | Owner, Support |
| Read customer personal data | ✅ | Owner, Support, Finance |
| View customer accounts | — | Owner, Support, Finance, Auditor |
| Write an administrative note | — | Owner, Support |

### Money and credits

| Action | Sensitive | Roles |
| --- | --- | --- |
| Adjust a credit balance | ✅ | Owner, Finance |
| Grant promotional credits | ✅ | Owner, Finance |
| Record a refund or dispute | ✅ | Owner, Finance |
| View payments and the credit ledger | ✅ | Owner, Finance, Auditor |
| View provider cost and margin | — | Owner, Finance, Auditor |

### Processing and delivery

| Action | Sensitive | Roles |
| --- | --- | --- |
| Delete stored media assets | ✅ | Owner |
| Reconcile a generation against the provider | ✅ | Owner, Finance |
| Replay a webhook event | ✅ | Owner |
| Retry a failed generation | — | Owner, Support |
| View generations, clips, jobs and webhooks | — | Owner, Support, Finance, Auditor |

### Public content

| Action | Sensitive | Roles |
| --- | --- | --- |
| Publish or unpublish public content | ✅ | Owner, Content |
| Record rights, consent and licence verification | ✅ | Owner, Content |
| Edit showcase, testimonials and brand logos | — | Owner, Content |
| View content inventory | — | Owner, Content, Auditor |

### Operations

| Action | Sensitive | Roles |
| --- | --- | --- |
| Change who can do what | ✅ | Owner |
| Change application settings | ✅ | Owner |
| View audit logs | ✅ | Owner, Auditor |
| View contact submissions | ✅ | Owner, Support |
| View application settings | — | Owner, Auditor |

**Sensitive** marks deletions, exports, money and access management. In the
matrix these sort to the top of their group so the consequential powers are
read first.

### Notable placements, and why

- **`payments:view` is sensitive but `credits:view` is not.** Payment records
  carry card-level and personal information; provider cost does not.
- **`audit:view` is sensitive and held by Owner and Auditor only.** Support
  agents do not need to see other staff's activity — least privilege applies
  between employees, not just between employee and customer.
- **`users:view_contact` is separated from `users:view.** The customer's
  name and email are personal data belonging to someone who may never have
  paid Zybble; account status and usage counts are not.
- **`content:governance` is sensitive.** Marking footage as cleared to use is
  the gate between private inventory and a public claim about someone else's
  work.

---

## 4. Explain access

> **Why can this person do this?**

Access without provenance is a mystery, and every access review turns into an
investigation. `explainAccess()` answers with the chain:

> *Dana can adjust a credit balance because they hold the Finance operator
> role (granted by the owner on 3 March) — along with Owner.*

The UI at `/admin/roles` exposes this as a query: pick a role, pick an
action, get the sentence. If the role cannot perform the action, it says so
plainly rather than rendering an empty answer.

Each role assignment must store `granted_by` and `granted_at`. Without them
the chain cannot be reconstructed and the feature is decoration.

---

## 5. Change management

### A diff before the save

A role edit is previewed as **who gains and who loses access**, then applied
in one step that writes to the audit log. This is the same principle as the
`ConfirmAction` diff on every administrative action: blast radius is legible
before the fact or not at all.

### The last owner cannot be removed

```ts
canRemoveRole("owner", 1)
// → { allowed: false, reason: "Every organisation needs at least one owner.
//      Promote someone else to owner first." }
```

The "last admin problem" is the most common way an organisation locks itself
out of its own tooling. The check belongs on the server — the UI message is
a courtesy.

### Changes take effect on the next request

Not the next login. A revoked permission should stop working immediately.
Role changes mid-session are the norm in incident response, where the whole
point is to take access away from someone who has it right now.

### Least privilege as a default

A new role starts with **nothing** and gets permissions added deliberately.
A new role that inherits administrator access until someone remembers to
restrict it is a mistake waiting to surface.

---

## 6. Audit requirements

An audit trail nobody can read is the same as no audit trail. Every entry
carries:

| Field | Why |
| --- | --- |
| `actorId`, `actorName`, `actorRole` | who |
| `action` | what they did, in plain words |
| `targetType`, `targetId`, `targetLabel` | to what |
| `createdAt` | when |
| `reason` | why — **mandatory on every sensitive action** |
| `previousValue`, `newValue` | what changed, where a value changed |
| `requestIp`, `userAgent` | request metadata for sensitive actions |

**The entry is written before the action takes effect.** The confirmation
dialog tells the operator this, so it has to be true. If the action then
fails, the log still records the attempt — which is the correct and useful
outcome.

The entry comes after the checks that can refuse the action (the record
exists, its state allows the change) and before the action itself, so a
refusal is never logged as an attempt. An attempt that was logged and then
failed is followed by a second entry whose action ends in `_failed`, so the
log never reads as a change that happened when it did not.

**The log is append-only.** No edit, no delete. That is the only reason it
can be relied upon during an access review.

Minimum events to log, beyond administrative UI actions: authentication
attempts, authorisation denials (who was refused and why), role definition
changes, role assignments and revocations, data exports, and emergency
access elevation. A denied authorisation is often the first sign of either a
misconfigured role or an intrusion attempt.

The table is filterable by action group, actor role and date window.

---

## 7. Enforcement checklist for Phase 6

- [x] `/admin/*` is gated in `app/(admin)/layout.tsx` by `resolveAdmin()`,
      and `/api/admin/*` by `requirePermission` per action. There is no
      proxy: a proxy is a redirect, not an authorization boundary
- [ ] Every Server Action checks the relevant permission id before acting
- [ ] Every Admin table has RLS keyed to `auth.uid()`
- [ ] Administrative tables (`admin_roles`, `admin_audit_logs`) reject writes
      from non-owner roles at the database level
- [ ] `users:delete`, `assets:delete`, `webhooks:replay`, `roles:manage`,
      `settings:manage` additionally require re-authentication or a second
      approver
- [ ] Permission checks themselves are logged for sensitive actions
- [ ] An "explain access" endpoint returns *why* a user can or cannot do a
      thing — useful for support and for debugging a denial
- [ ] Access review export: role definitions, assignments with provenance,
      and a machine-readable snapshot an auditor can work from
- [ ] There is still no public administrator sign-up and no self-service
      elevation

---

## 8. Deliberately not exposed in the UI

Two operations exist in the backend design and are **not** given controls:

| Operation | Why it is withheld |
| --- | --- |
| **Replaying a webhook** | Can double-process an event if idempotency is not exact. Becomes available once authorization can restrict it to the owner role. |
| **Deleting a stored asset** | Breaks a customer's download links and there is no undo. Gated behind authorization this phase cannot enforce. |

Both are documented on the generation detail page with that reasoning, so the
decision is visible rather than mysterious.

This follows the brief directly: retry and reconciliation UI should exist
"only for operations that are safe and actually implemented". Retry is safe
by construction — it submits an identical job and cannot modify an existing
one. Reconcile is safe by construction — it reads the provider's record
before writing, and only touches fields the provider is authoritative for.

---

## 9. The boundary this model does not cross

There is **no public administrator sign-up**. No registration page, no
"request access" form, no self-service elevation, no role picker visible to
a customer.

A person reaches the panel through a role granted on an existing account by
an existing owner. The one thing worse than an over-privileged account is an
account that can grant itself privilege — and the request-access pattern,
well-meant though it is, is exactly how that happens when the routing is
loose.

The `/admin` route links to `/login` for this reason and nowhere else.
