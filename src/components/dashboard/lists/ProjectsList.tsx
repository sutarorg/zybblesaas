"use client";

import { useMemo, useState } from "react";
import type { GenerationStatus, Project, Query } from "@/lib/dashboard/types";
import { EmptyState, SkeletonRows } from "../Primitives";
import { QueryView } from "../QueryView";
import { ProjectCard } from "../Records";
import { Toolbar } from "../Toolbar";
import { Folder } from "@/components/ui/Icons";

const SORTS = [
  { value: "recent", label: "Recently updated" },
  { value: "created", label: "Newest first" },
  { value: "name", label: "Name A–Z" },
  { value: "clips", label: "Most clips" },
];

/**
 * The latest job's status, grouped the way a customer thinks about it.
 *
 * "Running" covers the four in-between states, because nobody with a job in
 * front of them cares whether it is queued or copying — they want to know
 * whether it is still working.
 */
const JOB_OPTIONS = [
  { value: "all", label: "Any status" },
  { value: "running", label: "Running" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "none", label: "No jobs yet" },
];

const RUNNING: GenerationStatus[] = [
  "pending",
  "queued",
  "processing",
  "copying",
];

const CLIP_OPTIONS = [
  { value: "all", label: "Any number" },
  { value: "some", label: "Has clips" },
  { value: "none", label: "No clips" },
];

const DATE_OPTIONS = [
  { value: "all", label: "Any time" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
];

const DATE_WINDOW_MS: Record<string, number> = {
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
  "90d": 90 * 24 * 60 * 60 * 1000,
};

export function ProjectsList({ query }: { query: Query<Project[]> }) {
  const [search, setSearch] = useState("");
  const [job, setJob] = useState("all");
  const [clips, setClips] = useState("all");
  const [sort, setSort] = useState("recent");

  /**
   * The date filter stores the cutoff, not the window — "last 30 days" means
   * thirty days back from the moment it was picked, not a window that
   * silently narrows as the clock moves on.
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

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const cutoff = range.cutoff;

    const filtered = source.filter((project) => {
      if (job === "none" && project.latestStatus !== null) return false;
      if (job === "running" && !RUNNING.includes(project.latestStatus as GenerationStatus)) {
        return false;
      }
      if (
        (job === "completed" || job === "failed" || job === "cancelled") &&
        project.latestStatus !== job
      ) {
        return false;
      }
      if (clips === "some" && project.clipCount === 0) return false;
      if (clips === "none" && project.clipCount > 0) return false;
      if (cutoff !== null && Date.parse(project.createdAt) < cutoff) return false;
      if (!needle) return true;
      return project.name.toLowerCase().includes(needle);
    });

    return [...filtered].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "clips") return b.clipCount - a.clipCount;
      if (sort === "created") {
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      }
      return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    });
  }, [search, job, clips, range.cutoff, sort, source]);

  const filtering =
    search.trim() !== "" || job !== "all" || clips !== "all" || range.id !== "all";

  return (
    <>
      <Toolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search projects"
        filters={[
          {
            id: "job",
            label: "Latest job",
            options: JOB_OPTIONS,
            value: job,
            onChange: setJob,
          },
          {
            id: "clips",
            label: "Clips",
            options: CLIP_OPTIONS,
            value: clips,
            onChange: setClips,
          },
          {
            id: "range",
            label: "Created",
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
            ? `${visible.length} of ${source.length} projects`
            : undefined
        }
      />

      <QueryView
        query={query}
        loading={<SkeletonRows rows={3} />}
        empty={
          <EmptyState
            icon={<Folder className="size-6" />}
            title="No projects yet."
            description="A project groups a source video with everything Zybble makes from it. One is created automatically the first time you upload."
            primary={{ label: "Upload a video", href: "/dashboard/projects/new" }}
            secondary={{ label: "How it works", href: "/how-it-works" }}
          />
        }
      >
        {() =>
          visible.length === 0 ? (
            <EmptyState
              icon={<Folder className="size-6" />}
              title="Nothing matches those filters."
              description="Clear the search or widen the filters to see every project."
              action={
                filtering ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setJob("all");
                      setClips("all");
                      chooseRange("all");
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-control border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
                  >
                    Clear filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )
        }
      </QueryView>
    </>
  );
}
