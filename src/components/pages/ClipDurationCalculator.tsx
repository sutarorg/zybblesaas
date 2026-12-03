"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Close } from "@/components/ui/Icons";

/**
 * Clip duration calculator.
 *
 * Converts a length into the units that come up when exporting: seconds,
 * frames, timecode and ISO 8601, plus a speech estimate and a check against
 * each platform's limit and Zybble's own range.
 */

const FRAME_RATES = [24, 25, 30, 50, 60] as const;
const PRESET_SECONDS = [15, 20, 30, 45, 60, 90];

function iso8601(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `PT${minutes > 0 ? `${minutes}M` : ""}${seconds}S`;
}

function timecode(totalSeconds: number, fps: number): string {
  const frames = Math.round((totalSeconds % 1) * fps);
  const whole = Math.floor(totalSeconds);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const seconds = whole % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

export function ClipDurationCalculator() {
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(45);
  const [fps, setFps] = useState<number>(30);

  const total = Math.max(0, minutes * 60 + seconds);

  const result = useMemo(() => {
    const frames = Math.round(total * fps);
    const wordsSlow = Math.round((total / 60) * 140);
    const wordsFast = Math.round((total / 60) * 170);
    return {
      frames,
      iso: iso8601(total),
      timecode: timecode(total, fps),
      wordsSlow,
      wordsFast,
      withinZybble: total >= 10 && total <= 90,
      shorts: total > 0 && total <= 180,
      reels: total > 0 && total <= 180,
      tiktok: total > 0 && total <= 600,
    };
  }, [total, fps]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-5">
      <div className="rounded-tile bg-surface p-6 sm:p-8">
        <fieldset>
          <legend className="text-lg font-medium text-ink">Clip length</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="duration-minutes" className="block text-sm font-medium text-ink">
                Minutes
              </label>
              <input
                id="duration-minutes"
                type="number"
                inputMode="numeric"
                min={0}
                max={59}
                value={minutes}
                onChange={(event) => setMinutes(Math.max(0, Math.min(59, Number(event.target.value) || 0)))}
                className="mt-2 h-11 w-full rounded-control bg-white px-4 text-base tabular-nums text-ink focus:ring-2 focus:ring-violet/40 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="duration-seconds" className="block text-sm font-medium text-ink">
                Seconds
              </label>
              <input
                id="duration-seconds"
                type="number"
                inputMode="numeric"
                min={0}
                max={59}
                value={seconds}
                onChange={(event) => setSeconds(Math.max(0, Math.min(59, Number(event.target.value) || 0)))}
                className="mt-2 h-11 w-full rounded-control bg-white px-4 text-base tabular-nums text-ink focus:ring-2 focus:ring-violet/40 focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESET_SECONDS.map((preset) => {
              const selected = total === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setMinutes(Math.floor(preset / 60));
                    setSeconds(preset % 60);
                  }}
                  className={cn(
                    "rounded-control px-3 py-1.5 text-sm font-medium tabular-nums transition-colors duration-150",
                    selected
                      ? "bg-violet text-white"
                      : "bg-white text-body hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  {preset}s
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-7">
          <legend className="text-lg font-medium text-ink">Frame rate</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {FRAME_RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                aria-pressed={fps === rate}
                onClick={() => setFps(rate)}
                className={cn(
                  "rounded-control px-3.5 py-2 text-sm font-medium tabular-nums transition-colors duration-150",
                  fps === rate
                    ? "bg-violet text-white"
                    : "bg-white text-body hover:bg-surface-2 hover:text-ink",
                )}
              >
                {rate} fps
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The frame rate only changes the frame count and the timecode. Most
            short-form video is 30 fps; 60 fps is common for screen recordings.
          </p>
        </fieldset>

        <div className="mt-7 rounded-card bg-white p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
            Speech estimate
          </p>
          <p className="mt-2 text-base leading-relaxed text-body">
            At a normal conversational pace, {total} seconds holds roughly{" "}
            <strong className="font-semibold tabular-nums text-ink">
              {result.wordsSlow} to {result.wordsFast} words
            </strong>
            . That is an estimate for planning a script, not a measurement of
            your speaker.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-tile bg-surface p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
            Converted
          </p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-card bg-white p-4">
              <dt className="text-sm text-muted">Total seconds</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-ink">{total}</dd>
            </div>
            <div className="rounded-card bg-white p-4">
              <dt className="text-sm text-muted">Frames at {fps} fps</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-ink">
                {result.frames.toLocaleString("en-GB")}
              </dd>
            </div>
            <div className="rounded-card bg-white p-4">
              <dt className="text-sm text-muted">Timecode</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums text-ink">
                {result.timecode}
              </dd>
            </div>
            <div className="rounded-card bg-white p-4">
              <dt className="text-sm text-muted">ISO 8601</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums text-ink">{result.iso}</dd>
            </div>
          </dl>

          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.06em] text-muted">
            Does it fit?
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            <Fit
              ok={result.withinZybble}
              label="Zybble clip range"
              detail={result.withinZybble ? "Between 10 and 90 seconds" : "Zybble clips run from 10 to 90 seconds"}
            />
            <Fit
              ok={result.shorts}
              label="YouTube Shorts"
              detail={result.shorts ? "Inside the 3-minute limit" : "Over 3 minutes — it will publish as a regular video"}
            />
            <Fit
              ok={result.reels}
              label="Instagram Reels"
              detail={result.reels ? "Inside the 3 minutes recommended for reach" : "Over 3 minutes — not recommended for reach"}
            />
            <Fit
              ok={result.tiktok}
              label="TikTok"
              detail={result.tiktok ? "Inside the roughly 10-minute limit" : "Over roughly 10 minutes"}
            />
          </ul>
          <p className="mt-4 text-sm text-muted">
            Platform limits were checked on 1 December 2026 and change without
            notice.
          </p>
        </div>
      </div>
    </div>
  );
}

function Fit({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  return (
    <li className="flex items-start gap-3 rounded-card bg-white px-4 py-3">
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-pill",
          ok ? "bg-success-soft text-success-ink" : "bg-error-soft text-error-ink",
        )}
      >
        {ok ? <Check className="size-3" /> : <Close className="size-3" />}
      </span>
      <span className="text-sm leading-relaxed">
        <strong className="font-semibold text-ink">{label}. </strong>
        <span className="text-body">{detail}</span>
      </span>
    </li>
  );
}
