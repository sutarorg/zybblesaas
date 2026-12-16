"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Aspect ratio calculator.
 *
 * Answers the question that comes up before every vertical export: what does
 * my source become at this ratio? Shows the centre crop, the letterboxed fit,
 * how much of the picture each one keeps, and whether the export size is an
 * upscale. All arithmetic is done in the browser; nothing is uploaded.
 */

const RATIOS = [
  { id: "9:16", w: 9, h: 16, export: "1080 × 1920", use: "Shorts, Reels, TikTok" },
  { id: "4:5", w: 4, h: 5, export: "1080 × 1350", use: "Taller feed video" },
  { id: "1:1", w: 1, h: 1, export: "1080 × 1080", use: "Square feed posts" },
  { id: "16:9", w: 16, h: 9, export: "1920 × 1080", use: "The original landscape frame" },
] as const;

const PRESETS = [
  { label: "1920 × 1080", w: 1920, h: 1080 },
  { label: "3840 × 2160", w: 3840, h: 2160 },
  { label: "1280 × 720", w: 1280, h: 720 },
  { label: "1080 × 1920", w: 1080, h: 1920 },
  { label: "1080 × 1080", w: 1080, h: 1080 },
];

const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);

export function AspectRatioCalculator() {
  const [sourceW, setSourceW] = useState(1920);
  const [sourceH, setSourceH] = useState(1080);
  const [ratioId, setRatioId] = useState<string>("9:16");

  const ratio = RATIOS.find((entry) => entry.id === ratioId) ?? RATIOS[0];
  const sw = Math.max(2, Math.min(7680, sourceW || 2));
  const sh = Math.max(2, Math.min(7680, sourceH || 2));

  const result = useMemo(() => {
    const target = ratio.w / ratio.h;
    const source = sw / sh;

    // Centre crop: the largest rectangle of the target ratio inside the source.
    const cropW = source > target ? even(sh * target) : sw;
    const cropH = source > target ? sh : even(sw / target);
    const cropKept = (cropW * cropH) / (sw * sh);

    // Fit: the whole source inside the target frame, with bars on two sides.
    const fitW = source > target ? sw : even(sh * target);
    const fitH = source > target ? even(sw / target) : sh;
    const fitFilled = (sw * sh) / (fitW * fitH);

    const [exportW, exportH] = ratio.export.split("×").map((part) => Number(part.trim()));
    const scale = Math.min(exportW / cropW, exportH / cropH);

    return {
      cropW,
      cropH,
      cropKept,
      fitW,
      fitH,
      fitFilled,
      exportW,
      exportH,
      scale,
      sourceRatio: source,
      target,
    };
  }, [ratio, sw, sh]);

  // Preview geometry, fitted into a 360 × 240 box.
  const box = { w: 360, h: 240 };
  const previewScale = Math.min(box.w / sw, box.h / sh);
  const pw = sw * previewScale;
  const ph = sh * previewScale;
  const cw = result.cropW * previewScale;
  const ch = result.cropH * previewScale;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start lg:gap-8">
      {/* the source and the frame */}
      <div className="rounded-tile bg-white p-6 ring-1 ring-line sm:p-8">
        <fieldset>
          <legend className="text-lg font-medium text-ink">Your source video</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <NumberField
              id="aspect-source-w"
              label="Width (px)"
              value={sourceW}
              onChange={setSourceW}
            />
            <NumberField
              id="aspect-source-h"
              label="Height (px)"
              value={sourceH}
              onChange={setSourceH}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((preset) => {
              const selected = preset.w === sourceW && preset.h === sourceH;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setSourceW(preset.w);
                    setSourceH(preset.h);
                  }}
                  className={cn(
                    "rounded-control px-3 py-1.5 text-sm font-medium tabular-nums transition-colors duration-150",
                    selected
                      ? "bg-violet text-white"
                      : "bg-surface text-body hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm text-muted">
            Source ratio {(result.sourceRatio).toFixed(3)}:1
          </p>
        </fieldset>

        <fieldset className="mt-7">
          <legend className="text-lg font-medium text-ink">Target frame</legend>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {RATIOS.map((entry) => {
              const selected = entry.id === ratio.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRatioId(entry.id)}
                  className={cn(
                    "rounded-card p-3.5 text-left transition-colors duration-150",
                    selected
                      ? "bg-violet text-white"
                      : "bg-surface text-body hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  <span className="block text-lg font-semibold tabular-nums">{entry.id}</span>
                  <span className={cn("mt-0.5 block text-xs", selected ? "text-white/80" : "text-muted")}>
                    {entry.export} · {entry.use}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* the answer */}
      <div className="flex flex-col gap-6">
        <div className="rounded-tile bg-white p-6 ring-1 ring-line sm:p-8">
          <p className="text-sm font-semibold text-violet">
            What the source becomes at {ratio.id}
          </p>

          <div className="mt-4 flex items-center justify-center rounded-card bg-surface p-4">
            <svg
              viewBox={`0 0 ${box.w} ${box.h}`}
              className="h-auto w-full max-w-[22rem]"
              role="img"
              aria-label={`A ${sw} by ${sh} source with the ${ratio.id} crop marked`}
            >
              <rect
                x={(box.w - pw) / 2}
                y={(box.h - ph) / 2}
                width={pw}
                height={ph}
                rx="6"
                fill="#ececef"
              />
              <rect
                x={(box.w - cw) / 2}
                y={(box.h - ch) / 2}
                width={cw}
                height={ch}
                rx="6"
                fill="#eee9ff"
                stroke="#6745f5"
                strokeWidth="2"
              />
              <text x={box.w / 2} y={box.h / 2 + 4} textAnchor="middle" fontSize="13" fontWeight="600" fill="#6745f5">
                {ratio.id}
              </text>
            </svg>
          </div>

          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-card bg-surface p-4">
              <dt className="text-sm font-medium text-ink">Centre crop</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-ink">
                {result.cropW} × {result.cropH}
              </dd>
              <dd className="mt-1 text-sm text-muted">
                Keeps {Math.round(result.cropKept * 100)}% of the picture
              </dd>
            </div>
            <div className="rounded-card bg-surface p-4">
              <dt className="text-sm font-medium text-ink">Letterboxed fit</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-ink">
                {result.fitW} × {result.fitH}
              </dd>
              <dd className="mt-1 text-sm text-muted">
                Picture fills {Math.round(result.fitFilled * 100)}% of the frame
              </dd>
            </div>
          </dl>

          <p className="mt-4 rounded-card bg-surface p-4 text-sm leading-relaxed text-body">
            <strong className="font-semibold text-ink">Export size. </strong>
            Zybble exports {ratio.id} at {result.exportW} × {result.exportH}. From a{" "}
            {result.cropW} × {result.cropH} crop that is a{" "}
            {result.scale >= 1 ? "scale-up" : "scale-down"} of{" "}
            <span className="tabular-nums">{result.scale.toFixed(2)}×</span>.{" "}
            {result.scale > 1.05
              ? "Upscaling adds no detail, so a larger source gives a sharper clip."
              : "The source has more detail than the export needs."}
          </p>
        </div>

        <p className="max-w-measure text-sm leading-relaxed text-muted">
          A crop keeps the subject large and loses the edges. A letterboxed fit
          keeps everything and shrinks the subject. For a talking head, crop.
          For a slide deck or a wide panel, fit.
        </p>
      </div>
    </div>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={2}
        max={7680}
        step={2}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 h-11 w-full rounded-control bg-surface px-4 text-base tabular-nums text-ink focus:ring-2 focus:ring-violet/40 focus:outline-none"
      />
    </div>
  );
}
