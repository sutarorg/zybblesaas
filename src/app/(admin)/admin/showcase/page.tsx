import type { Metadata } from "next";
import { Suspense } from "react";
import { contentFromDatabase, showcaseRecords } from "@/lib/admin/data";
import { ShowcaseManager } from "@/components/admin/content/ShowcaseManager";
import { DataNotice } from "@/components/admin/Primitives";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";


export const metadata: Metadata = { title: "Showcase Clips" };

/**
 * Showcase inventory.
 *
 * Reads the `showcase_clips` table, which the seed migration fills from
 * `content/clips.ts`. That is the point of the screen — the gap between what
 * is marked as published and what has recorded rights clearance is the thing
 * an administrator needs to see.
 */
export default function AdminShowcasePage() {
  // Read per render, not once at module load: the layout's gate makes this
  // page request-time, so this must be the environment the request runs in.
  // False on a machine with no database, where the records come from
  // `src/content/` and every write is refused.
  const fromDatabase = contentFromDatabase();
  return (
    <>
      <PageHeader
        title="Showcase Clips"
        description="What appears in the public sample carousel, in order, with the rights position for each."
      />

      <div className="flex flex-col gap-5">
        <DataNotice>
          {fromDatabase ? (
            <>
              <strong className="font-medium">
                Changes here are saved and audited.
              </strong>{" "}
              <span className="text-body">
                Every change is written to the operational database and
                recorded against your name with the reason you give. The
                public site still renders the clips that ship in this
                repository, so a change made here does not appear there until
                the site is switched to read this table.
              </span>
            </>
          ) : (
            <>
              <strong className="font-medium">
                Nothing on this page can be saved.
              </strong>{" "}
              <span className="text-body">
                No database is configured here, so these are the clips that
                ship in this repository and every change is refused.
              </span>
            </>
          )}
        </DataNotice>

        <Suspense fallback={<SkeletonRows rows={6} />}>
          <ShowcaseSection />
        </Suspense>
      </div>
    </>
  );
}

// The records are read inside this boundary so they are fetched per request,
// after the administrator check, rather than at build time. Reading them at
// the top of the page fails the production build under Cache Components as
// soon as a database is configured.
async function ShowcaseSection() {
  return <ShowcaseManager records={await showcaseRecords()} />;
}
