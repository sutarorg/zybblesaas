import type { SourceCharacteristics } from "@/lib/clipsdk/billing";

/**
 * Reads a video's real resolution, frame rate and codec from its bytes.
 *
 * ## Why this exists
 *
 * Those three facts decide which ClipSDK rate applies: $0.08 per clip minute
 * for a source above 1920×1080, above 60 fps, or above the bitrate
 * envelope — versus $0.03 otherwise. Getting it wrong undercharges money
 * that comes out of Zybble's margin, so the values are read from the
 * uploaded file rather than believed from the request that uploaded it.
 *
 * ## Why not ffprobe
 *
 * Running a native binary is not available in a serverless function, and
 * pulling a 5 GB object through one to read its header is not sensible
 * either. So this reads only what it needs: the ISO-BMFF atom table from
 * the first and last 256 KB of the file, via ranged requests. `moov` lives
 * in one of those two places — at the front when the file has been
 * optimised for streaming, at the back when it has not.
 *
 * ## What it does not do
 *
 * MP4/MOV only. WebM and MKV use EBML, which is a different parser and is
 * not written here. Those return nulls and the caller falls back to the
 * conservative rate, which is the correct trade: an unmeasurable file is
 * priced as though it were the expensive kind.
 */

const HEAD = 256 * 1024;
const TAIL = 256 * 1024;

type RangeFetcher = (start: number, end: number) => Promise<Uint8Array>;

export type ProbeResult = SourceCharacteristics & {
  durationSeconds: number | null;
  container: "mp4" | "unknown";
  /** True when nothing could be read, so the caller should assume the worst. */
  incomplete: boolean;
};

