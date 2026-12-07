import Link from "next/link";
import { Suspense } from "react";
import { BRANDS } from "@/content/brands";
import { SAMPLE_CLIPS } from "@/content/clips";
import { TESTIMONIALS } from "@/content/testimonials";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { adminBackendStatus } from "@/lib/dashboard/capabilities.server";
import { BUSINESS_METRICS, MARGIN_CAVEAT, METRIC_SOURCE } from "@/lib/admin/metrics";
import { SENSITIVE_PERMISSIONS } from "@/lib/admin/permissions";
import {
  DataNotice,
  MetricGroupPanel,
  StatusPill,
  Timestamp,
} from "@/components/admin/Primitives";
import {
  PageHeader,
  Panel,
  PanelHeading,
  SkeletonRows,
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

/**
 * Administration overview.
 *
 * Ordered the way an operator reads it: **status, then context, then
 * investigation**. What needs a decision sits at the top; the business
 * numbers sit beneath it; the routes into the detail pages sit below those.
 * A grid of equal-weight cards answers none of those questions in order.
 *
 * The "needs attention" panel is computed from the real content inventory,
 * so the gaps it lists are genuine gaps in this repository — not a
 * demonstration of what a gap would look like.
 */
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
        <NeedsAttention />
        <ServiceStatus />

        <section className="flex flex-col gap-6">
          <div>
            <h2 className="text-section text-ink">Business metrics</h2>
            <p className="mt-1.5 max-w-[72ch] text-base leading-relaxed text-body">
              Every figure below is computed from payment, ledger and provider
              records — and none of those records are connected in this build,
              so each figure shows a dash rather than a number. The definition
              and the source of every metric are written on its card, so what
              will appear here is unambiguous the moment the data lands.
            </p>
          </div>

          {BUSINESS_METRICS.map((group) => (
            <MetricGroupPanel key={group.id} group={group} />
          ))}

          <DataNotice>
            <strong className="font-medium">
              No figure above has been computed.
            </strong>{" "}
            <span className="text-body">
              {MARGIN_CAVEAT} Zero would claim the business earned nothing;
              a dash says the measurement is not being taken yet. Nothing on
              this page is a target, a forecast or an estimate.
            </span>
          </DataNotice>
        </section>

        <Suspense fallback={<SkeletonRows rows={4} />}>
          <RecentActivitySection searchParams={searchParams} />
        </Suspense>

        <InvestigationLinks />
      </div>
    </>
  );
}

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
                  {entry.createdAt}
                </span>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </Panel>
  );
}

/* -------------------------------------------------------- needs attention */

type AttentionItem = {
  id: string;
  title: string;
  detail: string;
  severity: "high" | "medium";
  href: string;
  cta: string;
};

/**
 * What needs a human decision today.
 *
 * Computed from the genuine state of the content inventory, so the entries
 * are real: these are the actual governance gaps sitting in this repository
 * right now. Operational exceptions would appear here too once the database
 * is connected — the section is written to hold both.
 */
function NeedsAttention() {
  const items: AttentionItem[] = [];

  const liveUnverified = TESTIMONIALS.filter(
    (entry) => entry.published && !(entry.verifiedGenuine && entry.authorisedByAuthor),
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

  const uncleared = SAMPLE_CLIPS.length;
  if (uncleared > 0) {
    items.push({
      id: "showcase-rights",
      title: `${uncleared} showcase ${uncleared === 1 ? "clip has" : "clips have"} no rights clearance`,
      detail:
        "On the public site with third-party footage whose licence has not been confirmed. Tracked in docs/ASSET_REGISTER.md.",
      severity: "high",
      href: "/admin/showcase",
      cta: "Review showcase",
    });
  }

  const unlicensed = BRANDS.filter(
    (brand) => !(brand.relationshipVerified && brand.assetLicensed),
  );
  if (unlicensed.length > 0) {
    items.push({
      id: "brand-governance",
      title: `${unlicensed.length} brand ${unlicensed.length === 1 ? "name is" : "names are"} unverified`,
      detail:
        "Relationship and wordmark licence not confirmed for any of them. They stay unpublished until both are, so no endorsement is claimed.",
      severity: "medium",
      href: "/admin/brand-logos",
      cta: "Review brand logos",
    });
  }

  return (
    <Panel>
      <PanelHeading
        title="Needs attention"
        description="Open governance questions, computed from the real state of the content inventory."
        action={
          items.length > 0 ? (
            <StatusPill tone="warning">
              {items.length} open
            </StatusPill>
          ) : (
            <StatusPill tone="success">Nothing open</StatusPill>
          )
        }
      />

      {items.length === 0 ? (
        <div className="rounded-card bg-surface-2 px-5 py-10 text-center">
          <h3 className="text-subsection text-ink">
            Every governance gate is satisfied.
          </h3>
          <p className="mx-auto mt-2.5 max-w-[52ch] text-base leading-relaxed text-body">
            Nothing is published that has not been verified and licensed.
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
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-control border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface"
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

/* --------------------------------------------------------- service status */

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
                  ? "Read only — writes are not connected"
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
          Content inventory is the one connected source. Showcase clips,
          testimonials and brand entries are read from the real files in this
          repository; editing them is not yet possible because there is no
          write path back to those files.
        </span>
      </p>
    </Panel>
  );
}

/* ------------------------------------------------------ investigation */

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
              <ChevronRight className="size-4 text-muted transition-transform duration-150 group-hover:translate-x-0.5" />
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
          label="Operational figures: not being read in this build"
        />
        <span className="inline-flex items-center gap-1.5 text-sm text-muted">
          <Clip className="size-3.5 shrink-0" />
          Content inventory: {TESTIMONIALS.length} testimonials, {SAMPLE_CLIPS.length} clips, {BRANDS.length} brands
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm text-muted">
          <Quote className="size-3.5 shrink-0" />
          Metric sources: {Object.keys(METRIC_SOURCE).length} record sets
        </span>
      </div>
    </section>
  );
}
