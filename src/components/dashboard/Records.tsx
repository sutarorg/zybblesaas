import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  PURCHASE_STATUS_META,
  type Clip,
  type Generation,
  type Project,
  type Purchase,
} from "@/lib/dashboard/types";
import {
  formatCredits,
  formatDate,
  formatDateTime,
  formatDuration,
  formatLongDuration,
  formatUsd,
} from "@/lib/dashboard/format";
import { StatusBadge } from "./Primitives";
import { ChevronRight, Film, Folder, Play } from "@/components/ui/Icons";

/**
 * Record renderers.
 *
 * These are the "data-ready layouts" — the components that display real rows
 * once Phase 6 supplies them. They are wired into every list page and map
 * over whatever the data layer returns, which today is nothing. They are not
 * dead code: remove them and the list pages stop compiling.
 */

/* --------------------------------------------------------------- project */

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/dashboard/projects/${project.id}`}
      className="group flex flex-col rounded-tile bg-surface p-5 transition-colors duration-150"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-violet-light text-violet">
          <Folder className="size-[1.125rem]" />
        </span>
        {project.latestStatus ? (
          <StatusBadge status={project.latestStatus} />
        ) : null}
      </div>

      <h3 className="mt-4 truncate text-base font-semibold text-ink">
        {project.name}
      </h3>
      <p className="mt-1 text-sm text-muted">
        Created {formatDate(project.createdAt)}
      </p>

      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4 text-center">
        <div>
          <dt className="text-xs text-muted">Videos</dt>
          <dd className="mt-0.5 text-base font-medium tabular-nums text-ink">
            {project.sourceVideoCount}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Jobs</dt>
          <dd className="mt-0.5 text-base font-medium tabular-nums text-ink">
            {project.generationCount}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Clips</dt>
          <dd className="mt-0.5 text-base font-medium tabular-nums text-ink">
            {project.clipCount}
          </dd>
        </div>
      </dl>
    </Link>
  );
}

/* ------------------------------------------------------------ generation */

export function GenerationRow({ generation }: { generation: Generation }) {
  return (
    <Link
      href={`/dashboard/generations/${generation.id}`}
      className="group flex items-center gap-4 border-b border-line p-4 transition-colors duration-150 last:border-0 hover:bg-surface-2"
    >
      <span className="relative hidden size-12 shrink-0 overflow-hidden rounded-control bg-surface-2 sm:block">
        {generation.sourceVideo.posterUrl ? (
          <Image
            src={generation.sourceVideo.posterUrl}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-muted">
            <Film className="size-4" />
          </span>
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-medium text-ink">
          {generation.sourceVideo.filename}
        </p>
        <p className="mt-0.5 truncate text-sm text-muted">
          {generation.projectName} · {formatDateTime(generation.createdAt)}
        </p>
      </div>

      <dl className="hidden shrink-0 items-center gap-6 text-right md:flex">
        <div>
          <dt className="text-xs text-muted">Source</dt>
          <dd className="text-sm tabular-nums text-ink">
            {formatLongDuration(generation.sourceVideo.durationSeconds)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Clips</dt>
          <dd className="text-sm tabular-nums text-ink">
            {generation.clipCount}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Credits</dt>
          <dd className="text-sm tabular-nums text-ink">
            {generation.creditsCharged === null
              ? `${formatCredits(generation.creditsReserved)} held`
              : formatCredits(generation.creditsCharged)}
          </dd>
        </div>
      </dl>

      <StatusBadge status={generation.status} className="shrink-0" />
      <ChevronRight className="size-4 shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5" />
    </Link>
  );
}

/* ------------------------------------------------------------------ clip */

export function ClipCard({
  clip,
  selectable = false,
}: {
  clip: Clip;
  selectable?: boolean;
}) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-tile bg-surface transition-colors duration-150">
      <div className="relative aspect-[9/16] w-full bg-surface-2">
        {clip.posterUrl ? (
          <Image
            src={clip.posterUrl}
            alt={`Poster frame from ${clip.title}`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-muted">
            <Film className="size-6" />
          </span>
        )}

        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

        <Link
          href={`/dashboard/clips/${clip.id}`}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="sr-only">Open {clip.title}</span>
          <span
            aria-hidden="true"
            className="flex size-11 scale-90 items-center justify-center rounded-pill bg-white/95 text-ink opacity-0 shadow-float transition-[opacity,transform] duration-200 group-hover:scale-100 group-hover:opacity-100"
          >
            <Play className="ml-0.5 size-4" />
          </span>
        </Link>

        <span className="pointer-events-none absolute bottom-2 right-2 rounded-[0.3125rem] bg-ink/75 px-1.5 py-0.5 text-[0.6875rem] font-medium tabular-nums text-white">
          {formatDuration(clip.durationSeconds)}
        </span>

        {clip.score !== null ? (
          <span className="pointer-events-none absolute left-2 top-2 rounded-pill bg-white/92 px-2 py-0.5 text-[0.6875rem] font-medium text-ink backdrop-blur-sm">
            {clip.score}
          </span>
        ) : null}

        {/* Padding on the label, not a bigger box: the control stays 20px
            visually while the hit area reaches 28px for SC 2.5.8. */}
        {selectable ? (
          <label className="absolute right-1 top-1 flex cursor-pointer items-center p-1">
            <input
              type="checkbox"
              className="size-5 cursor-pointer rounded-[0.3125rem] border border-white/70 bg-white/80 accent-[var(--color-violet)]"
            />
            <span className="sr-only">Select {clip.title}</span>
          </label>
        ) : null}
      </div>

      <div className="min-w-0 p-3">
        <Link
          href={`/dashboard/clips/${clip.id}`}
          className="block truncate text-base font-medium text-ink hover:text-violet"
        >
          {clip.title}
        </Link>
        <p className="mt-0.5 truncate text-sm text-muted">
          {clip.aspect} · {clip.projectName}
        </p>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------- purchase */

const PURCHASE_TONE = {
  success: "bg-success-soft text-success-ink",
  warning: "bg-warning-soft text-warning-ink",
  error: "bg-error-soft text-error-ink",
  neutral: "bg-surface-2 text-body",
} as const;

export function PurchaseRow({ purchase }: { purchase: Purchase }) {
  const meta = PURCHASE_STATUS_META[purchase.status];

  return (
    <tr className="border-t border-line">
      <td className="whitespace-nowrap px-4 py-3.5 text-base text-body">
        {formatDate(purchase.createdAt)}
      </td>
      <td className="px-4 py-3.5">
        <span className="font-mono text-sm text-ink">
          {purchase.orderReference}
        </span>
      </td>
      <td className="px-4 py-3.5 text-base font-medium text-ink">
        {purchase.packName}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-base tabular-nums text-ink">
        {formatUsd(purchase.amountUsd)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-base tabular-nums text-ink">
        {formatCredits(purchase.creditsGranted)}
      </td>
      <td className="px-4 py-3.5">
        <span
          className={cn(
            "inline-flex rounded-pill px-2.5 py-1 text-xs font-medium",
            PURCHASE_TONE[meta.tone],
          )}
          title={meta.description}
        >
          {meta.label}
        </span>
      </td>
      <td className="px-4 py-3.5 text-right">
        {purchase.receiptUrl ? (
          <a
            href={purchase.receiptUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="zy-link inline-flex min-h-6 items-center text-sm"
          >
            Receipt
          </a>
        ) : (
          <span className="text-sm text-muted">—</span>
        )}
      </td>
    </tr>
  );
}

