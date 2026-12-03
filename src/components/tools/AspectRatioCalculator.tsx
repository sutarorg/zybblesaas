"use client";

import { useId, useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import { ASPECT_RATIOS } from "@/content/platforms";
import {
  Field,
  ResultRow,
  SegmentedControl,
  ToolPanel,
  inputClass,
} from "./ToolShell";

/**
 * A real calculator. Everything below is arithmetic on the user's input —
 * nothing is faked, rounded for effect, or hard-coded.
 */

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

type Mode = "fill" | "fit";

const TARGETS = ASPECT_RATIOS.map((ratio) => ({
  value: ratio.ratio,
  label: ratio.ratio,
  width: Number(ratio.pixels.split(" × ")[0]),
  height: Number(ratio.pixels.split(" × ")[1]),
  use: ratio.use,
}));

const PRESETS = [
  { label: "1080p landscape", width: 1920, height: 1080 },
  { label: "4K landscape", width: 3840, height: 2160 },
  { label: "720p landscape", width: 1280, height: 720 },
  { label: "Vertical 1080", width: 1080, height: 1920 },
];

export function AspectRatioCalculator() {
  const id = useId();
  const [width, setWidth] = useState("1920");
  const [height, setHeight] = useState("1080");
  const [target, setTarget] = useState(TARGETS[0].value);
  const [mode, setMode] = useState<Mode>("fill");
  const [used, setUsed] = useState(false);

  const w = Number(width);
  const h = Number(height);
  const valid = Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0;

  const targetSpec = TARGETS.find((entry) => entry.value === target)!;
  const targetRatio = targetSpec.width / targetSpec.height;

  const result = useMemo(() => {
    if (!valid) return null;

    const divisor = gcd(Math.round(w), Math.round(h));
    const simplified = `${Math.round(w) / divisor}:${Math.round(h) / divisor}`;
    const sourceRatio = w / h;

    // Fill = crop to the target shape. Fit = letterbox inside it.
    let outW: number;
    let outH: number;
    if (mode === "fill") {
      if (sourceRatio > targetRatio) {
        // Source is wider: full height survives, width is cropped.
        outH = h;
        outW = h * targetRatio;
      } else {
        outW = w;
        outH = w / targetRatio;
      }
    } else {
      if (sourceRatio > targetRatio) {
        outW = w;
        outH = w / targetRatio;
      } else {
        outH = h;
        outW = h * targetRatio;
      }
    }

    const sourceArea = w * h;
    const keptArea =
      mode === "fill"
        ? Math.min(outW, w) * Math.min(outH, h)
        : Math.min(w, outW) * Math.min(h, outH);
    const retained = (keptArea / sourceArea) * 100;

    return {
      simplified,
      sourceRatio,
      outW: Math.round(outW),
      outH: Math.round(outH),
      exportW: targetSpec.width,
      exportH: targetSpec.height,
      retained,
      cropped: 100 - retained,
      sameShape: Math.abs(sourceRatio - targetRatio) < 0.001,
    };
  }, [valid, w, h, mode, targetRatio, targetSpec]);

  const report = (action: string) => {
    if (used) return;
    setUsed(true);
    track({
      name: "free_tool_used",
      path: "/tools/video-aspect-ratio-calculator",
      tool: "video-aspect-ratio-calculator",
      action,
    });
  };

  return (
    <ToolPanel
      title="Source dimensions"
      description="Enter the width and height of your source video. Everything on the right recalculates as you type."
      results={
        <>
          <h2 className="text-xl font-semibold text-ink">Result</h2>
          {result ? (
            <>
              <div className="mt-4">
                <ResultRow
                  label="Source aspect ratio"
                  value={result.simplified}
                  emphasis
                />
                <ResultRow
                  label="As a decimal"
                  value={result.sourceRatio.toFixed(4)}
                />
                <ResultRow
                  label={
                    mode === "fill"
                      ? `Cropped region at ${target}`
                      : `Canvas needed at ${target}`
                  }
                  value={`${result.outW} × ${result.outH}`}
                  emphasis
                />
                <ResultRow
                  label="Standard export size"
                  value={`${result.exportW} × ${result.exportH}`}
                />
                {mode === "fill" ? (
                  <ResultRow
                    label="Frame area kept"
                    value={`${result.retained.toFixed(1)}%`}
                  />
                ) : (
                  <ResultRow
                    label="Padding added"
                    value={`${(100 - result.retained).toFixed(1)}% of canvas`}
                  />
                )}
              </div>

              <p className="mt-5 text-base leading-relaxed text-body">
                {result.sameShape
                  ? "Your source is already this shape, so nothing is cropped or padded."
                  : mode === "fill"
                    ? `Cropping ${result.simplified} to ${target} discards about ${result.cropped.toFixed(0)}% of the frame. Whatever is outside the kept region will not appear in the clip.`
                    : `Fitting ${result.simplified} inside ${target} keeps the whole frame but adds bars. On a full-screen vertical feed that usually reduces reach, so cropping is normally the better choice.`}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-muted">
                {targetSpec.use}.
              </p>
            </>
          ) : (
            <p className="mt-4 text-base text-body">
              Enter a width and height greater than zero to see the result.
            </p>
          )}
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Width"
          htmlFor={`${id}-w`}
          error={valid || width === "" ? undefined : "Enter a positive number"}
        >
          <input
            id={`${id}-w`}
            type="number"
            inputMode="numeric"
            min={1}
            value={width}
            onChange={(event) => {
              setWidth(event.target.value);
              report("changed dimensions");
            }}
            className={inputClass}
          />
        </Field>
        <Field
          label="Height"
          htmlFor={`${id}-h`}
          error={valid || height === "" ? undefined : "Enter a positive number"}
        >
          <input
            id={`${id}-h`}
            type="number"
            inputMode="numeric"
            min={1}
            value={height}
            onChange={(event) => {
              setHeight(event.target.value);
              report("changed dimensions");
            }}
            className={inputClass}
          />
        </Field>
      </div>

      <div>
        <p className="text-base font-medium text-ink">Common sources</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setWidth(String(preset.width));
                setHeight(String(preset.height));
                report("used a preset");
              }}
              className="flex min-h-9 items-center rounded-control border border-line bg-white px-3 text-sm text-body transition-colors duration-150 hover:border-line-strong hover:text-ink"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <SegmentedControl
        name={`${id}-target`}
        label="Target ratio"
        value={target}
        onChange={(value) => {
          setTarget(value);
          report("changed target ratio");
        }}
        options={TARGETS.map((entry) => ({
          value: entry.value,
          label: entry.label,
        }))}
      />

      <SegmentedControl
        name={`${id}-mode`}
        label="Conversion"
        value={mode}
        onChange={(value) => {
          setMode(value);
          report("changed conversion mode");
        }}
        options={[
          { value: "fill", label: "Crop to fill" },
          { value: "fit", label: "Fit with bars" },
        ]}
      />
    </ToolPanel>
  );
}
