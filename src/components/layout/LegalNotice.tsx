import { Alert } from "@/components/ui/Icons";

/**
 * Standing notice on every legal page.
 *
 * These documents were drafted for the product as specified, but they are not
 * legal advice and have not been reviewed by a qualified lawyer against the
 * jurisdictions Zybble actually trades in. The notice stays visible until the
 * owner records that review.
 */
export function LegalReviewNotice() {
  return (
    <div className="rounded-card border border-warning/40 bg-warning-soft p-4 sm:p-5">
      <p className="flex items-start gap-2.5 text-base leading-relaxed text-ink">
        <Alert className="mt-1 size-4 shrink-0 text-warning" />
        <span>
          <strong className="font-semibold">
            Draft — pending owner and legal review.
          </strong>{" "}
          This document was prepared alongside the product build. It has not
          been reviewed by a qualified lawyer against the jurisdictions Zybble
          operates and sells in, and the operating-entity details below are
          placeholders. Have it reviewed and complete those details before
          publication.
        </span>
      </p>
    </div>
  );
}

export function LegalMeta({
  updated,
  version,
}: {
  updated: string;
  version: string;
}) {
  return (
    <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-line pt-5 text-sm">
      <div className="flex gap-2">
        <dt className="text-muted">Last updated</dt>
        <dd className="font-medium text-ink">{updated}</dd>
      </div>
      <div className="flex gap-2">
        <dt className="text-muted">Version</dt>
        <dd className="font-medium text-ink">{version}</dd>
      </div>
      <div className="flex gap-2">
        <dt className="text-muted">Status</dt>
        <dd className="font-medium text-warning-ink">Awaiting legal review</dd>
      </div>
    </dl>
  );
}

/** Jump list rendered beside long legal documents. */
export function LegalToc({
  items,
}: {
  items: Array<{ id: string; label: string }>;
}) {
  return (
    <nav aria-label="On this page" className="rounded-card border border-line bg-surface p-5">
      <h2 className="text-sm font-semibold text-ink">On this page</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="text-base text-body transition-colors duration-150 hover:text-ink"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
