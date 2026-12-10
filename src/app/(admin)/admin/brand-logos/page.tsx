import type { Metadata } from "next";
import { Suspense } from "react";
import { contentFromDatabase, brandLogoRecords } from "@/lib/admin/data";
import { BrandLogoManager } from "@/components/admin/content/BrandLogoManager";
import { DataNotice } from "@/components/admin/Primitives";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";


export const metadata: Metadata = { title: "Brand Logos" };

/**
 * The brand names the owner supplied for a "Trusted by brands" strip.
 *
 * Spelling is preserved exactly as given — including "plam" — because
 * correcting a company name on the owner's behalf is itself a claim about
 * what they meant. If a name is wrong, the owner says so and it is changed
 * with that recorded.
 */
export default function AdminBrandLogosPage() {
  // Read per render, not once at module load: the layout's gate makes this
  // page request-time, so this must be the environment the request runs in.
  // False on a machine with no database, where the records come from
  // `src/content/` and every write is refused.
  const fromDatabase = contentFromDatabase();
  return (
    <>
      <PageHeader
        title="Brand Logos"
        description="Names supplied for the brand strip, with the relationship and licence position for each."
      />

      <div className="flex flex-col gap-5">
        <DataNotice>
          <strong className="font-medium">
            Nothing is published until it is cleared.
          </strong>{" "}
          <span className="text-body">
            The names were supplied by the owner and are preserved exactly as
            given. A brand is published only while its customer relationship,
            its wordmark licence and its file are all recorded; until then no
            endorsement is claimed. The position of each one is on its row.{" "}
            {fromDatabase
              ? "Changes are saved to the operational database and audited."
              : "No database is configured here, so nothing on this page can be saved."}
          </span>
        </DataNotice>

        <Suspense fallback={<SkeletonRows rows={6} />}>
          <BrandLogoSection />
        </Suspense>
      </div>
    </>
  );
}

// The records are read inside this boundary so they are fetched per request,
// after the administrator check, rather than at build time. Reading them at
// the top of the page fails the production build under Cache Components as
// soon as a database is configured.
async function BrandLogoSection() {
  return <BrandLogoManager records={await brandLogoRecords()} />;
}
