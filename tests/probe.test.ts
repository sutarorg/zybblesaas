import { describe, expect, it } from "vitest";
import { probeBuffer } from "@/lib/storage/probe";

/**
 * The upload probe.
 *
 * It decides whether a source bills at the standard or the elevated rate, so
 * a parsing mistake here shows up as a wrong price. The fixtures are real
 * atom layouts built by hand — large enough to exercise the ranged reads
 * (256 KB from each end) rather than a buffer small enough to hide a bug.
 */

const u16 = (n: number) => [(n >>> 8) & 0xff, n & 0xff];
const u32 = (n: number) => [
  (n >>> 24) & 0xff,
  (n >>> 16) & 0xff,
  (n >>> 8) & 0xff,
  n & 0xff,
];
const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));
const zeros = (n: number) => new Array<number>(n).fill(0);

function atom(type: string, payload: number[]): number[] {
  return [...u32(8 + payload.length), ...ascii(type), ...payload];
}

const mvhd = (timescale: number, duration: number) =>
  atom("mvhd", [
    0, // version
    0, 0, 0, // flags
    ...u32(0), // creation
    ...u32(0), // modification
    ...u32(timescale),
    ...u32(duration),
    ...u32(0x00010000), // rate
    ...u16(0x0100), // volume
    ...zeros(10),
    ...zeros(36), // matrix
    ...zeros(24), // pre-defined
    ...u32(3), // next track id
  ]);

const tkhd = (width: number, height: number) =>
  atom("tkhd", [
    0,
    0, 0, 0,
    ...u32(0),
    ...u32(0),
    ...u32(1), // track id
    ...u32(0), // reserved
    ...u32(60000), // duration
    ...zeros(8),
    ...u16(0), // layer
    ...u16(0), // alternate group
    ...u16(0), // volume
    ...u16(0), // reserved
    ...zeros(36), // matrix
    ...u32(width * 65536),
    ...u32(height * 65536),
  ]);

const mdhd = (timescale: number, duration: number) =>
  atom("mdhd", [
    0,
    0, 0, 0,
    ...u32(0),
    ...u32(0),
    ...u32(timescale),
    ...u32(duration),
    ...u16(0),
    ...u16(0),
  ]);

const stsd = (codec: string) =>
  atom("stsd", [
    0,
    0, 0, 0,
    ...u32(1), // entry count
    ...u32(16), // entry size
    ...ascii(codec),
    ...zeros(6),
    ...u16(1), // data reference index
  ]);

const stts = (sampleCount: number, sampleDelta: number) =>
  atom("stts", [
    0,
    0, 0, 0,
    ...u32(1), // entry count
    ...u32(sampleCount),
    ...u32(sampleDelta),
  ]);

function trak(args: {
  width: number;
  height: number;
  timescale: number;
  sampleCount: number;
  sampleDelta: number;
  codec: string;
}): number[] {
  const stbl = atom("stbl", [
    ...stsd(args.codec),
    ...stts(args.sampleCount, args.sampleDelta),
  ]);
  const minf = atom("minf", [...stbl]);
  const mdia = atom("mdia", [
    ...mdhd(args.timescale, args.sampleCount * args.sampleDelta),
    ...minf,
  ]);
  return atom("trak", [...tkhd(args.width, args.height), ...mdia]);
}

const AUDIO_TRACK = trak({
  width: 0,
  height: 0,
  timescale: 48000,
  sampleCount: 2822,
  sampleDelta: 1024,
  codec: "mp4a",
});

const VIDEO_TRACK = trak({
  width: 1920,
  height: 1080,
  timescale: 30000,
  sampleCount: 1800,
  sampleDelta: 1000,
  codec: "avc1",
});

/** Deterministic filler that is not a plausible atom table. */
function mediaData(bytes: number): number[] {
  const out: number[] = [];
  let seed = 0x1234abcd;
  for (let i = 0; i < bytes; i += 1) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    out.push((seed >>> 16) & 0xff);
  }
  return out;
}

const ftyp = atom("ftyp", [...ascii("isom"), ...u32(512), ...ascii("isomiso2")]);
const moov = atom("moov", [
  ...mvhd(1000, 60000), // 60 seconds
  ...AUDIO_TRACK,
  ...VIDEO_TRACK,
]);

const bytesOf = (parts: number[][]) => new Uint8Array(parts.flat());

describe("probeVideo", () => {
  it("reads a file whose index is at the front", async () => {
    const file = bytesOf([ftyp, moov, atom("mdat", mediaData(600_000))]);
    const result = await probeBuffer(file);

    expect(result.container).toBe("mp4");
    expect(result.incomplete).toBe(false);
    expect(result.width).toBe(1920);
    expect(result.height).toBe(1080);
    expect(result.durationSeconds).toBe(60);
    // The video track, not the audio track that comes first in the file.
    expect(result.frameRate).toBe(30);
    expect(result.codec).toBe("avc1");
    expect(result.bitrate).toBe(Math.round((file.byteLength * 8) / 60));
  });

  it("reads a file whose index is at the end", async () => {
    // The common case for a recording straight from a camera or a phone:
    // `moov` is written after the media data, so it is only in the tail.
    const file = bytesOf([ftyp, atom("mdat", mediaData(600_000)), moov]);
    const result = await probeBuffer(file);

    expect(result.incomplete).toBe(false);
    expect(result.width).toBe(1920);
    expect(result.height).toBe(1080);
    expect(result.durationSeconds).toBe(60);
    expect(result.frameRate).toBe(30);
    expect(result.codec).toBe("avc1");
  });

  it("reads a small file that fits in one read", async () => {
    const file = bytesOf([ftyp, moov, atom("mdat", mediaData(1024))]);
    const result = await probeBuffer(file);

    expect(result.durationSeconds).toBe(60);
    expect(result.frameRate).toBe(30);
  });

  it("reports nothing for a container it cannot parse", async () => {
    const result = await probeBuffer(bytesOf([mediaData(400_000)]));

    expect(result.container).toBe("unknown");
    expect(result.incomplete).toBe(true);
    expect(result.width).toBeNull();
    expect(result.durationSeconds).toBeNull();
    expect(result.frameRate).toBeNull();
  });

  it("reports nothing for an empty file", async () => {
    const result = await probeBuffer(new Uint8Array(0));
    expect(result.incomplete).toBe(true);
  });
});
