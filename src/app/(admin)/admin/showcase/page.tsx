import type { Metadata } from "next";
import { Suspense } from "react";
import { showcaseRecords } from "@/lib/admin/data";
import { SAMPLE_CLIPS } from "@/content/clips";
import { ShowcaseManager } from "@/components/admin/content/ShowcaseManager";
import { DataNotice } from "@/components/admin/Primitives";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "Showcase Clips" };

/**
 * Showcase inventory.
 *
 * Reads real rows: these are the clips actually in
 * `content/clips.ts`, with their genuine rights state. That is the point of
 * the screen — the gap between what is published and what is cleared is the
 * thing an administrator needs to see.
 */
export default function AdminShowcasePage() {
  return (
    <>
      <PageHeader
        title="Showcase Clips"
        description="What appears in the public sample carousel, in order, with the rights position for each."
      />

      <div className="flex flex-col gap-5">
        <DataNotice>
          <strong className="font-medium">
            These are the real showcase entries.
          </strong>{" "}
          <span className="text-body">
            {SAMPLE_CLIPS.length} clips currently on the public site, read from
            the same module the homepage carousel renders. Their rights state
            is shown as it actually stands — none has been cleared. Changes
            made here are not saved in this build, because there is no write
            path back to the content files.
          </span>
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
