-- 0017 — linked sources and follow-up jobs
--
-- Two ways of starting a job that do not begin with a file in our storage.
--
-- **A linked source.** The processing service fetches the video itself, so
-- there is no object key, no bucket, no size and no content type until it
-- has done so. The columns that describe an uploaded file become nullable,
-- and three checks keep the two kinds of source apart: an uploaded row can
-- never be missing the things an uploaded row needs, and a linked row can
-- never carry a storage key.
--
-- **A follow-up job.** `from_job` asks the provider to clip the video of an
-- earlier job of the same account again, skipping the moments it already
-- clipped. The id sent to the provider is read from the earlier generation
-- and stored here, so the record says which video the job re-used and the
-- value can never come from a request.
--
-- Every statement is safe to run again. The first attempt at this migration
-- failed at the `add constraint` below — `5 * 1024 * 1024 * 1024` is
-- multiplied as 32-bit integers and does not fit in one — and depending on
-- how it was run, the statements before it may or may not have been kept.

-- The size checks 0003 created are dropped by what they constrain rather
-- than by what they are called: the inline `size_bytes > 0` check has a
-- PostgreSQL-generated name.
--
-- One of them is dropped because it cannot be evaluated at all. 0003 wrote
-- the limit as `5 * 1024 * 1024 * 1024`. PostgreSQL reads that as integer
-- arithmetic, the product does not fit in an integer, and the constraint
-- is created and then fails every insert with
-- `22003 integer out of range`. The replacement below carries the same
-- limit as a bigint.
do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select conname
    from pg_constraint
    where conrelid = 'public.source_videos'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%size_bytes%'
  loop
    execute format(
      'alter table public.source_videos drop constraint %I',
      constraint_name
    );
  end loop;
end
$$;

alter table public.source_videos
  alter column size_bytes drop not null,
  alter column mime_type drop not null,
  alter column r2_object_key drop not null,
  alter column r2_bucket drop not null;

-- Named here so that a second run replaces them rather than colliding.
alter table public.source_videos
  drop constraint if exists source_videos_object_matches_origin,
  drop constraint if exists source_videos_bucket_matches_origin,
  drop constraint if exists source_videos_upload_has_size;

alter table public.source_videos
  add constraint source_videos_object_matches_origin
    check ((source_type = 'url') = (r2_object_key is null)),
  add constraint source_videos_bucket_matches_origin
    check ((source_type = 'url') = (r2_bucket is null)),
  add constraint source_videos_upload_has_size
    check (
      source_type = 'url'
      or (
        size_bytes is not null
        and size_bytes > 0
        -- The cast is what makes this constraint creatable: without it the
        -- product is an integer that overflows.
        and size_bytes <= 5::bigint * 1024 * 1024 * 1024  -- 5 GB, ClipSDK's limit
      )
    );

comment on column public.source_videos.size_bytes is
  'Null for a linked source: the size is not known until the processing service has fetched it.';
comment on column public.source_videos.r2_object_key is
  'Null for a linked source, which is never stored here.';

-- ── follow-up jobs ──────────────────────────────────────────────────────

alter table public.generations
  add column if not exists from_generation_id uuid references public.generations (id) on delete set null,
  add column if not exists from_provider_job_id text;

comment on column public.generations.from_generation_id is
  'The earlier job whose video this one re-clips, when it was started as a follow-up. Null for every other job.';
comment on column public.generations.from_provider_job_id is
  'The provider job id sent as from_job. Read from the earlier generation, never from a request.';

alter table public.generations
  drop constraint if exists generations_from_job_format;

alter table public.generations
  add constraint generations_from_job_format
    check (
      from_provider_job_id is null
      or from_provider_job_id ~ '^job_[a-z0-9]{20}$'
    );

create index if not exists generations_follow_up_idx
  on public.generations (from_generation_id)
  where from_generation_id is not null;
