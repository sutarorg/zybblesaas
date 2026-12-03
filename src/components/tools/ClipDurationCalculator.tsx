"use client";

import { useId, useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import { PLATFORM_SPECS, PLATFORM_SPECS_VERIFIED_ON } from "@/content/platforms";
import { cn } from "@/lib/cn";
import {
  Field,
  ResultRow,
  SegmentedControl,
  ToolPanel,
  inputClass,
} from "./ToolShell";

/**
 * Converts a clip duration between units and checks it against the published
 * platform limits in content/platforms.ts.
 *
 * The speaking-rate figure is an adjustable assumption, shown to the user and
 * labelled as an estimate, rather than a number presented as fact.
 */

/** Platform ceilings in seconds, or null where no single published limit applies. */
const LIMITS: Record<string, { seconds: number | null; note: string }> = {
  "YouTube Shorts": {
    seconds: 180,
    note: "Over this, YouTube publishes it as a regular video rather than a Short.",
  },
  "Instagram Reels": {
    seconds: 180,
    note: "Longer uploads are accepted, but Instagram states Reels over 3 minutes are not recommended to new audiences.",
  },
  TikTok: {
    seconds: 600,
    note: "Around 10 minutes for most accounts; some accounts can upload longer via the web.",
  },
};

const FPS_OPTIONS = ["24", "25", "30", "60"] as const;

function parseDuration(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // mm:ss or hh:mm:ss
  if (trimmed.includes(":")) {
    const parts = trimmed.split(":").map((part) => Number(part));
    if (parts.some((part) => !Number.isFinite(part) || part < 0)) return null;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return null;
  }

  const seconds = Number(trimmed);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
}

function formatClock(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const secondsText = Number.isInteger(seconds)
    ? String(seconds).padStart(2, "0")
    : seconds.toFixed(2).padStart(5, "0");

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${secondsText}`
    : `${minutes}:${secondsText}`;
}

function toIso8601(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.round(totalSeconds % 60);
  return `PT${hours ? `${hours}H` : ""}${minutes ? `${minutes}M` : ""}${seconds || (!hours && !minutes) ? `${seconds}S` : ""}`;
}

export function ClipDurationCalculator() {
  const id = useId();
  const [input, setInput] = useState("0:45");
  const [fps, setFps] = useState<(typeof FPS_OPTIONS)[number]>("30");
  const [wpm, setWpm] = useState("140");
  const [used, setUsed] = useState(false);

  const seconds = parseDuration(input);
  const wordsPerMinute = Number(wpm);
  const wpmValid =
    Number.isFinite(wordsPerMinute) && wordsPerMinute > 0 && wordsPerMinute < 400;

  const result = useMemo(() => {
    if (seconds === null) return null;
    return {
      seconds,
      clock: formatClock(seconds),
      iso: toIso8601(seconds),
      frames: Math.round(seconds * Number(fps)),
      words: wpmValid ? Math.round((seconds / 60) * wordsPerMinute) : null,
    };
  }, [seconds, fps, wpmValid, wordsPerMinute]);

  const report = (action: string) => {
    if (used) return;
    setUsed(true);
    track({
      name: "free_tool_used",
      path: "/tools/clip-duration-calculator",
      tool: "clip-duration-calculator",
      action,
    });
  };

  return (
    <ToolPanel
      title="Clip duration"
      description="Type a duration as seconds (90) or as a clock value (1:30). Conversions and platform checks update as you type."
      results={
        <>
          <h2 className="text-xl font-semibold text-ink">Conversions</h2>
          {result ? (
            <>
              <div className="mt-4">
                <ResultRow
                  label="Clock"
                  value={result.clock}
                  emphasis
                />
                <ResultRow
                  label="Seconds"
                  value={result.seconds.toLocaleString()}
                />
                <ResultRow
                  label="Minutes"
                  value={(result.seconds / 60).toFixed(2)}
                />
                <ResultRow
                  label={`Frames at ${fps} fps`}
                  value={result.frames.toLocaleString()}
                />
                <ResultRow
                  label="ISO 8601 duration"
                  value={<code className="font-mono text-base">{result.iso}</code>}
                />
              </div>

              <h3 className="mt-7 text-base font-semibold text-ink">
                Against published platform limits
              </h3>
              <ul className="mt-3 flex flex-col gap-2">
                {PLATFORM_SPECS.map((spec) => {
                  const limit = LIMITS[spec.platform];
                  const over =
                    limit.seconds !== null && result.seconds > limit.seconds;
                  return (
                    <li
                      key={spec.platform}
                      className="flex items-start gap-2.5 rounded-card border border-line bg-white p-3"
                    >
                      <span
                        className={cn(
                          "mt-0.5 shrink-0 rounded-pill px-2 py-0.5 text-xs font-medium",
                          over
                            ? "bg-warning-soft text-warning-ink"
                            : "bg-success-soft text-success-ink",
                        )}
                      >
                        {over ? "Over" : "Within"}
                      </span>
                      <span className="min-w-0 text-base leading-snug text-body">
                        <strong className="font-medium text-ink">
                          {spec.platform}
                        </strong>{" "}
                        — {limit.note}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {result.words !== null ? (
                <div className="mt-6 rounded-card border border-line bg-white p-4">
                  <p className="text-base font-medium text-ink">
                    Roughly {result.words.toLocaleString()} spoken words
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-body">
                    An estimate from the speaking rate you set
                    ({wordsPerMinute} words per minute), not a measurement.
                    Conversational delivery varies widely; change the rate to
                    match your own.
                  </p>
                </div>
              ) : null}

              <p className="mt-5 text-sm leading-relaxed text-muted">
                Platform limits verified {PLATFORM_SPECS_VERIFIED_ON}. These
                change without notice — check the platform&apos;s own help page
                before relying on them.
              </p>
            </>
          ) : (
            <p className="mt-4 text-base text-body">
              Enter a duration as seconds or as m:ss to see the conversions.
            </p>
          )}
        </>
      }
    >
      <Field
        label="Duration"
        hint="Seconds (90) or clock (1:30 / 0:01:30)"
        htmlFor={`${id}-duration`}
        error={
          seconds === null && input.trim() !== ""
            ? "Use a number of seconds or a m:ss value"
            : undefined
        }
      >
        <input
          id={`${id}-duration`}
          type="text"
          inputMode="numeric"
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
            report("changed duration");
          }}
          className={inputClass}
        />
      </Field>

      <SegmentedControl
        name={`${id}-fps`}
        label="Frame rate"
        value={fps}
        onChange={(value) => {
          setFps(value);
          report("changed frame rate");
        }}
        options={FPS_OPTIONS.map((option) => ({
          value: option,
          label: `${option} fps`,
        }))}
      />

      <Field
        label="Speaking rate"
        hint="Used only for the word estimate. Adjust to match your delivery."
        htmlFor={`${id}-wpm`}
        error={wpmValid ? undefined : "Enter a rate between 1 and 399"}
      >
        <div className="flex items-center gap-2">
          <input
            id={`${id}-wpm`}
            type="number"
            inputMode="numeric"
            min={1}
            max={399}
            value={wpm}
            onChange={(event) => {
              setWpm(event.target.value);
              report("changed speaking rate");
            }}
            className={inputClass}
          />
          <span className="whitespace-nowrap text-base text-body">wpm</span>
        </div>
      </Field>
    </ToolPanel>
  );
}
