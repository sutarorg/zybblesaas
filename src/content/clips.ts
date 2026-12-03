/**
 * Sample clips shown in the homepage / examples carousel.
 *
 * Provenance: ten MP4 files supplied by the owner via Google Drive in two
 * batches — four in Phase 1 and six in Phase 5. Each file was downloaded,
 * probed with ffprobe and verified to be a real, playable H.264/AAC MP4
 * before being committed to /public/videos. The poster image for each card
 * is a real frame extracted from that same file — no generated or mocked
 * artwork, and no invented view counts, engagement numbers or results.
 *
 * Durations below are the measured container durations, rounded down to the
 * second, so "duration where verified" is literally true for all ten.
 *
 * Batch 2 is 576 × 1024 (9:16); batch 1 is 480 × 854. Both are recorded
 * per clip rather than assumed, because the frames are real and differ.
 *
 * Labels are neutral and describe the format, never a claimed outcome. No
 * speaker is named and no brand is identified: naming a person or a company
 * shown in a clip would imply they endorse Zybble, which nobody has
 * confirmed.
 *
 * RIGHTS: the supplied files are third-party podcast, interview and studio
 * footage obtained through a video-downloader site. Rights clearance is
 * unverified and is tracked in docs/ASSET_REGISTER.md. These must not go to
 * production until the owner confirms a licence or swaps in footage Zybble
 * is cleared to show.
 */

export type SampleClip = {
  id: string;
  /** Neutral, factual label — describes the format, not a claimed outcome. */
  category: string;
  title: string;
  src: string;
  poster: string;
  /** Measured with ffprobe. */
  durationSeconds: number;
  width: number;
  height: number;
  /** Used for the accessible name of the play control. */
  alt: string;
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export const SAMPLE_CLIPS: SampleClip[] = [
  {
    id: "clip-01",
    category: "Podcast clip",
    title: "Vertical cut, burned-in captions",
    src: "/videos/zybble-sample-01.mp4",
    poster: "/images/posters/sample-01.jpg",
    durationSeconds: 36,
    width: 480,
    height: 854,
    alt: "Vertical podcast clip with burned-in captions, 36 seconds long",
  },
  {
    id: "clip-02",
    category: "Interview clip",
    title: "Two-speaker exchange, reframed to 9:16",
    src: "/videos/zybble-sample-02.mp4",
    poster: "/images/posters/sample-02.jpg",
    durationSeconds: 57,
    width: 480,
    height: 854,
    alt: "Vertical interview clip between two speakers, 57 seconds long",
  },
  {
    id: "clip-03",
    category: "Podcast clip",
    title: "Single highlight pulled from a long episode",
    src: "/videos/zybble-sample-03.mp4",
    poster: "/images/posters/sample-03.jpg",
    durationSeconds: 38,
    width: 480,
    height: 854,
    alt: "Vertical podcast highlight clip, 38 seconds long",
  },
  {
    id: "clip-04",
    category: "Short highlight",
    title: "Fifteen-second cut, ready to post",
    src: "/videos/zybble-sample-04.mp4",
    poster: "/images/posters/sample-04.jpg",
    durationSeconds: 15,
    width: 480,
    height: 854,
    alt: "Short vertical highlight clip, 15 seconds long",
  },
  {
    id: "clip-05",
    category: "Podcast clip",
    title: "Tight vertical crop with captions on the beat",
    src: "/videos/zybble-sample-05.mp4",
    poster: "/images/posters/sample-05.jpg",
    durationSeconds: 21,
    width: 576,
    height: 1024,
    alt: "Vertical podcast clip with burned-in captions, 21 seconds long",
  },
  {
    id: "clip-06",
    category: "Podcast clip",
    title: "Close-up delivery, one speaker throughout",
    src: "/videos/zybble-sample-06.mp4",
    poster: "/images/posters/sample-06.jpg",
    durationSeconds: 17,
    width: 576,
    height: 1024,
    alt: "Vertical podcast clip, close framing, 17 seconds long",
  },
  {
    id: "clip-07",
    category: "Podcast clip",
    title: "Two-mic setup reframed to the vertical",
    src: "/videos/zybble-sample-07.mp4",
    poster: "/images/posters/sample-07.jpg",
    durationSeconds: 26,
    width: 576,
    height: 1024,
    alt: "Vertical podcast clip cut from a two-microphone recording, 26 seconds long",
  },
  {
    id: "clip-08",
    category: "Studio clip",
    title: "Wide studio shot held in a vertical frame",
    src: "/videos/zybble-sample-08.mp4",
    poster: "/images/posters/sample-08.jpg",
    durationSeconds: 29,
    width: 576,
    height: 1024,
    alt: "Vertical studio clip with a standing presenter, 29 seconds long",
  },
  {
    id: "clip-09",
    category: "Podcast clip",
    title: "Profile framing, captions burned in",
    src: "/videos/zybble-sample-09.mp4",
    poster: "/images/posters/sample-09.jpg",
    durationSeconds: 28,
    width: 576,
    height: 1024,
    alt: "Vertical podcast clip shot in profile, 28 seconds long",
  },
  {
    id: "clip-10",
    category: "Interview clip",
    title: "Interview setup, single speaker on camera",
    src: "/videos/zybble-sample-10.mp4",
    poster: "/images/posters/sample-10.jpg",
    durationSeconds: 29,
    width: 576,
    height: 1024,
    alt: "Vertical interview clip with one speaker, 29 seconds long",
  },
];

export const clipDuration = formatDuration;
