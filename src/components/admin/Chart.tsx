"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { chartKindFor } from "@/lib/admin/metrics";
import type { AnalyticsSeries } from "@/lib/admin/types";
import { Provenance, StatusPill } from "./Primitives";
import { Panel, PanelHeading } from "@/components/dashboard/Primitives";
import { Chart as ChartIcon } from "@/components/ui/Icons";

/**
 * Charts, with one hard rule.
 *
 * **A chart with no data draws nothing.** No flat line at zero, no axis with
 * invented ticks, no faint gridline suggesting a measurement was taken. Each
 * of those looks like evidence of something that did not happen, and a chart
 * is more persuasive than a table precisely because it looks like evidence.
 *
 * So the empty state is the chart's own frame with an explanation in it: what
 * this would show, where the data would come from, and why there is none
 * yet. The axes are drawn from the actual minimum and maximum of the data
 * when data exists — never from round numbers that happen to look tidy.
 *
 * Only three shapes exist, because those are the only three a time series and
 * a breakdown need: bar, line and horizontal bar. There is no radial gauge
 * and no sparkline, because neither can be filled honestly here and neither
 * answers a question the other two cannot.
 */
export function ChartCard({ series }: { series: AnalyticsSeries }) {
  const [hover, setHover] = useState<number | null>(null);
  const kind = chartKindFor(series);

  return (
    <Panel className="flex flex-col">
      <PanelHeading
        title={series.title}
        description={series.description}
        action={
          series.points.length > 0 ? (
            <StatusPill tone="info">
              {series.points.length.toLocaleString()} points
            </StatusPill>
          ) : (
            <StatusPill tone="neutral">No data</StatusPill>
          )
        }
      />

      <div className="min-h-[16rem] flex-1">
        {series.points.length > 0 ? (
          kind === "bar" ? (
            <BarChart
              points={series.points}
              unit={series.unit}
              hover={hover}
              onHover={setHover}
            />
          ) : kind === "line" ? (
            <LineChart
              points={series.points}
              unit={series.unit}
              hover={hover}
              onHover={setHover}
            />
          ) : (
            <HorizontalBarChart points={series.points} unit={series.unit} />
          )
        ) : (
          <ChartEmpty series={series} />
        )}
      </div>

      <Provenance source={series.source} formula={series.formula} />
    </Panel>
  );
}

