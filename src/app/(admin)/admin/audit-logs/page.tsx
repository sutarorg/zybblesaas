import type { Metadata } from "next";
import { Suspense } from "react";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { AuditLogList } from "@/components/admin/lists/AuditLogList";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";

export const metadata: Metadata = { title: "Audit Logs" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

/**
 * Who changed what, and why.
 *
 * The standard this table is written to: an audit trail nobody can read is
 * the same as no audit trail. So each row answers the five questions a
 * reviewer arrives with — who, what action, which record, when, and why —
 * and carries the before and after values where the action changed one. A
 * row that says "updated settings" without the values is not evidence.
 *
 * Request metadata (IP address and user agent) is included for sensitive
 * actions because it is often the only thing that distinguishes a legitimate
 * administrator from a compromised account. It is shown here and nowhere
 * else.
 *
 * **This log is append-only.** There is no edit and no delete, which is the
 * only reason it can be relied upon during an access review.
 */
export default function AdminAuditLogsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Audit Logs"
        description="Every administrative action, with the actor, the target, the reason and the values it changed."
      />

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
  const query = applyPreview(await adminData.auditLogs(), preview);
  return <AuditLogList query={query} />;
}
