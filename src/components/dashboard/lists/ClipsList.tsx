"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Clip, Query } from "@/lib/dashboard/types";
import { formatDate, formatDuration } from "@/lib/dashboard/format";
import { CLIPSDK } from "@/lib/dashboard/clipsdk";
import { EmptyState, SkeletonCards } from "../Primitives";
import { QueryView } from "../QueryView";
import { ClipCard } from "../Records";
import { Toolbar } from "../Toolbar";
import { Clip as ClipIcon, Download, Film } from "@/components/ui/Icons";

const ASPECT_OPTIONS = [
  { value: "all", label: "All ratios" },
  ...CLIPSDK.aspects.map((aspect) => ({
    value: aspect.value,
    label: aspect.label,
  })),
];

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "score", label: "Highest score" },
  { value: "longest", label: "Longest first" },
  { value: "shortest", label: "Shortest first" },
];

export function ClipsList({ query }: { query: Query<Clip[]> }) {
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("all");
  const [aspect, setAspect] = useState("all");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState<"grid" | "list">("grid");

  const source = useMemo(
    () => (query.state === "ready" ? query.data : []),
    [query],
  );

  const projectOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const clip of source) seen.set(clip.projectId, clip.projectName);
    return [
      { value: "all", label: "All projects" },
      ...[...seen].map(([value, label]) => ({ value, label })),
    ];
  }, [source]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();

    const filtered = source.filter((clip) => {
      if (project !== "all" && clip.projectId !== project) return false;
      if (aspect !== "all" && clip.aspect !== aspect) return false;
      if (!needle) return true;
      return (
        clip.title.toLowerCase().includes(needle) ||
        (clip.caption?.toLowerCase().includes(needle) ?? false) ||
        (clip.transcript?.toLowerCase().includes(needle) ?? false)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sort === "score") return (b.score ?? -1) - (a.score ?? -1);
      // A clip whose length the provider did not report sorts last rather
      // than being treated as zero-length.
      if (sort === "longest" || sort === "shortest") {
        const aLength = a.durationSeconds ?? Number.POSITIVE_INFINITY;
        const bLength = b.durationSeconds ?? Number.POSITIVE_INFINITY;
        return sort === "longest" ? bLength - aLength : aLength - bLength;
      }
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });
  }, [search, project, aspect, sort, source]);

  return (
    <>
      <Toolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search titles, captions and transcripts"
        filters={[
          {
            id: "project",
            label: "Project",
            options: projectOptions,
            value: project,
            onChange: setProject,
          },
          {
            id: "aspect",
            label: "Aspect ratio",
            options: ASPECT_OPTIONS,
            value: aspect,
            onChange: setAspect,
          },
        ]}
        sort={{
          id: "sort",
          label: "Sort by",
          options: SORTS,
          value: sort,
          onChange: setSort,
        }}
        view={{ value: view, onChange: setView }}
        resultLabel={
          query.state === "ready"
            ? `${visible.length} of ${source.length} clips`
            : undefined
        }
      />

      <QueryView
        query={query}
        loading={<SkeletonCards count={10} />}
        empty={
          <EmptyState
            icon={<ClipIcon className="size-6" />}
            title="No clips yet."
            description="Every clip Zybble makes lands here — vertical, captioned and ready to post. Upload a recording to fill this gallery."
            primary={{ label: "Upload a video", href: "/dashboard/projects/new" }}
            secondary={{ label: "See examples", href: "/examples" }}
          />
        }
      >
        {() =>
          visible.length === 0 ? (
            <EmptyState
              icon={<ClipIcon className="size-6" />}
              title="Nothing matches those filters."
              description="Try a different search term, or clear the project and ratio filters."
            />
          ) : view === "grid" ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {visible.map((clip) => (
                <ClipCard key={clip.id} clip={clip} />
              ))}
            </div>
          ) : (
            <div className="overflow-hidden rounded-tile bg-surface">
              {visible.map((clip) => (
                <ClipListRow key={clip.id} clip={clip} />
              ))}
            </div>
          )
        }
      </QueryView>
    </>
  );
}

function ClipListRow({ clip }: { clip: Clip }) {
  return (
    <div className="flex items-center gap-4 border-b border-line p-3.5 transition-colors duration-150 last:border-0 hover:bg-surface-2">
      <span className="flex h-14 w-[2.1rem] shrink-0 items-center justify-center overflow-hidden rounded-[0.4375rem] bg-surface-2 text-muted">
        <Film className="size-3.5" />
      </span>

      <div className="min-w-0 flex-1">
        <Link
          href={`/dashboard/clips/${clip.id}`}
          className="block truncate text-base font-medium text-ink hover:text-violet"
        >
          {clip.title}
        </Link>
        <p className="mt-0.5 truncate text-sm text-muted">
          {clip.projectName} · {formatDate(clip.createdAt)}
        </p>
      </div>

      <span className="hidden shrink-0 text-sm tabular-nums text-body sm:block">
        {formatDuration(clip.durationSeconds)}
      </span>
      <span className="hidden shrink-0 text-sm text-body md:block">
        {clip.aspect}
      </span>
      {clip.score !== null ? (
        <span className="hidden shrink-0 rounded-pill bg-surface-2 px-2 py-0.5 text-xs font-medium tabular-nums text-body md:block">
          {clip.score}
        </span>
      ) : null}

      {clip.mp4Url ? (
        <a
          href={clip.mp4Url}
          download
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-control border border-line bg-white text-body transition-colors duration-150 hover:border-line-strong hover:bg-surface hover:text-ink"
        >
          <Download className="size-4" />
          <span className="sr-only">Download {clip.title}</span>
        </a>
      ) : null}
    </div>
  );
}