function ChartEmpty({ series }: { series: AnalyticsSeries }) {
  return (
    <div className="flex h-full min-h-[16rem] flex-col items-center justify-center rounded-card border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-pill bg-white text-muted">
        <ChartIcon className="size-5" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">
        Nothing has been measured yet
      </h3>
      <p className="mx-auto mt-2 max-w-[46ch] text-sm leading-relaxed text-body">
        {series.unavailableReason ?? "No points have been recorded."}
      </p>
      <p className="mx-auto mt-3 max-w-[46ch] text-xs leading-relaxed text-muted">
        When this series has data it will show{" "}
        <span className="text-body">{series.description.toLowerCase()}</span>{" "}
        in {series.unit === "usd" ? "US dollars" : series.unit}, plotted from{" "}
        {series.source}. Until then this chart draws nothing rather than a
        line at zero, which would imply the figure was measured and was nil.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------- bar */

function BarChart({
  points,
  unit,
  hover,
  onHover,
}: {
  points: { bucket: string; value: number }[];
  unit: AnalyticsSeries["unit"];
  hover: number | null;
  onHover: (index: number | null) => void;
}) {
  const { max, baseline } = useExtent(points, unit);
  const width = 600;
  const height = 220;
  const pad = { top: 12, right: 8, bottom: 28, left: 48 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const slot = innerW / Math.max(points.length, 1);
  const barW = Math.max(2, Math.min(28, slot * 0.62));

  return (
    <figure className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`Bar chart, ${points.length} points`}
      >
        <GridLines
          pad={pad}
          innerW={innerW}
          innerH={innerH}
          ticks={ticks(baseline, max)}
          baseline={baseline}
          max={max}
          unit={unit}
        />

        {points.map((point, index) => {
          const ratio = extentRatio(point.value, baseline, max);
          const h = Math.max(ratio * innerH, point.value > 0 ? 2 : 0);
          const x = pad.left + index * slot + (slot - barW) / 2;
          return (
            <rect
              key={point.bucket}
              x={x}
              y={pad.top + innerH - h}
              width={barW}
              height={h}
              rx={2}
              className={cn(
                "transition-opacity duration-150",
                hover === null || hover === index
                  ? "fill-[var(--color-violet)]"
                  : "fill-[var(--color-violet)] opacity-40",
              )}
              onMouseEnter={() => onHover(index)}
              onMouseLeave={() => onHover(null)}
            />
          );
        })}

        {points.map((point, index) =>
          index % labelEvery(points.length) === 0 ? (
            <text
              key={`label-${point.bucket}`}
              x={pad.left + index * slot + slot / 2}
              y={height - 8}
              textAnchor="middle"
              className="fill-[var(--color-muted)] text-[10px]"
            >
              {point.bucket}
            </text>
          ) : null,
        )}
      </svg>

      <figcaption className="mt-2 text-sm text-body">
        {hover !== null && points[hover] ? (
          <>
            <span className="font-medium text-ink">{points[hover].bucket}</span>{" "}
            · {formatChartValue(points[hover].value, unit)}
          </>
        ) : (
          <span className="text-muted">
            Hover a bar for its exact value.
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------- line */

function LineChart({
  points,
  unit,
  hover,
  onHover,
}: {
  points: { bucket: string; value: number }[];
  unit: AnalyticsSeries["unit"];
  hover: number | null;
  onHover: (index: number | null) => void;
}) {
  const { max, baseline } = useExtent(points, unit);
  const width = 600;
  const height = 220;
  const pad = { top: 12, right: 8, bottom: 28, left: 48 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const step = points.length > 1 ? innerW / (points.length - 1) : 0;

  const coords = points.map((point, index) => ({
    x: pad.left + index * step,
    y: pad.top + innerH - extentRatio(point.value, baseline, max) * innerH,
    point,
    index,
  }));

  return (
    <figure className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label={`Line chart, ${points.length} points`}
      >
        <GridLines
          pad={pad}
          innerW={innerW}
          innerH={innerH}
          ticks={ticks(baseline, max)}
          baseline={baseline}
          max={max}
          unit={unit}
        />

        <polyline
          points={coords.map((c) => `${c.x},${c.y}`).join(" ")}
          fill="none"
          stroke="var(--color-violet)"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {coords.map((c) => (
          <circle
            key={c.point.bucket}
            cx={c.x}
            cy={c.y}
            r={hover === c.index ? 5 : 3}
            fill="var(--color-violet)"
            stroke="white"
            strokeWidth={1.5}
            onMouseEnter={() => onHover(c.index)}
            onMouseLeave={() => onHover(null)}
          />
        ))}

        {coords.map((c) =>
          c.index % labelEvery(points.length) === 0 ? (
            <text
              key={`label-${c.point.bucket}`}
              x={c.x}
              y={height - 8}
              textAnchor="middle"
              className="fill-[var(--color-muted)] text-[10px]"
            >
              {c.point.bucket}
            </text>
          ) : null,
        )}
      </svg>

      <figcaption className="mt-2 text-sm text-body">
        {hover !== null && points[hover] ? (
          <>
            <span className="font-medium text-ink">{points[hover].bucket}</span>{" "}
            · {formatChartValue(points[hover].value, unit)}
          </>
        ) : (
          <span className="text-muted">Hover a point for its exact value.</span>
        )}
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------- horizontal bars */

function HorizontalBarChart({
  points,
  unit,
}: {
  points: { bucket: string; value: number }[];
  unit: AnalyticsSeries["unit"];
}) {
  const max = Math.max(...points.map((p) => p.value), 1);

  return (
    <figure className="w-full">
      <ul className="flex flex-col gap-3">
        {points.map((point) => (
          <li key={point.bucket}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-body">{point.bucket}</span>
              <span className="text-sm font-medium tabular-nums text-ink">
                {formatChartValue(point.value, unit)}
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-pill bg-surface-2">
              <div
                className="h-full rounded-pill bg-violet transition-[width] duration-200"
                style={{ width: `${Math.max((point.value / max) * 100, 1)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-xs text-muted">
        Bars are scaled to the largest value in this set.
      </figcaption>
    </figure>
  );
}

/* ----------------------------------------------------------------- shared */

function GridLines({
  pad,
  innerW,
  innerH,
  ticks: tickValues,
  baseline,
  max,
  unit,
}: {
  pad: { top: number; left: number };
  innerW: number;
  innerH: number;
  ticks: number[];
  baseline: number;
  max: number;
  unit: AnalyticsSeries["unit"];
}) {
  return (
    <g>
      {tickValues.map((tick) => {
        const y = pad.top + innerH - extentRatio(tick, baseline, max) * innerH;
        return (
          <g key={tick}>
            <line
              x1={pad.left}
              x2={pad.left + innerW}
              y1={y}
              y2={y}
              stroke="var(--color-line)"
              strokeWidth={1}
            />
            <text
              x={pad.left - 8}
              y={y + 3}
              textAnchor="end"
              className="fill-[var(--color-muted)] text-[10px]"
            >
              {formatChartValue(tick, unit)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/**
 * The vertical extent comes from the data, not from a convenient round
 * number. A percentage series is held to 0–100 because that is its real
 * range; everything else starts at zero and ends at the actual maximum.
 */
function useExtent(points: { value: number }[], unit: AnalyticsSeries["unit"]) {
  return useMemo(() => {
    const values = points.map((p) => p.value);
    const dataMax = values.length ? Math.max(...values) : 0;
    const baseline = unit === "percent" ? 0 : 0;
    const max = unit === "percent" ? Math.max(100, dataMax) : dataMax || 1;
    return { max, baseline };
  }, [points, unit]);
}

function extentRatio(value: number, baseline: number, max: number) {
  if (max === baseline) return 0;
  return (value - baseline) / (max - baseline);
}

/** Keep the axis legible: fewer labels than columns. */
function labelEvery(count: number) {
  if (count <= 8) return 1;
  if (count <= 20) return 2;
  return Math.ceil(count / 8);
}

/** Four evenly spaced gridlines, derived from the real extent. */
function ticks(baseline: number, max: number) {
  return [0, 0.25, 0.5, 0.75, 1].map(
    (ratio) => baseline + (max - baseline) * ratio,
  );
}

function formatChartValue(value: number, unit: AnalyticsSeries["unit"]) {
  if (unit === "usd") return `$${value.toFixed(2)}`;
  if (unit === "percent") return `${value.toFixed(1)}%`;
  if (unit === "duration") return `${value.toFixed(1)}s`;
  return Math.round(value).toLocaleString();
}
