"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronDown } from "@/components/ui/Icons";

/**
 * The controls the generation form is built from.
 *
 * All of them are native elements with the accessible behaviour already in
 * the platform — a radio group is radio inputs, a switch is a button with
 * `role="switch"`, a disclosure is `<details>` — so nothing here has to
 * reimplement focus, keyboard or state semantics.
 */

/* ------------------------------------------------------------------ field */

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  asGroup = false,
  className,
  action,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  asGroup?: boolean;
  className?: string;
  /** Sits on the label row, right-aligned — a value readout, usually. */
  action?: ReactNode;
}) {
  const Wrapper = asGroup ? "fieldset" : "div";
  const Label = asGroup ? "legend" : "label";

  return (
    <Wrapper className={cn("min-w-0", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <Label
          {...(asGroup ? {} : { htmlFor })}
          className="text-base font-medium text-ink"
        >
          {label}
        </Label>
        {action ? <span className="text-base font-medium tabular-nums text-ink">{action}</span> : null}
      </div>
      {hint ? <p className="mt-0.5 text-sm leading-snug text-body">{hint}</p> : null}
      <div className="mt-2.5">{children}</div>
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-error-ink">
          {error}
        </p>
      ) : null}
    </Wrapper>
  );
}

/* ----------------------------------------------------------------- toggle */

export function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled = false,
  className,
}: {
  label: string;
  description?: ReactNode;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <p id={`${id}-label`} className="text-base font-medium text-ink">
          {label}
        </p>
        {description ? (
          <p id={`${id}-description`} className="mt-0.5 text-sm leading-snug text-body">
            {description}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-description` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-pill transition-colors duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
          checked ? "bg-ink" : "bg-line-strong",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-0.5 left-0.5 size-5 rounded-pill bg-white shadow-sm transition-transform duration-150",
            checked ? "translate-x-5" : "translate-x-0",
          )}
        />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------- segmented */

export type SegmentedOption<T extends string | number | null> = {
  value: T;
  label: string;
  /** Small print under the label, e.g. a rate. */
  sub?: string;
};

export function Segmented<T extends string | number | null>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  className,
}: {
  /** Accessible name of the group. */
  label: string;
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (next: T) => void;
  disabled?: boolean;
  className?: string;
}) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-surface-2 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const id = `${name}-${String(option.value ?? "null")}`;
        const checked = option.value === value;
        return (
          <div key={id} className="min-w-0">
            <input
              type="radio"
              id={id}
              name={name}
              checked={checked}
              disabled={disabled}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <label
              htmlFor={id}
              className={cn(
                "flex min-h-9 cursor-pointer flex-col items-center justify-center rounded-[0.5rem] px-2 py-1.5 text-center transition-colors duration-150",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet",
                checked
                  ? "bg-white text-ink shadow-xs"
                  : "text-body hover:text-ink",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <span className="truncate text-sm font-medium">{option.label}</span>
              {option.sub ? (
                <span className="truncate text-xs tabular-nums text-muted">
                  {option.sub}
                </span>
              ) : null}
            </label>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------ colour field */

const COLOR_PATTERN = /^(#?[0-9a-fA-F]{3}|#?[0-9a-fA-F]{6}|[a-zA-Z]+)$/;

/** `#abc` and `abc` are both accepted by the provider; the swatch needs `#aabbcc`. */
function toSwatch(value: string): string {
  const hex = value.replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(hex)) return `#${hex}`;
  return "#000000";
}

export function ColorField({
  label,
  value,
  onChange,
  disabled = false,
  error,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  error?: string;
}) {
  const id = useId();
  const valid = COLOR_PATTERN.test(value);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div
        className={cn(
          "mt-1.5 flex h-10 items-center gap-2 rounded-control bg-white px-2",
          "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-violet",
          error ? "ring-2 ring-error/40" : undefined,
        )}
      >
        <input
          type="color"
          aria-label={`${label} swatch`}
          value={toSwatch(value)}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="size-6 shrink-0 cursor-pointer rounded-[0.375rem] border-0 bg-transparent p-0"
        />
        <input
          id={id}
          type="text"
          value={value}
          spellCheck={false}
          autoComplete="off"
          disabled={disabled}
          aria-invalid={!valid || Boolean(error) || undefined}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent font-mono text-sm uppercase text-ink outline-none"
        />
      </div>
      {error ? (
        <p role="alert" className="mt-1 text-xs text-error-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------ range field */

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  disabled = false,
  minLabel,
  maxLabel,
  className,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (next: number) => void;
  /** Renders the value for the readout and for `aria-valuetext`. */
  format: (value: number) => string;
  disabled?: boolean;
  minLabel?: string;
  maxLabel?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-base font-medium text-ink">
          {label}
        </label>
        <output htmlFor={id} className="text-base font-medium tabular-nums text-ink">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={format(value)}
        onChange={(event) => onChange(Number(event.target.value))}
        className="zy-range mt-2"
      />
      <div className="flex justify-between text-xs tabular-nums text-muted">
        <span>{minLabel ?? format(min)}</span>
        <span>{maxLabel ?? format(max)}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ option card */

export function OptionCard({
  name,
  value,
  checked,
  onChange,
  disabled = false,
  title,
  subtitle,
  badge,
  children,
  className,
  selectedClassName,
  titleClassName,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  title?: string;
  subtitle?: string;
  /**
   * Shown beside the title. For a tile whose preview fills the frame, where
   * a mark in the corner would sit on top of the thing being previewed.
   */
  badge?: ReactNode;
  /** Replaces the text block — a preview tile, for instance. */
  children?: ReactNode;
  className?: string;
  /**
   * The chosen card's background, in place of white — a tint, for instance.
   * A class passed through `className` cannot be relied on to beat the ones
   * set here, so the caller owns this instead.
   */
  selectedClassName?: string;
  /** Extra classes on the title, e.g. a heavier weight for a ratio. */
  titleClassName?: string;
}) {
  const id = `${name}-${value}`;
  return (
    <div className={cn("min-w-0", className)}>
      <input
        type="radio"
        id={id}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className={cn(
          "flex h-full cursor-pointer flex-col rounded-control p-3 transition-colors duration-150",
          "ring-1 ring-inset peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet",
          checked ? "ring-2 ring-ink" : "ring-line hover:ring-line-strong",
          // The chosen card's own look replaces the white rather than
          // sitting beside it: two background utilities of equal weight are
          // settled by the order the stylesheet lists them in, not by the
          // order they are written here, and `bg-white` is listed later.
          checked && selectedClassName ? selectedClassName : "bg-white",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        {children}
        {title ? (
          <span className="flex items-center justify-between gap-1.5">
            <span
              className={cn(
                "min-w-0 truncate text-base font-medium text-ink",
                titleClassName,
              )}
            >
              {title}
            </span>
            {badge}
          </span>
        ) : null}
        {subtitle ? (
          <span className="mt-0.5 text-xs leading-snug text-muted">{subtitle}</span>
        ) : null}
      </label>
    </div>
  );
}

/* ------------------------------------------------------------- disclosure */

export function Disclosure({
  summary,
  children,
  className,
}: {
  summary: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <details className={cn("group", className)}>
      <summary
        className={cn(
          "inline-flex min-h-8 cursor-pointer list-none items-center gap-1 rounded-control text-sm font-medium text-body transition-colors duration-150 hover:text-ink",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet [&::-webkit-details-marker]:hidden",
        )}
      >
        {summary}
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <div className="mt-3 rounded-card bg-white p-4">{children}</div>
    </details>
  );
}
