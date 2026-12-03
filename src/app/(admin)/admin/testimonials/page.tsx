import type { Metadata } from "next";
import { Suspense } from "react";
import { testimonialRecords } from "@/lib/admin/data";
import { TESTIMONIALS } from "@/content/testimonials";
import { TestimonialManager } from "@/components/admin/content/TestimonialManager";
import { DataNotice } from "@/components/admin/Primitives";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "Testimonials" };

/**
 * Testimonial inventory.
 *
 * Reads the nine owner-supplied quotes exactly as supplied. Nothing is
 * paraphrased here and nothing is added: no job titles, employers,
 * photographs, star ratings or locations exist anywhere in this manager,
 * because none were supplied and inventing one would turn a real quote into
 * a fabricated endorsement.
 */
export default function AdminTestimonialsPage() {
  return (
    <>
      <PageHeader
        title="Testimonials"
        description="The nine customer quotes as supplied, with their verification and consent position."
      />

      <div className="flex flex-col gap-5">
        <DataNotice>
          <strong className="font-medium">
            These are the real quotes, unedited.
          </strong>{" "}
          <span className="text-body">
            {TESTIMONIALS.length} testimonials supplied by the owner, rendered
            verbatim. Every
            one is currently live on the public site while its authenticity
            and the author&apos;s permission remain unconfirmed — which is the
            open governance item on the overview. Changes made here are not
            saved in this build.
          </span>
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
