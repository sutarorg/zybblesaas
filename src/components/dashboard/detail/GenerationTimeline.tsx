import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/dashboard/format";
import type { Generation, GenerationStage } from "@/lib/dashboard/types";
import { STAGE_ORDER, STATUS_META } from "@/lib/dashboard/types";
import { Check, Close, Spinner } from "@/components/ui/Icons";

/**
 * Where the job actually is.
 *
 * There is no percentage anywhere in this component. A provider that reports
 * "processing" does not report "63%", and inventing one to fill a progress
 * bar would be a fabricated number dressed up as reassurance. Stages are
 * either reached — with the timestamp they were reached at — or they are not.
 */
export function GenerationTimeline({ generation }: { generation: Generation }) {
  const terminalFailure =
    generation.status === "failed" || generation.status === "cancelled";

  const reached = new Map<string, GenerationStage>(
    generation.timeline.map((stage) => [stage.status, stage]),
  );

  const currentIndex = STAGE_ORDER.indexOf(generation.status);

  const stages = STAGE_ORDER.map((status, index) => {
    const entry = reached.get(status);
    const done = currentIndex > index || generation.status === "completed";
    const active = !terminalFailure && currentIndex === index;
    return { status, entry, done, active };
  });

  return (
    <ol className="flex flex-col">
      {stages.map((stage, index) => {
        const meta = STATUS_META[stage.status];
        const last = index === stages.length - 1;

        return (
          <li key={stage.status} className="flex gap-3.5">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-pill border",
                  stage.done && "border-success bg-success text-white",
                  stage.active && "border-violet bg-violet-light text-violet",
                  !stage.done &&
                    !stage.active &&
                    "border-line bg-white text-muted",
                )}
              >
                {stage.done ? (
                  <Check className="size-3.5" />
                ) : stage.active ? (
                  <Spinner
                    className="size-3.5 animate-spin motion-reduce:animate-none"
                    strokeWidth={2}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-pill bg-current"
                  />
                )}
              </span>
              {!last ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "w-px flex-1",
                    stage.done ? "bg-success/40" : "bg-line",
                  )}
                />
              ) : null}
            </div>

            <div className={cn("min-w-0", last ? "pb-0" : "pb-6")}>
              <p
                className={cn(
                  "text-base font-medium",
                  stage.done || stage.active ? "text-ink" : "text-muted",
                )}
              >
                {meta.label}
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-body">
                {stage.entry?.note ?? meta.description}
              </p>
              <p className="mt-0.5 text-sm tabular-nums text-muted">
                {stage.entry?.enteredAt
                  ? formatDateTime(stage.entry.enteredAt)
                  : "Not reached"}
              </p>
            </div>
          </li>
        );
      })}

      {terminalFailure ? (
        <li className="flex gap-3.5">
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-pill border",
              generation.status === "failed"
                ? "border-error bg-error text-white"
                : "border-line bg-surface-2 text-body",
            )}
          >
            <Close className="size-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-base font-medium text-ink">
              {STATUS_META[generation.status].label}
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-body">
              {STATUS_META[generation.status].description}
            </p>
          </div>
        </li>
      ) : null}
    </ol>
  );
}
