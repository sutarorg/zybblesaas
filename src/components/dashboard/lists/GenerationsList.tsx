"use client";

import { useMemo, useState } from "react";
import type { Generation, GenerationStatus, Query } from "@/lib/dashboard/types";
import { STATUS_META } from "@/lib/dashboard/types";
import { EmptyState, SkeletonRows } from "../Primitives";
import { QueryView } from "../QueryView";
import { GenerationRow } from "../Records";
import { Toolbar } from "../Toolbar";
import { Film } from "@/components/ui/Icons";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(STATUS_META) as GenerationStatus[]).map((status) => ({
    value: status,
    label: STATUS_META[status].label,
  })),
];

const DATE_OPTIONS = [
  { value: "all", label: "Any time" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
];

const DATE_WINDOW_MS: Record<string, number> = {
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "clips", label: "Most clips" },
  { value: "credits", label: "Most credits" },
];

export function GenerationsList({ query }: { query: Query<Generation[]> }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [project, setProject] = useState("all");
  const [sort, setSort] = useState("newest");

  /**
   * The date filter stores the cutoff, not the window.
   *
   * The clock is read once, in the change handler, rather than on every
   * render: a window recomputed per keystroke would silently drop rows from
   * under the user as time passed. Picking "last 7 days" means seven days
   * back from the moment they picked it.
   */
  const [range, setRange] = useState<{ id: string; cutoff: number | null }>({
    id: "all",
    cutoff: null,
  });

  const chooseRange = (id: string) => {
    const window = DATE_WINDOW_MS[id];
    setRange({ id, cutoff: window ? Date.now() - window : null });
  };

  const source = useMemo(
    () => (query.state === "ready" ? query.data : []),
    [query],
  );

  // Built from the rows themselves, so the filter can only ever offer
  // projects that actually appear in the list.
  const projectOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const generation of source) {
      seen.set(generation.projectId, generation.projectName);
    }
    return [
      { value: "all", label: "All projects" },
      ...[...seen].map(([value, label]) => ({ value, label })),
    ];
  }, [source]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const cutoff = range.cutoff;

    const filtered = source.filter((generation) => {
      if (status !== "all" && generation.status !== status) return false;
      if (project !== "all" && generation.projectId !== project) return false;
      if (cutoff !== null && Date.parse(generation.createdAt) < cutoff) {
        return false;
      }
      if (!needle) return true;
      return (
        generation.sourceVideo.filename.toLowerCase().includes(needle) ||
        generation.projectName.toLowerCase().includes(needle)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sort === "oldest") {
        return Date.parse(a.createdAt) - Date.parse(b.createdAt);
      }
      if (sort === "clips") return b.clipCount - a.clipCount;
      if (sort === "credits") {
        return (
          (b.creditsCharged ?? b.creditsReserved) -
          (a.creditsCharged ?? a.creditsReserved)
        );
      }
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });
  }, [search, status, project, range.cutoff, sort, source]);

  return (
    <>
      <Toolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by video or project"
        filters={[
          {
            id: "status",
            label: "Status",
            options: STATUS_OPTIONS,
            value: status,
            onChange: setStatus,
          },
          {
            id: "project",
            label: "Project",
            options: projectOptions,
            value: project,
            onChange: setProject,
          },
          {
            id: "range",
            label: "Date",
            options: DATE_OPTIONS,
            value: range.id,
            onChange: chooseRange,
          },
        ]}
        sort={{
          id: "sort",
          label: "Sort by",
          options: SORTS,
          value: sort,
          onChange: setSort,
        }}
        resultLabel={
          query.state === "ready"
            ? `${visible.length} of ${source.length} generations`
            : undefined
        }
      />

      <QueryView
        query={query}
        loading={<SkeletonRows rows={5} />}
        empty={
          <EmptyState
            icon={<Film className="size-6" />}
            title="No generations yet."
            description="A generation is one job: one source video in, a set of clips out. Every run you start appears here with its stage, its clips and exactly what it cost."
            primary={{ label: "Upload a video", href: "/dashboard/projects/new" }}
          />
        }
      >
        {() =>
          visible.length === 0 ? (
            <EmptyState
              icon={<Film className="size-6" />}
              title="Nothing matches those filters."
              description="Widen the date range or clear the status filter to see more."
            />
          ) : (
            <div className="overflow-hidden rounded-panel border border-line bg-white">
              {visible.map((generation) => (
                <GenerationRow key={generation.id} generation={generation} />
              ))}
            </div>
          )
        }
      </QueryView>
    </>
  );
}
