-- 0021 — application settings the operator can change at runtime
--
-- The settings page shipped with a list of values and no place to keep
-- them: every "Change" button reported that nothing was stored. This table
-- is that place, and it holds only the settings the application actually
-- reads:
--
--   status.processing   on | off   refuse new generations when off
--   status.checkout     on | off   refuse new checkouts when off
--   upload.max_bytes    integer    refuse larger uploads before any bytes move
--
-- Everything else on that page is a constant in the code, a provider limit
-- or an environment variable, and is shown as fixed. A setting that could
-- be changed but was never read would be a control that lies, so none is
-- offered.
--
-- The application reads these through the service client and falls back to
-- the shipped defaults when the table is missing or unreadable, so a
-- deployment that has not applied this migration behaves exactly as it did
-- before: accepting work, with the provider's own upload limit.
--
-- No row-level-security policy is created. There is nothing here for a
-- customer to read, and every write goes through the audited admin API,
-- which checks `settings:manage` first. Privileges are revoked from the two
-- exposed roles so that a future policy cannot accidentally open the table.
--
-- Safe to run more than once.

create table if not exists public.app_settings (
  key         text primary key,
  value       text not null,
  updated_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint app_settings_key_format
    check (key ~ '^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$'),
  constraint app_settings_value_nonempty
    check (btrim(value) <> '')
);

comment on table public.app_settings is
  'Runtime settings read by the application. Written only through the audited admin API.';

-- Dropped first so that re-running this migration does not fail on a trigger
-- that already exists. Nothing depends on the trigger's identity.
drop trigger if exists app_settings_updated_at on public.app_settings;

create trigger app_settings_updated_at
  before update on public.app_settings
  for each row execute function public.set_updated_at();

alter table public.app_settings enable row level security;

revoke all on public.app_settings from anon, authenticated;
grant all on public.app_settings to service_role;

-- The shipped defaults, which are also what the application uses when the
-- table cannot be read. Inserted rather than updated, so re-running this
-- migration never overwrites a value an operator has since changed.
insert into public.app_settings (key, value) values
  ('status.processing', 'on'),
  ('status.checkout', 'on'),
  ('upload.max_bytes', '5368709120')
on conflict (key) do nothing;
