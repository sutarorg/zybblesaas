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
 * either. So this reads only what it needs: the ISO-BMFF atom table from the
 * first and last 256 KB of the file, via ranged requests. `moov` lives in
 * one of those two places — at the front when the file has been optimised
 * for streaming, at the back when it has not.
 *
 * ## What it does not do
 *
 * MP4/MOV only. WebM and MKV use EBML, which is a different parser and is
 * not written here. Those return nulls and the caller falls back to the
 * conservative rate, which is the correct trade: an unmeasurable file is
 * priced as though it were the expensive kind.
 *
 * The atom layouts are covered by tests/probe.test.ts.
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

/** Reads a four-character atom type. */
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

/** The first atom of the given type at the top level of `bytes`. */
function find(bytes: Uint8Array, type: string, baseOffset = 0): Atom | null {
  return atomsIn(bytes, baseOffset).find((atom) => atom.type === type) ?? null;
}

/** An atom including its 8-byte header, as the field readers expect. */
function sliceOf(bytes: Uint8Array, atom: Atom, baseOffset: number): Uint8Array {
  const from = atom.start - baseOffset;
  return bytes.subarray(from, Math.min(from + atom.size, bytes.length));
}

/**
 * The atoms directly inside `parent`.
 *
 * Positions stay in `bytes` coordinates (the children are walked with their
 * real offset as the base), so a child that is found can be sliced straight
 * out of `bytes`. Every reader here works on a buffer whose own offset is 0.
 */
function childAtoms(bytes: Uint8Array, parent: Atom): Atom[] {
  const from = parent.start + 8;
  const to = Math.min(parent.start + parent.size, bytes.length);
  if (to <= from) return [];
  return atomsIn(bytes.subarray(from, to), from);
}

/** The first child of `parent` with the given type. */
function findChild(bytes: Uint8Array, parent: Atom, type: string): Atom | null {
  return childAtoms(bytes, parent).find((atom) => atom.type === type) ?? null;
}

/**
 * The `trak` atoms that carry picture.
 *
 * A file can hold its audio track first, and an audio track's sample table
 * reports thousands of samples per second. Reading the first track would
 * report that as the frame rate and price every such file at the elevated
 * rate, so a track only counts when its `tkhd` gives it a width.
 */
function videoTraks(bytes: Uint8Array, moov: Atom): Atom[] {
  const tracks: Atom[] = [];

  for (const trak of childAtoms(bytes, moov)) {
    if (trak.type !== "trak") continue;

    const tkhd = findChild(bytes, trak, "tkhd");
    if (!tkhd) continue;

    const body = sliceOf(bytes, tkhd, 0);
    // Width and height are the last two 32-bit fields of tkhd, as 16.16
    // fixed point: offset 84 in version 0, 96 in version 1.
    const offset = body[8] === 1 ? 96 : 84;
    if (body.length < offset + 8) continue;
    if (uint32(body, offset) > 0 && uint32(body, offset + 4) > 0) {
      tracks.push(trak);
    }
  }

  return tracks;
}

/**
 * Finds `moov` by its signature when the buffer does not start on an atom
 * boundary.
 *
 * The tail of a file begins in the middle of media data, so its atom table
 * cannot be walked from byte zero. `moov` is located by scanning for its
 * fourCC, and a candidate is only accepted when it really is a movie header
 * — the size is plausible and it contains an `mvhd` — which a chance match
 * inside compressed data will not.
 */
function locateMoov(
  bytes: Uint8Array,
  base: number,
): { bytes: Uint8Array; base: number } | null {
  for (let at = 0; at + 8 <= bytes.length; at += 1) {
    if (fourCC(bytes, at + 4) !== "moov") continue;
    if (uint32(bytes, at) < 8) continue;

    const candidate = bytes.subarray(at);
    const moov = find(candidate, "moov");
    if (!moov || moov.start !== 0) continue;
    if (findChild(candidate, moov, "mvhd") === null) continue;
    return { bytes: candidate, base: base + at };
  }

  return null;
}

