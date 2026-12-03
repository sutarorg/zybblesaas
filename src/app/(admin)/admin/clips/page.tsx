import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { ClipsList } from "@/components/admin/lists/ClipsList";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";
import { ShieldAlert } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Clips" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

/**
 * Generated clip assets.
 *
 * **There is no publish or make-public control on this page, and there must
 * never be one.** A customer's rendered clip is private media belonging to
 * that customer. An operations interface that can move private video onto
 * the public web is a single mis-click away from a serious incident, and no
 * operational task requires that capability. Promotion to the public site is
 * the job of the Showcase manager, which works from approved inventory and
 * records the rights clearance that makes publishing legitimate.
 *
 * What this page does offer: inspect the asset, see whose it is, see which
 * job produced it, check whether the copy into storage succeeded, read the
 * storage metadata, flag a problem, and request authorised cleanup through
 * the audit-logged deletion path on the generation record.
 */
export default function AdminClipsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Clips"
        description="Generated media assets, their ownership and their copy status."
      />

      <div className="mb-5 flex items-start gap-2.5 rounded-panel border border-warning/35 bg-warning-soft p-4">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning-ink" />
        <p className="text-base leading-relaxed text-ink">
          <strong className="font-medium">
            This screen cannot make a clip public.
          </strong>{" "}
          <span className="text-body">
            Customer media stays private by default and there is no control
            here that changes that. To feature an approved clip on the public
            site, use{" "}
            <Link href="/admin/showcase" className="zy-link">
              Showcase Clips
            </Link>
            , which requires the rights clearance that publishing demands.
          </span>
        </p>
      </div>

      <Suspense fallback={<SkeletonRows rows={6} />}>
        <ListSection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ListSection({ searchParams }: { searchParams: SearchParams }) {
  // The preview override is read inside this boundary. Reading it at the top
  // of the page would opt the whole route out of prerendering under Cache
  // Components — in production the override short-circuits before the await,
  // but in development that breaks the build of every route that uses it.
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await adminData.clips(), preview);
  return <ClipsList query={query} />;
}
