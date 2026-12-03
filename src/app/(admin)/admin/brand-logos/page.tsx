import type { Metadata } from "next";
import { Suspense } from "react";
import { brandLogoRecords } from "@/lib/admin/data";
import { BrandLogoManager } from "@/components/admin/content/BrandLogoManager";
import { DataNotice } from "@/components/admin/Primitives";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "Brand Logos" };

/**
 * The seven brand names the owner supplied for a "Trusted by brands" strip.
 *
 * Spelling is preserved exactly as given — including "plam" — because
 * correcting a company name on the owner's behalf is itself a claim about
 * what they meant. If a name is wrong, the owner says so and it is changed
 * with that recorded.
 */
export default function AdminBrandLogosPage() {
  return (
    <>
      <PageHeader
        title="Brand Logos"
        description="Names supplied for the brand strip, with the relationship and licence position for each."
      />

      <div className="flex flex-col gap-5">
        <DataNotice>
          <strong className="font-medium">
            No brand here is cleared for publication.
          </strong>{" "}
          <span className="text-body">
            The seven names were supplied by the owner, but neither the
            customer relationship nor the wordmark licence has been confirmed
            for any of them. Every entry is unpublished and no public claim is
            made. Names and spellings are preserved exactly as supplied.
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
