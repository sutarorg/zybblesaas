-- 0003 — projects and source videos

create table public.projects (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  name          text not null check (char_length(btrim(name)) between 1 and 120),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.projects is
  'A container for source videos and everything generated from them.';

create index projects_user_idx on public.projects (user_id, updated_at desc);

create trigger projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create table public.source_videos (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  project_id        uuid not null references public.projects (id) on delete cascade,

  original_filename text not null check (char_length(original_filename) <= 255),
  mime_type         text not null,
  size_bytes        bigint not null check (size_bytes > 0),

  -- Null until something measures it. The browser reports a duration for
  -- local files, but the authoritative value comes from the provider after
  -- it has fetched the object, so both can legitimately be null early on.
  duration_seconds  double precision check (duration_seconds is null or duration_seconds > 0),

  -- The object key is derived from the authenticated user id on the server.
  -- A client-supplied key is never trusted: it is the difference between
  -- "upload my file" and "overwrite someone else's".
  r2_object_key     text not null,
  r2_bucket         text not null,

  source_type       source_origin not null default 'upload',
  source_url        text,
  upload_status     upload_status not null default 'pending',

  -- Multipart upload bookkeeping, for files large enough to need it.
  multipart_upload_id text,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint source_videos_size_reasonable
    -- The cast is load-bearing. `5 * 1024 * 1024 * 1024` is multiplied as
    -- 32-bit integers, the product does not fit in one, and the constraint
    -- then fails every insert with `22003 integer out of range`.
    check (size_bytes <= 5::bigint * 1024 * 1024 * 1024),  -- 5 GB, ClipSDK's limit
  constraint source_videos_url_needs_origin
    check ((source_type = 'url') = (source_url is not null))
);

comment on table public.source_videos is
  'Original uploaded or imported recordings. R2 object keys are server-derived and never taken from a client request.';

create index source_videos_user_idx on public.source_videos (user_id, created_at desc);
create index source_videos_project_idx on public.source_videos (project_id, created_at desc);
create index source_videos_pending_idx on public.source_videos (upload_status)
  where upload_status in ('pending', 'uploading');

create unique index source_videos_object_key_unique
  on public.source_videos (r2_object_key);

create trigger source_videos_updated_at
  before update on public.source_videos
  for each row execute function public.set_updated_at();

-- ── row-level security ──────────────────────────────────────────────────

alter table public.projects enable row level security;
alter table public.source_videos enable row level security;

create policy "projects_select_own"
  on public.projects for select
  using (user_id = public.current_user_id() or public.is_admin());

create policy "projects_insert_own"
  on public.projects for insert
  with check (user_id = public.current_user_id());

create policy "projects_update_own"
  on public.projects for update
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "projects_delete_own"
  on public.projects for delete
  using (user_id = public.current_user_id());

create policy "source_videos_select_own"
  on public.source_videos for select
  using (user_id = public.current_user_id() or public.is_admin());

create policy "source_videos_insert_own"
  on public.source_videos for insert
  with check (user_id = public.current_user_id());

create policy "source_videos_update_own"
  on public.source_videos for update
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "source_videos_delete_own"
  on public.source_videos for delete
  using (user_id = public.current_user_id());

-- Ownership cannot be transferred by editing the row.
create or replace function public.protect_source_video_owner()
returns trigger
language plpgsql
as $$
begin
  if new.user_id is distinct from old.user_id then
    raise exception 'source_videos.user_id is immutable'
      using errcode = 'raise_exception';
  end if;
  if new.r2_object_key is distinct from old.r2_object_key then
    raise exception 'source_videos.r2_object_key is immutable'
      using errcode = 'raise_exception';
  end if;
  return new;
end;
$$;

create trigger source_videos_protect_owner
  before update on public.source_videos
  for each row execute function public.protect_source_video_owner();
