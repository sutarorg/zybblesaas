-- 0013 — operational roles
--
-- Two granularities, both needed and both real:
--
--   `role`             — the privilege tier: user, admin, super_admin.
--                        Gates entry to the panel at all. This is the
--                        coarse check every request makes first.
--
--   `operational_role` — what the administrator actually does: owner,
--                        finance, support, content or auditor. This is what
--                        `lib/admin/permissions.ts` evaluates against, and
--                        what an access review reads.
--
-- Collapsing them would mean every administrator shares every permission,
-- which defeats the point of having a permission model at all. Keeping them
-- apart means "can they reach the panel" and "what may they do in it" are
-- two questions with two answers.

alter table public.admin_roles
  add column operational_role text
    check (
      operational_role is null
      or operational_role in ('owner', 'finance', 'support', 'content', 'auditor')
    );

comment on column public.admin_roles.operational_role is
  'The administrator''s job function. Evaluated against the permission model in lib/admin/permissions.ts.';

-- A grant that reaches the panel must say what the person does there.
alter table public.admin_roles
  add constraint admin_roles_operational_required
  check (
    role = 'user'
    or operational_role is not null
  );

create index admin_roles_operational_idx
  on public.admin_roles (user_id, operational_role)
  where is_active = true;
