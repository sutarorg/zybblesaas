"use client";

import { useMemo, useState } from "react";
import type { Project, Query } from "@/lib/dashboard/types";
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

export function ProjectsList({ query }: { query: Query<Project[]> }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");

  const source = useMemo(
    () => (query.state === "ready" ? query.data : []),
    [query],
  );

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const filtered = needle
      ? source.filter((project) =>
          project.name.toLowerCase().includes(needle),
        )
      : source;

    return [...filtered].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "clips") return b.clipCount - a.clipCount;
      if (sort === "created") {
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      }
      return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    });
  }, [search, sort, source]);

  return (
    <>
      <Toolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search projects"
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
              title="Nothing matches that search."
              description="Try a different name, or clear the search to see every project."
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
