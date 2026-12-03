-- 0007 — marketing content: showcase, testimonials, brand logos
--
-- These power the public homepage and the admin managers. Each carries the
-- governance gate that decides whether it may appear publicly, because every
-- one of them is a claim about a real person, a real company or real
-- footage. The gate is a column here and a condition in the publish
-- function — it is not a checkbox the UI happens to respect.

-- ── showcase clips ──────────────────────────────────────────────────────

create table public.showcase_clips (
  id                uuid primary key default gen_random_uuid(),
  title             text not null check (char_length(btrim(title)) between 1 and 160),
  category          text not null check (char_length(category) <= 60),
  duration_seconds  integer not null check (duration_seconds > 0),
  width             integer not null check (width > 0),
  height            integer not null check (height > 0),

  -- Public bucket only. A showcase clip is approved marketing material; it
  -- must never point at the private bucket.
  video_key         text not null,
  poster_key        text not null,
  public_base_url   text not null,

  alt_text          text not null check (char_length(btrim(alt_text)) between 1 and 200),
  sort_order        integer not null default 0,
  featured          boolean not null default false,
  published         boolean not null default false,

  -- The gate. `rights_cleared` is the licence position for the footage; the
  -- pair is what the publish function checks.
  rights_cleared    boolean not null default false,
  rights_note       text,
  asset_verified    boolean not null default false,

  approved_by       uuid references auth.users (id),
  approved_at       timestamptz,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

comment on table public.showcase_clips is
  'Approved sample clips for the public carousel. Published only when rights_cleared is true.';

create index showcase_clips_public_idx
  on public.showcase_clips (sort_order, created_at desc)
  where published = true;

create trigger showcase_clips_updated_at
  before update on public.showcase_clips
  for each row execute function public.set_updated_at();

-- At most one featured card, so the carousel cannot end up with two.
create unique index showcase_clips_featured_unique
  on public.showcase_clips (featured)
  where featured = true;

-- ── testimonials ────────────────────────────────────────────────────────

create table public.testimonials (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null check (char_length(btrim(name)) between 1 and 120),
  -- Verbatim. The application never rewrites this, and the audit trail
  -- records any correction.
  quote               text not null check (char_length(btrim(quote)) between 1 and 1200),
  avatar_path         text,

  sort_order          integer not null default 0,
  published           boolean not null default false,

  -- Two separate facts. A real quote used without permission is still a
  -- problem, so publication requires both.
  verified_genuine    boolean not null default false,
  authorised_by_author boolean not null default false,

  approved_by         uuid references auth.users (id),
  approved_at         timestamptz,

  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

comment on table public.testimonials is
  'Owner-supplied customer quotes. Published only when both authenticity and consent are confirmed.';

create index testimonials_public_idx
  on public.testimonials (sort_order, created_at desc)
  where published = true;

create trigger testimonials_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

-- ── brand logos ─────────────────────────────────────────────────────────

create table public.brand_logos (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null check (char_length(btrim(name)) between 1 and 80),
  display_name          text not null,
  alt_text              text not null check (char_length(btrim(alt_text)) between 1 and 200),

  -- The brand's own authorised file. A generated or redrawn wordmark is a
  -- fabricated trade mark, so this is always a supplied asset.
  asset_path            text,
  monochrome_path       text,

  sort_order            integer not null default 0,
  published             boolean not null default false,

  -- A brand strip is a public claim of a customer, partner or endorsement
  -- relationship. Both gates must hold before anything is published.
  relationship_verified boolean not null default false,
  asset_licensed        boolean not null default false,

  approved_by           uuid references auth.users (id),
  approved_at           timestamptz,
  note                  text,

  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

comment on table public.brand_logos is
  'Requested brand names for the trust strip. Published only when the relationship and the wordmark licence are both confirmed.';

create unique index brand_logos_name_unique on public.brand_logos (name);
create index brand_logos_public_idx
  on public.brand_logos (sort_order, created_at desc)
  where published = true;

create trigger brand_logos_updated_at
  before update on public.brand_logos
  for each row execute function public.set_updated_at();

-- ── row-level security ──────────────────────────────────────────────────
--
-- Published content is public and readable by anyone. Unpublished content,
-- and every governance flag on it, is administrative: it records rights
-- positions and consent that are nobody else's business.

alter table public.showcase_clips enable row level security;
alter table public.testimonials enable row level security;
alter table public.brand_logos enable row level security;

create policy "showcase_clips_public_read"
  on public.showcase_clips for select
  using (published = true and rights_cleared = true);

create policy "showcase_clips_admin_read"
  on public.showcase_clips for select
  using (public.is_admin());

create policy "testimonials_public_read"
  on public.testimonials for select
  using (published = true and verified_genuine = true and authorised_by_author = true);

create policy "testimonials_admin_read"
  on public.testimonials for select
  using (public.is_admin());

create policy "brand_logos_public_read"
  on public.brand_logos for select
  using (
    published = true
    and relationship_verified = true
    and asset_licensed = true
    and asset_path is not null
  );

create policy "brand_logos_admin_read"
  on public.brand_logos for select
  using (public.is_admin());

-- No write policies: content is changed through the admin API, which checks
-- the `content:edit` permission and writes an audit entry first.
