import type { Metadata } from "next";
import { Suspense } from "react";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { ContactSubmissionsList } from "@/components/admin/lists/ContactSubmissionsList";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";
import { ShieldCheck } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Contact Submissions" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

/**
 * Messages sent through the public contact form.
 *
 * This is the only place in the administration panel that holds personal
 * data belonging to people who are not necessarily customers. It is treated
 * accordingly: the panel carries a persistent notice about what is on
 * screen, the page is `noindex`, and the `contact:view` permission in
 * `lib/admin/permissions.ts` is marked sensitive so it is reviewed during
 * access review rather than granted in passing.
 *
 * Phase 6 must enforce that permission at the data layer. Rendering this
 * page for someone without it would be a disclosure of names and email
 * addresses, which is exactly the kind of failure a UI-only check does not
 * prevent.
 */
export default function AdminContactPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Contact Submissions"
        description="Messages sent through the public contact form, with their delivery status."
      />

      <div className="mb-5 flex items-start gap-2.5 rounded-panel border border-line bg-white p-4">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success-ink" />
        <p className="text-base leading-relaxed text-body">
          <strong className="font-medium text-ink">
            Personal information is on this page.
          </strong>{" "}
          Names and email addresses belong to people who wrote in and may
          never have been customers. Access is restricted to administrators
          holding the <span className="font-mono text-ink">contact:view</span>{" "}
          permission, this page is excluded from search engines, and anything
          read here should not be quoted in public without consent.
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
  const query = applyPreview(await adminData.contactSubmissions(), preview);
  return <ContactSubmissionsList query={query} />;
}