/** Reads a 32-bit big-endian integer. */
function uint32(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function fourCC(bytes: Uint8Array, offset: number): string {
  return String.fromCharCode(
    bytes[offset],
    bytes[offset + 1],
    bytes[offset + 2],
    bytes[offset + 3],
  );
}

type Atom = { type: string; start: number; size: number };

/**
 * Walks the top-level atom table of one buffer.
 *
 * A size of 1 means the real size follows as a 64-bit integer; a size of 0
 * means "to the end of the file". Both are handled because both appear in
 * real files.
 */
function atomsIn(bytes: Uint8Array, baseOffset = 0): Atom[] {
  const atoms: Atom[] = [];
  let cursor = 0;

  while (cursor + 8 <= bytes.length) {
    const size = uint32(bytes, cursor);
    const type = fourCC(bytes, cursor + 4);

    if (size === 0) {
      atoms.push({ type, start: baseOffset + cursor, size: bytes.length - cursor });
      break;
    }

    if (size === 1) {
      if (cursor + 16 > bytes.length) break;
      const high = uint32(bytes, cursor + 8);
      const low = uint32(bytes, cursor + 12);
      const bigSize = high * 4294967296 + low;
      atoms.push({ type, start: baseOffset + cursor, size: bigSize });
      cursor += bigSize;
      continue;
    }

    // A size smaller than the header is corrupt; stop rather than loop.
    if (size < 8) break;

    atoms.push({ type, start: baseOffset + cursor, size });
    cursor += size;
  }

  return atoms;
}

function find(bytes: Uint8Array, type: string, baseOffset = 0): Atom | null {
  return atomsIn(bytes, baseOffset).find((atom) => atom.type === type) ?? null;
}

function sliceOf(bytes: Uint8Array, atom: Atom, baseOffset: number): Uint8Array {
  const from = atom.start - baseOffset;
  return bytes.subarray(from, Math.min(from + atom.size, bytes.length));
}

/** `mvhd` — the movie header. Duration in movie timescale units. */
function readMvhd(bytes: Uint8Array): {
  timescale: number;
  duration: number;
} | null {
  const moov = find(bytes, "moov");
  if (!moov) return null;

  const inside = sliceOf(bytes, moov, 0);
  const mvhd = find(inside, "mvhd");
  if (!mvhd) return null;

  const body = sliceOf(inside, mvhd, 0);
  const version = body[8];
  const cursor = 12;

  if (version === 1) {
    // 64-bit creation/modification/duration.
    return {
      timescale: uint32(body, cursor + 16),
      duration: uint32(body, cursor + 20) * 4294967296 + uint32(body, cursor + 24),
    };
  }

  return {
    timescale: uint32(body, cursor + 8),
    duration: uint32(body, cursor + 12),
  };
}

/** `tkhd` — the track header. Width and height are 16.16 fixed point. */
function readTkhdDimensions(bytes: Uint8Array): {
  width: number;
  height: number;
} | null {
  const moov = find(bytes, "moov");
  if (!moov) return null;
  const inside = sliceOf(bytes, moov, 0);

  for (const trak of atomsIn(inside).filter((atom) => atom.type === "trak")) {
    const trakBytes = sliceOf(inside, trak, 0);
    const tkhd = find(trakBytes, "tkhd");
    if (!tkhd) continue;

    const body = sliceOf(trakBytes, tkhd, 0);
    const version = body[8];
    // Width and height are the last two 32-bit fields of tkhd.
    const offset = version === 1 ? 96 : 84;
    if (body.length < offset + 8) continue;

    const width = uint32(body, offset) / 65536;
    const height = uint32(body, offset + 4) / 65536;
    if (width > 0 && height > 0) {
      return {
        width: Math.round(width),
        height: Math.round(height),
      };
    }
  }

  return null;
}

/** `stsd` — the sample description, which names the codec. */
function readCodec(bytes: Uint8Array): string | null {
  const moov = find(bytes, "moov");
  if (!moov) return null;
  const inside = sliceOf(bytes, moov, 0);

  for (const trak of atomsIn(inside).filter((atom) => atom.type === "trak")) {
    const trakBytes = sliceOf(inside, trak, 0);
    const mdia = find(trakBytes, "mdia");
    if (!mdia) continue;
    const mdiaBytes = sliceOf(trakBytes, mdia, 0);

    const minf = find(mdiaBytes, "minf");
    if (!minf) continue;
    const minfBytes = sliceOf(mdiaBytes, minf, 0);

    const stbl = find(minfBytes, "stbl");
    if (!stbl) continue;
    const stblBytes = sliceOf(minfBytes, stbl, 0);

    const stsd = find(stblBytes, "stsd");
    if (!stsd) continue;
    const stsdBytes = sliceOf(stblBytes, stsd, 0);

    // The first entry's fourCC is the codec: avc1, hvc1, vp09, av01 …
    const entryOffset = 16;
    if (stsdBytes.length >= entryOffset + 4) {
      return fourCC(stsdBytes, entryOffset);
    }
  }

  return null;
}

/**
 * Frame rate from `stts`.
 *
 * The time-to-sample table gives a count and a duration per run. Dividing
 * total samples by total duration is the average frame rate, which is what
 * the "above 60 fps" test is about.
 */
function readFrameRate(bytes: Uint8Array): number | null {
  const moov = find(bytes, "moov");
  if (!moov) return null;
  const inside = sliceOf(bytes, moov, 0);

  for (const trak of atomsIn(inside).filter((atom) => atom.type === "trak")) {
    const trakBytes = sliceOf(inside, trak, 0);
    const mdia = find(trakBytes, "mdia");
    if (!mdia) continue;

    const mdiaBytes = sliceOf(trakBytes, mdia, 0);
    const mdhd = find(mdiaBytes, "mdhd");
    const minf = find(mdiaBytes, "minf");
    if (!mdhd || !minf) continue;

    const mdhdBytes = sliceOf(mdiaBytes, mdhd, 0);
    const version = mdhdBytes[8];
    const timescale = version === 1 ? uint32(mdhdBytes, 28) : uint32(mdhdBytes, 20);
    if (!timescale) continue;

    const minfBytes = sliceOf(mdiaBytes, minf, 0);
    const stbl = find(minfBytes, "stbl");
    if (!stbl) continue;
    const stblBytes = sliceOf(minfBytes, stbl, 0);

    const stts = find(stblBytes, "stts");
    if (!stts) continue;
    const sttsBytes = sliceOf(stblBytes, stts, 0);

    const entryCount = uint32(sttsBytes, 12);
    let samples = 0;
    let durationUnits = 0;

    for (let entry = 0; entry < entryCount; entry += 1) {
      const at = 16 + entry * 8;
      if (at + 8 > sttsBytes.length) break;
      samples += uint32(sttsBytes, at);
      durationUnits += uint32(sttsBytes, at) * uint32(sttsBytes, at + 4);
    }

    if (samples > 0 && durationUnits > 0) {
      return Math.round((samples / (durationUnits / timescale)) * 100) / 100;
    }
  }

  return null;
}

/**
 * Probes a video using a ranged reader.
 *
 * The reader is injected so the caller decides how bytes arrive — from R2
 * in production, from a buffer in tests — and so this module never depends
 * on a storage client it does not need.
 */
export async function probeVideo(args: {
  totalBytes: number;
  read: RangeFetcher;
}): Promise<ProbeResult> {
  const empty: ProbeResult = {
    width: null,
    height: null,
    frameRate: null,
    bitrate: null,
    codec: null,
    durationSeconds: null,
    container: "unknown",
    incomplete: true,
  };

  if (args.totalBytes <= 0) return empty;

  // `moov` is at one end or the other in essentially every file, and
  // reading both halves avoids a second round trip in the common case.
  const headBytes = await args.read(0, Math.min(HEAD, args.totalBytes) - 1);
  const tailStart = Math.max(0, args.totalBytes - TAIL);
  const tailBytes =
    tailStart > 0
      ? await args.read(tailStart, args.totalBytes - 1)
      : new Uint8Array(0);

  const candidates: Array<{ bytes: Uint8Array; base: number }> = [
    { bytes: headBytes, base: 0 },
    { bytes: tailBytes, base: tailStart },
  ];

  for (const candidate of candidates) {
    if (candidate.bytes.length < 12) continue;

    // ftyp is the marker for an ISO-BMFF file. Without it this is not
    // something we can read.
    const isIsoBmff = find(candidate.bytes, "ftyp", candidate.base) !== null;
    const moov = find(candidate.bytes, "moov", candidate.base);
    if (!isIsoBmff && !moov) continue;

    const mvhd = readMvhd(candidate.bytes);
    const dimensions = readTkhdDimensions(candidate.bytes);
    const frameRate = readFrameRate(candidate.bytes);
    const codec = readCodec(candidate.bytes);

    const durationSeconds =
      mvhd && mvhd.timescale > 0 ? mvhd.duration / mvhd.timescale : null;

    // Bitrate is not stored as such in most phone and camera recordings; it
    // is derived from the file's size and its measured duration, which is
    // the definition ClipSDK's threshold is written against.
    const bitrate =
      durationSeconds && durationSeconds > 0
        ? Math.round((args.totalBytes * 8) / durationSeconds)
        : null;

    return {
      width: dimensions?.width ?? null,
      height: dimensions?.height ?? null,
      frameRate,
      bitrate,
      codec: codec ? codec.toLowerCase() : null,
      durationSeconds,
      container: "mp4",
      incomplete:
        !dimensions && !mvhd && !frameRate && !codec,
    };
  }

  return empty;
}

/**
 * A probe for a buffer, used in tests and for anything small enough to hold.
 */
export async function probeBuffer(buffer: Uint8Array): Promise<ProbeResult> {
  return probeVideo({
    totalBytes: buffer.byteLength,
    read: async (start, end) => buffer.subarray(start, end + 1),
  });
}
