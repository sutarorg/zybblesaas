import type { Metadata } from "next";
import { Suspense } from "react";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { WebhooksList } from "@/components/admin/lists/WebhooksList";
import { PageHeader, SkeletonRows } from "@/components/dashboard/Primitives";
import { Lock } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Webhooks" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

/**
 * Inbound provider events.
 *
 * The signature column is the important one. Every provider that can move
 * money or trigger work signs its webhooks, and a stream containing
 * unverified or missing-signature events is either a misconfiguration or an
 * attack in progress. That is why verification state sits next to processing
 * state rather than behind a detail page.
 *
 * **Secrets are never displayed here.** A signing secret, an API key and a
 * bearer token are all values that become worthless the moment they are
 * visible in a screenshot. What is shown is *whether* the signature checked
 * out — the verdict, not the key.
 */
export default function AdminWebhooksPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Webhooks"
        description="Events arriving from the processing, payment and storage providers."
      />

      <div className="mb-5 flex items-start gap-2.5 rounded-panel border border-line bg-white p-4">
        <Lock className="mt-0.5 size-4 shrink-0 text-muted" />
        <p className="text-base leading-relaxed text-body">
          <strong className="font-medium text-ink">
            Signing secrets and API keys are not shown anywhere in this panel.
          </strong>{" "}
          Every value here is safe to share in a support thread: provider
          names, event identifiers, event types, verification verdicts,
          processing outcomes and retry counts.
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
  const query = applyPreview(await adminData.webhooks(), preview);
  return <WebhooksList query={query} />;
}
