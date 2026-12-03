-- 0012 — source video characteristics
--
-- The resolution, frame rate and bitrate of the uploaded file decide which
-- ClipSDK rate applies to its clips. ClipSDK charges $0.08 per clip minute
-- when the source exceeds 1920×1080, runs above 60 fps, or averages above
-- 55 Mb/s for H.264 (20 Mb/s otherwise) — and $0.03 per clip minute
-- otherwise. Guessing wrong undercharges real money.
--
-- These are read from the stored bytes after upload, never from the request.
-- A browser that under-reports resolution would get a reservation too small
-- to cover the bill, and the gap would come out of Zybble's margin.

alter table public.source_videos
  add column probe_width       integer,
  add column probe_height      integer,
  add column probe_frame_rate  double precision,
  add column probe_bitrate_bps bigint,
  add column probe_codec       text,
  add column probed_at         timestamptz;

comment on column public.source_videos.probe_width is
  'Pixel width read from the uploaded file after it landed in storage.';
comment on column public.source_videos.probe_bitrate_bps is
  'Average bits per second, derived from file size and measured duration.';
comment on column public.source_videos.probed_at is
  'When the characteristics were read. Null until the probe task has run.';

alter table public.source_videos
  add constraint source_videos_probe_sane
  check (
    (probe_width is null or probe_width > 0)
    and (probe_height is null or probe_height > 0)
    and (probe_frame_rate is null or probe_frame_rate > 0)
    and (probe_bitrate_bps is null or probe_bitrate_bps > 0)
  );

-- The reconciliation task looks for sources that were uploaded but never
-- probed, so an interrupted pipeline is visible rather than silent.
create index source_videos_unprobed_idx
  on public.source_videos (created_at)
  where upload_status = 'complete' and probed_at is null;