/** `mvhd` — the movie header. Duration in movie timescale units. */
function readMvhd(bytes: Uint8Array): {
  timescale: number;
  duration: number;
} | null {
  const moov = find(bytes, "moov");
  if (!moov) return null;

  const mvhd = findChild(bytes, moov, "mvhd");
  if (!mvhd) return null;

  const body = sliceOf(bytes, mvhd, 0);
  const version = body[8];
  const cursor = 12;

  if (version === 1) {
    // 64-bit creation/modification/duration.
    return {
      timescale: uint32(body, cursor + 16),
      duration:
        uint32(body, cursor + 20) * 4294967296 + uint32(body, cursor + 24),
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

  const trak = videoTraks(bytes, moov)[0];
  if (!trak) return null;

  const tkhd = findChild(bytes, trak, "tkhd");
  if (!tkhd) return null;

  const body = sliceOf(bytes, tkhd, 0);
  const offset = body[8] === 1 ? 96 : 84;
  if (body.length < offset + 8) return null;

  return {
    width: Math.round(uint32(body, offset) / 65536),
    height: Math.round(uint32(body, offset + 4) / 65536),
  };
}

/** `mdhd` — the media header, whose timescale the sample table uses. */
function readVideoTimescale(bytes: Uint8Array): number | null {
  const moov = find(bytes, "moov");
  if (!moov) return null;

  for (const trak of videoTraks(bytes, moov)) {
    const mdia = findChild(bytes, trak, "mdia");
    if (!mdia) continue;

    const mdhd = findChild(bytes, mdia, "mdhd");
    if (!mdhd) continue;
    const mdhdBytes = sliceOf(bytes, mdhd, 0);

    const version = mdhdBytes[8];
    const timescale =
      version === 1 ? uint32(mdhdBytes, 28) : uint32(mdhdBytes, 20);
    if (timescale > 0) return timescale;
  }

  return null;
}

/** The `stbl` atom of the video track. */
function videoSampleTable(bytes: Uint8Array): Atom | null {
  const moov = find(bytes, "moov");
  if (!moov) return null;

  for (const trak of videoTraks(bytes, moov)) {
    const mdia = findChild(bytes, trak, "mdia");
    if (!mdia) continue;
    const minf = findChild(bytes, mdia, "minf");
    if (!minf) continue;
    const stbl = findChild(bytes, minf, "stbl");
    if (stbl) return stbl;
  }

  return null;
}

/** `stsd` — the sample description, which names the codec. */
function readCodec(bytes: Uint8Array): string | null {
  const stbl = videoSampleTable(bytes);
  if (!stbl) return null;

  const stsd = findChild(bytes, stbl, "stsd");
  if (!stsd) return null;
  const stsdBytes = sliceOf(bytes, stsd, 0);

  // Inside `stsd`: the 8-byte atom header, version and flags (4),
  // entry count (4), then the first entry — its size (4) and its format
  // fourCC, `avc1` / `hvc1` / `vp09` / `av01`, at offset 20.
  const entryOffset = 20;
  if (stsdBytes.length < entryOffset + 4) return null;
  return fourCC(stsdBytes, entryOffset);
}

/**
 * Frame rate from `stts`.
 *
 * The time-to-sample table gives a count and a duration per run. Dividing
 * total samples by total duration is the average frame rate, which is what
 * the "above 60 fps" test is about.
 */
function readFrameRate(bytes: Uint8Array): number | null {
  const stbl = videoSampleTable(bytes);
  if (!stbl) return null;

  const stts = findChild(bytes, stbl, "stts");
  if (!stts) return null;
  const sttsBytes = sliceOf(bytes, stts, 0);

  // The sample deltas are counted in the media header's timescale, which is
  // not the movie timescale.
  const timescale = readVideoTimescale(bytes);
  if (!timescale) return null;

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

    // The head of an ISO-BMFF file begins with `ftyp`, so its atom table can
    // be walked from byte zero. The tail almost always begins in the middle
    // of media data, so there `moov` is located by its signature and parsed
    // from that offset.
    let bytes = candidate.bytes;
    let base = candidate.base;

    if (find(bytes, "ftyp", base) !== null) {
      // A file that does not keep its index at the front has `moov` at the
      // other end; the tail candidate picks it up.
      if (find(bytes, "moov", base) === null) continue;
    } else {
      const located = locateMoov(bytes, base);
      if (!located) continue;
      bytes = located.bytes;
      base = located.base;
    }

    const mvhd = readMvhd(bytes);
    const dimensions = readTkhdDimensions(bytes);
    const frameRate = readFrameRate(bytes);
    const codec = readCodec(bytes);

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
      incomplete: !dimensions && !mvhd && !frameRate && !codec,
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
