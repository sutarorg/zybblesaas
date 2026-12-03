import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Shared chrome for the calculators so all three feel like one set. */
export function ToolPanel({
  title,
  description,
  children,
  results,
}: {
  title: string;
  description: string;
  children: ReactNode;
  results: ReactNode;
}) {
  return (
    <div className="grid overflow-hidden rounded-panel border border-line bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="border-b border-line p-6 sm:p-8 lg:border-b-0 lg:border-r">
        <h2 className="text-xl font-semibold text-ink">{title}</h2>
        <p className="mt-1.5 max-w-[46ch] text-base leading-relaxed text-body">
          {description}
        </p>
        <div className="mt-6 flex flex-col gap-5">{children}</div>
      </div>
      <div className="bg-surface p-6 sm:p-8">{results}</div>
    </div>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
  error,
}: {
  label: string;
  hint?: string;
  htmlFor: string;
  children: ReactNode;
  error?: string;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-base font-medium text-ink"
      >
        {label}
      </label>
      {hint ? <p className="mt-0.5 text-sm text-body">{hint}</p> : null}
      <div className="mt-2">{children}</div>
      {error ? (
        <p className="mt-1.5 text-sm text-error-ink" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "h-11 w-full rounded-control border border-line bg-white px-3.5 text-base text-ink " +
  "tabular-nums transition-[border-color] duration-150 hover:border-line-strong " +
  "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

export function ResultRow({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: ReactNode;
  emphasis?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-3 last:border-0">
      <span className="text-base text-body">{label}</span>
      <span
        className={cn(
          "text-right tabular-nums",
          emphasis
            ? "text-xl font-semibold text-ink"
            : "text-base font-medium text-ink",
        )}
      >
        {value}
      </span>
    </div>
  );
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  name,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  name: string;
}) {
  return (
    <fieldset>
      <legend className="block text-base font-medium text-ink">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((option) => {
          const id = `${name}-${option.value}`;
          const selected = value === option.value;
          return (
            <div key={option.value}>
              <input
                type="radio"
                id={id}
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center rounded-pill border px-3.5 text-base transition-colors duration-150",
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet",
                  selected
                    ? "border-violet bg-violet text-white"
                    : "border-line bg-white text-body hover:border-line-strong",
                )}
              >
                {option.label}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
