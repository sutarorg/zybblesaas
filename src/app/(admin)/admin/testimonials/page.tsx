import type { Metadata } from "next";
import { Suspense } from "react";
import { contentFromDatabase, testimonialRecords } from "@/lib/admin/data";
import { TestimonialManager } from "@/components/admin/content/TestimonialManager";
import { DataNotice } from "@/components/admin/Primitives";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";


export const metadata: Metadata = { title: "Testimonials" };

/**
 * Testimonial inventory.
 *
 * Reads the `testimonials` table, which the seed migration fills with the
 * owner-supplied quotes exactly as supplied. Nothing is paraphrased here and
 * nothing is added: no job titles, employers, photographs, star ratings or
 * locations exist anywhere in this manager, because none were supplied and
 * inventing one would turn a real quote into a fabricated endorsement.
 */
export default function AdminTestimonialsPage() {
  // Read per render, not once at module load: the layout's gate makes this
  // page request-time, so this must be the environment the request runs in.
  // False on a machine with no database, where the records come from
  // `src/content/` and every write is refused.
  const fromDatabase = contentFromDatabase();
  return (
    <>
      <PageHeader
        title="Testimonials"
        description="The customer quotes exactly as supplied, with their verification and consent position."
      />

      <div className="flex flex-col gap-5">
        <DataNotice>
          {fromDatabase ? (
            <>
              <strong className="font-medium">
                These are the real quotes, unedited.
              </strong>{" "}
              <span className="text-body">
                Nothing is paraphrased and nothing is added. Changes are saved
                to the operational database and audited, but the public site
                still renders the quotes that ship in this repository, so a
                change made here does not appear there until the site is
                switched to read this table.
              </span>
            </>
          ) : (
            <>
              <strong className="font-medium">
                Nothing on this page can be saved.
              </strong>{" "}
              <span className="text-body">
                No database is configured here, so these are the quotes that
                ship in this repository and every change is refused.
              </span>
            </>
          )}
        </DataNotice>

        <Suspense fallback={<SkeletonRows rows={6} />}>
          <TestimonialSection />
        </Suspense>
      </div>
    </>
  );
}

// The records are read inside this boundary so they are fetched per request,
// after the administrator check, rather than at build time. Reading them at
// the top of the page fails the production build under Cache Components as
// soon as a database is configured.
async function TestimonialSection() {
  return <TestimonialManager records={await testimonialRecords()} />;
}
