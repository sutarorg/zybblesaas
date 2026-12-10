import Link from "next/link";
import { Suspense } from "react";
import {
  adminData,
  applyPreview,
  brandLogoRecords,
  previewFrom,
  showcaseRecords,
  testimonialRecords,
} from "@/lib/admin/data";
import { adminBackendStatus } from "@/lib/dashboard/capabilities.server";
import { MARGIN_CAVEAT, METRIC_SOURCE } from "@/lib/admin/metrics";
import { SENSITIVE_PERMISSIONS } from "@/lib/admin/permissions";
import type { AttentionItem } from "@/lib/admin/types";
import type { Query } from "@/lib/dashboard/types";
import { formatDateTime } from "@/lib/dashboard/format";
import {
  MetricGroupPanel,
  StatusPill,
  Timestamp,
} from "@/components/admin/Primitives";
import {
  PageHeader,
  Panel,
  PanelHeading,
  SkeletonRows,
  UnavailableState,
} from "@/components/dashboard/Primitives";
import { QueryView } from "@/components/dashboard/QueryView";
import {
  Alert,
  Chart,
  ChevronRight,
  Clip,
  Layers,
  Quote,
  Receipt,
  Scroll,
  ShieldAlert,
  User,
  Wallet,
} from "@/components/ui/Icons";

export const metadata = { title: "Dashboard" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

export default function AdminOverviewPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Administration"
        description="The state of the business, and the things that need a decision."
        action={
          <Link
            href="/admin/payments"
            className="inline-flex h-11 items-center justify-center rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover"
          >
            Reconcile payments
          </Link>
        }
      />

      <div className="flex flex-col gap-7">
        <Suspense fallback={<SkeletonRows rows={3} />}>
          <NeedsAttention />
        </Suspense>

        <ServiceStatus />

        <Suspense fallback={<SkeletonRows rows={4} />}>
          <BusinessMetricsSection />
        </Suspense>

        <Suspense fallback={<SkeletonRows rows={4} />}>
          <RecentActivitySection searchParams={searchParams} />
        </Suspense>

        <InvestigationLinks />
      </div>
    </>
  );
}

/* --------------------------------------------------------------- metrics */

async function BusinessMetricsSection() {
  const query = await adminData.metrics();
  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-section text-ink">Business metrics</h2>
        <p className="mt-1.5 max-w-[72ch] text-base leading-relaxed text-body">
          Every figure below is computed from the account, payment, ledger and
          provider records at the moment this page was requested. The
          definition and the source of every metric are written on its card.
        </p>
      </div>
      <QueryView
        query={query}
        loading={<SkeletonRows rows={4} />}
        empty={<></>}
        unavailable={
          <UnavailableState
            inset
            title="No figures to show."
            description="These figures are computed from the operational database, and the read did not happen."
            reason={query.state === "unavailable" ? query.reason : ""}
          />
        }
      >
        {(groups) => (
          <>
            {groups.map((group) => (
              <MetricGroupPanel key={group.id} group={group} />
            ))}
            <p className="flex items-start gap-2 text-sm leading-relaxed text-body">
              <Alert className="mt-0.5 size-3.5 shrink-0 text-muted" />
              <span>
                {MARGIN_CAVEAT} A figure your role cannot see is a dash that
                says why, never a zero. Nothing on this page is a target, a
                forecast or an estimate.
              </span>
            </p>
          </>
        )}
      </QueryView>
    </section>
  );
}

/* -------------------------------------------------------- recent activity */

