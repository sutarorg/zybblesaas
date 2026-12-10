import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { adminData, applyPreview, previewFrom } from "@/lib/admin/data";
import { SECRET_KEYS, SETTINGS_GROUPS } from "@/lib/admin/settings";
import type { AdminSetting, SettingsSnapshot } from "@/lib/admin/types";
import { DataNotice, KeyList, StatusPill } from "@/components/admin/Primitives";
import { ConfirmActionClient } from "@/components/admin/SettingsEditor";
import {
  PageHeader,
  Panel,
  PanelHeading,
  Skeleton,
  UnavailableState,
} from "@/components/dashboard/Primitives";
import { QueryView } from "@/components/dashboard/QueryView";
import { Lock, ShieldCheck, ShieldAlert } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Settings" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type PageProps = { searchParams: SearchParams };

export default function AdminSettingsPage({ searchParams }: PageProps) {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Application configuration, and an inventory of the secrets this panel deliberately never shows."
        action={
          <Link
            href="/admin/roles"
            className="inline-flex h-11 items-center justify-center rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover"
          >
            Admin Roles
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-40 w-full rounded-panel" />}>
        <SettingsBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SettingsBody({ searchParams }: { searchParams: SearchParams }) {
  const preview = await previewFrom(searchParams);
  const query = applyPreview(await adminData.settings(), preview);
  return (
    <div className="flex flex-col gap-6">
      <QueryView
        query={query}
        loading={<Skeleton className="h-40 w-full rounded-panel" />}
        empty={<></>}
        unavailable={
          <UnavailableState
            inset
            title="No settings to show."
            description="These values are read from the operational database, and the read did not happen."
            reason={query.state === "unavailable" ? query.reason : ""}
          />
        }
      >
        {(snapshot) => <SettingsPanels snapshot={snapshot} />}
      </QueryView>

      {/* ---- secrets ---- */}
      <Panel>
        <PanelHeading
          title="Secrets this panel never shows"
          description={`${SECRET_KEYS.length} credentials are held. None of them is fetched into this interface.`}
          action={<StatusPill tone="warning">Never rendered</StatusPill>}
        />
        <div className="mb-5 flex items-start gap-2.5 rounded-tile bg-white p-4">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted" />
          <p className="text-sm leading-relaxed text-body">
            <strong className="font-medium text-ink">
              Not masked — absent.
            </strong>{" "}
            A masked value such as{" "}
            <span className="font-mono text-ink">sk_live_••••4f2a</span> is
            still a disclosure: it confirms the secret exists, reveals its
            prefix and narrows the search space. Nothing below is fetched,
            typed or partially displayed anywhere in this application, and the
            API keeps them out of its response payloads entirely — a value
            that reaches the browser is compromised whether or not a component
            renders it.
          </p>
        </div>
        <KeyList>
          {SECRET_KEYS.map((secret) => (
            <div key={secret.key} className="flex flex-col gap-1 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <Lock className="size-3.5 shrink-0 text-muted" />
                <p className="text-base font-medium text-ink">{secret.label}</p>
                <span className="font-mono text-xs text-muted">{secret.key}</span>
              </div>
              <p className="pl-6 text-sm leading-relaxed text-body">
                <strong className="font-medium text-ink">If leaked:</strong>{" "}
                {secret.what}
              </p>
              <p className="pl-6 text-sm text-muted">{secret.where}</p>
            </div>
          ))}
        </KeyList>
        <div className="mt-5 rounded-card bg-white p-4">
          <p className="flex items-start gap-2 text-sm leading-relaxed text-body">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-success-ink" />
            <span>
              <strong className="font-medium text-ink">
                No secrets in client code either.
              </strong>{" "}
              Every value above belongs in a server environment variable. The
              browser receives only the public Supabase URL and anon key,
              which are designed to be public and are constrained by
              row-level security.
            </span>
          </p>
        </div>
      </Panel>
    </div>
  );
}

function SettingsPanels({ snapshot }: { snapshot: SettingsSnapshot }) {
  const values = new Map<string, AdminSetting>(
    snapshot.settings.map((setting) => [setting.key, setting]),
  );
  return (
    <>
      {!snapshot.stored ? (
        <DataNotice>
          <strong className="font-medium">
            The stored values could not be read.
          </strong>{" "}
          <span className="text-body">
            The settings table is missing or unreadable — usually because
            migration 0021 has not been applied to this database. The values
            below are the shipped defaults, which is what the application is
            using right now, and nothing can be saved until the table exists.
          </span>
        </DataNotice>
      ) : null}
      {SETTINGS_GROUPS.map((group) => (
        <Panel key={group.id}>
          <PanelHeading title={group.title} description={group.description} />
          <ul className="flex flex-col divide-y divide-[var(--color-line)]">
            {group.settings.map((definition) => {
              const live = values.get(definition.key);
              return (
                <li
                  key={definition.key}
                  className="flex flex-col gap-3 py-4 lg:flex-row lg:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-medium text-ink">
                        {definition.label}
                      </p>
                      {!definition.editable ? (
                        <StatusPill tone="neutral">Fixed</StatusPill>
                      ) : null}
                    </div>
                    <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-body">
                      {definition.description}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted">
                      {definition.key}
                    </p>
                    {definition.origin ? (
                      <p className="mt-0.5 text-xs text-muted">
                        Source: {definition.origin}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="min-w-[8rem] rounded-control bg-white px-3 py-2 text-right text-base font-medium tabular-nums text-ink">
                      {live ? live.value : "—"}
                    </span>
                    {definition.editable ? (
                      <ConfirmActionClient
                        setting={definition}
                        current={live?.value ?? "—"}
                        disabled={!snapshot.stored}
                      />
                    ) : (
                      <span className="text-sm text-muted">Not editable</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      ))}
    </>
  );
}