async function RecentActivitySection({ searchParams }: { searchParams: SearchParams }) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await adminData.auditLogs(), preview);
  return (
    <Panel>
      <PanelHeading
        title="Recent administrative activity"
        description="Who changed what, most recently first."
        action={
          <Link
            href="/admin/audit-logs"
            className="inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
          >
            View all
            <ChevronRight className="size-3.5" />
          </Link>
        }
      />
      <QueryView
        query={query}
        loading={<SkeletonRows rows={4} />}
        unavailable={
          <UnavailableState
            inset
            title="No activity to show."
            description="The audit log is read from the operational database, and the read did not happen."
            reason={query.state === "unavailable" ? query.reason : ""}
          />
        }
        empty={
          <div className="rounded-card bg-surface-2 px-5 py-10 text-center">
            <h3 className="text-subsection text-ink">
              No administrative activity recorded.
            </h3>
            <p className="mx-auto mt-2.5 max-w-[52ch] text-base leading-relaxed text-body">
              Every sensitive action writes an audit entry before it takes
              effect. An empty log here means nothing has been changed yet.
            </p>
          </div>
        }
      >
        {(page) => (
          <ul className="flex flex-col divide-y divide-[var(--color-line)]">
            {page.items.slice(0, 6).map((entry) => (
              <li key={entry.id} className="flex items-start gap-3 py-3">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-pill bg-violet" />
                <div className="min-w-0">
                  <p className="text-base text-ink">
                    <span className="font-medium">{entry.actorName}</span>{" "}
                    {entry.action.toLowerCase()}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">
                    {entry.targetLabel ?? entry.targetId}
                  </p>
                </div>
                <span className="ml-auto shrink-0 text-sm tabular-nums text-muted">
                  {formatDateTime(entry.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </Panel>
  );
}

/* ------------------------------------------------------- needs attention */

/** The rows of a content read, or null when the read did not succeed. */
function rowsOf<T>(query: Query<T[]>): T[] | null {
  if (query.state === "ready") return query.data;
  if (query.state === "empty") return [];
  return null;
}

async function NeedsAttention() {
  const [operational, showcase, testimonials, brands] = await Promise.all([
    adminData.attention(),
    showcaseRecords(),
    testimonialRecords(),
    brandLogoRecords(),
  ]);
  const items: AttentionItem[] =
    operational.state === "ready" ? [...operational.data] : [];

  const unreadable = [showcase, testimonials, brands].filter(
    (query) => query.state === "error",
  ).length;
  if (unreadable > 0) {
    items.push({
      id: "content-unreadable",
      title: "The content inventory could not be read",
      detail:
        "The governance checks below are therefore incomplete. The content pages show the reason.",
      severity: "medium",
      href: "/admin/showcase",
      cta: "Open content",
    });
  }

  const quotes = rowsOf(testimonials);
  if (quotes) {
    const liveUnverified = quotes.filter(
      (entry) =>
        entry.published && !(entry.verifiedGenuine && entry.authorisedByAuthor),
    );
    if (liveUnverified.length > 0) {
      items.push({
        id: "testimonial-governance",
        title: `${liveUnverified.length} ${liveUnverified.length === 1 ? "testimonial is" : "testimonials are"} live without verification`,
        detail:
          "Published as customer feedback but not confirmed as genuine or authorised by the person quoted. This is a live claim about a real person.",
        severity: "high",
        href: "/admin/testimonials",
        cta: "Review testimonials",
      });
    }
  }

  const clips = rowsOf(showcase);
  if (clips) {
    const uncleared = clips.filter((clip) => clip.published && !clip.rightsCleared);
    if (uncleared.length > 0) {
      items.push({
        id: "showcase-rights",
        title: `${uncleared.length} published showcase ${uncleared.length === 1 ? "clip has" : "clips have"} no rights clearance`,
        detail:
          "Marked as published, but the licence for the footage has not been recorded. Tracked in docs/ASSET_REGISTER.md.",
        severity: "high",
        href: "/admin/showcase",
        cta: "Review showcase",
      });
    }
  }

  const logos = rowsOf(brands);
  if (logos) {
    const unlicensed = logos.filter(
      (brand) => !(brand.relationshipVerified && brand.assetLicensed),
    );
    if (unlicensed.length > 0) {
      items.push({
        id: "brand-governance",
        title: `${unlicensed.length} brand ${unlicensed.length === 1 ? "name is" : "names are"} unverified`,
        detail:
          "Relationship and wordmark licence not confirmed. They stay unpublished until both are, so no endorsement is claimed.",
        severity: "medium",
        href: "/admin/brand-logos",
        cta: "Review brand logos",
      });
    }
  }

  return (
    <Panel>
      <PanelHeading
        title="Needs attention"
        description="Open operational problems and governance questions, counted from the records at the moment this page was requested."
        action={
          items.length > 0 ? (
            <StatusPill tone="warning">{items.length} open</StatusPill>
          ) : (
            <StatusPill tone="success">Nothing open</StatusPill>
          )
        }
      />
      {items.length === 0 ? (
        <div className="rounded-card bg-surface-2 px-5 py-10 text-center">
          <h3 className="text-subsection text-ink">
            Nothing needs a decision right now.
          </h3>
          <p className="mx-auto mt-2.5 max-w-[52ch] text-base leading-relaxed text-body">
            No failed work, no unread messages, and nothing published that has
            not been verified and licensed.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-tile bg-white p-4 sm:flex-row sm:items-center"
            >
              <span
                className={
                  item.severity === "high"
                    ? "flex size-9 shrink-0 items-center justify-center rounded-pill bg-error-soft text-error"
                    : "flex size-9 shrink-0 items-center justify-center rounded-pill bg-warning-soft text-warning-ink"
                }
              >
                {item.severity === "high" ? (
                  <ShieldAlert className="size-[1.125rem]" />
                ) : (
                  <Alert className="size-[1.125rem]" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-medium text-ink">{item.title}</p>
                <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-body">
                  {item.detail}
                </p>
              </div>
              <Link
                href={item.href}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-control border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:bg-surface-2"
              >
                {item.cta}
                <ChevronRight className="size-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* -------------------------------------------------------- service status */

function ServiceStatus() {
  const services = Object.entries(adminBackendStatus().services);

  return (
    <Panel>
      <PanelHeading
        title="System status"
        description="What is connected to this panel. Read from the application configuration, not from a health check."
      />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {services.map(([key, service]) => (
          <li
            key={key}
            className="flex items-center gap-3 rounded-tile bg-white p-3.5"
          >
            <span
              className={
                service.connected
                  ? "flex size-8 shrink-0 items-center justify-center rounded-pill bg-success-soft text-success-ink"
                  : "flex size-8 shrink-0 items-center justify-center rounded-pill bg-surface-2 text-muted"
              }
            >
              <span
                aria-hidden="true"
                className={
                  service.connected
                    ? "size-2 rounded-pill bg-success"
                    : "size-2 rounded-pill bg-muted"
                }
              />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink">{service.name}</p>
              <p className="text-xs text-muted">
                {"readOnly" in service && service.readOnly
                  ? "Read only — no database to write to"
                  : service.connected
                    ? "Connected"
                    : "Not connected"}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-body">
        <Alert className="mt-0.5 size-3.5 shrink-0 text-muted" />
        <span>
          A service shown as connected is configured, which is not the same as
          reachable: this panel does not call the provider to find out. The
          lists and figures on these pages are the real test, because they are
          read from the database on every request.
        </span>
      </p>
    </Panel>
  );
}

/* ---------------------------------------------------------- investigation */

const INVESTIGATION = [
  {
    href: "/admin/users",
    icon: <User className="size-[1.125rem]" />,
    title: "Customers",
    detail: "Who has an account, what they hold and what they have run.",
  },
  {
    href: "/admin/payments",
    icon: <Wallet className="size-[1.125rem]" />,
    title: "Payments",
    detail: "Provider payment records, matched against our own.",
  },
  {
    href: "/admin/generations",
    icon: <Layers className="size-[1.125rem]" />,
    title: "Generations",
    detail: "Every job sent to the provider, with its cost and outcome.",
  },
  {
    href: "/admin/analytics",
    icon: <Chart className="size-[1.125rem]" />,
    title: "Analytics",
    detail: "Revenue, cost and reliability over time.",
  },
  {
    href: "/admin/jobs",
    icon: <Receipt className="size-[1.125rem]" />,
    title: "Background jobs",
    detail: "The queue, its retries and its dead-letter pile.",
  },
  {
    href: "/admin/audit-logs",
    icon: <Scroll className="size-[1.125rem]" />,
    title: "Audit logs",
    detail: `Who did what. ${SENSITIVE_PERMISSIONS.length} sensitive actions are recorded.`,
  },
];

function InvestigationLinks() {
  return (
    <section>
      <h2 className="text-lg font-semibold text-ink">Where to look next</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {INVESTIGATION.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex flex-col rounded-tile bg-surface p-5 transition-colors duration-150"
          >
            <span className="flex size-9 items-center justify-center rounded-control bg-violet-light text-violet">
              {item.icon}
            </span>
            <span className="mt-4 flex items-center gap-1 text-base font-semibold text-ink">
              {item.title}
              <ChevronRight className="size-4 text-muted transition-transform duration-150 group:translate-x-0.5" />
            </span>
            <span className="mt-1 text-sm leading-relaxed text-body">
              {item.detail}
            </span>
          </Link>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Timestamp
          value={null}
          label="Operational figures are read each time this page is requested"
        />
        <Suspense fallback={null}>
          <InventorySummary />
        </Suspense>
        <span className="inline-flex items-center gap-1.5 text-sm text-muted">
          <Quote className="size-3.5 shrink-0" />
          Metric sources: {Object.keys(METRIC_SOURCE).length} record sets
        </span>
      </div>
    </section>
  );
}

async function InventorySummary() {
  const [showcase, testimonials, brands] = await Promise.all([
    showcaseRecords(),
    testimonialRecords(),
    brandLogoRecords(),
  ]);
  const count = (query: Query<unknown[]>) =>
    query.state === "ready" ? query.data.length : null;
  const clips = count(showcase);
  const quotes = count(testimonials);
  const logos = count(brands);
  if (clips === null || quotes === null || logos === null) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <Clip className="size-3.5 shrink-0" />
      Content inventory: {quotes} testimonials, {clips} clips, {logos} brands
    </span>
  );
}
