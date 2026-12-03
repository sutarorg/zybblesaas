"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { adminActions } from "@/lib/admin/actions";
import {
  ACCOUNT_STATUS_META,
  type AdminCreditTransaction,
  type AdminNote,
  type AdminPayment,
  type AdminUserDetail,
  type Query,
} from "@/lib/admin/types";
import {
  formatCredits,
  formatDateTime,
  formatUsd,
} from "@/lib/dashboard/format";
import { ConfirmAction } from "./ConfirmAction";
import {
  KeyList,
  KeyRow,
  StatusPill,
  TableEmptyState,
  type PillTone,
} from "./Primitives";
import { DataTable, type DataTableColumn } from "./DataTable";
import {
  Panel,
  PanelHeading,
  Skeleton,
  SkeletonRows,
  UnavailableState,
} from "@/components/dashboard/Primitives";
import {
  Alert,
  Clock,
  Plus,
  Refresh,
  ShieldAlert,
  User,
  Wallet,
} from "@/components/ui/Icons";

type PendingAction = "suspend" | "reactivate" | "grant" | "adjust" | "note";

/**
 * One customer, seen from the operator's side.
 *
 * The panels are ordered by the questions a support conversation actually
 * raises: who is this, what do they hold, what have they bought, what have
 * they run, and what has that cost us. Actions sit at the end rather than
 * the top, because changing an account should come after reading it.
 *
 * Every action here is destructive in the sense that matters: it writes an
 * audit entry with the operator's name on it and changes a customer's
 * access or money. All four therefore open `ConfirmAction`, which demands a
 * written reason and shows the change as a diff before it is applied. There
 * is no one-click suspend and no un-reasoned credit grant anywhere in this
 * interface.
 */
export function UserDetailPanels({
  userId,
  user,
  ledger,
  purchases,
  notes,
}: {
  userId: string;
  user: Query<AdminUserDetail>;
  ledger: Query<AdminCreditTransaction[]>;
  purchases: Query<AdminPayment[]>;
  notes: Query<AdminNote[]>;
}) {
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [result, setResult] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const data = user.state === "ready" ? user.data : null;
  const suspended = data?.status === "suspended";

  const run = async (
    action: () => Promise<{
      status: string;
      message?: string;
    }>,
  ) => {
    const outcome = await action();
    if (outcome.status === "ok") {
      setPending(null);
      setResult(null);
      return;
    }
    setResult({
      tone: outcome.status === "unavailable" ? "warning" : "error",
      message:
        outcome.message ??
        "That did not go through. Nothing was changed and no audit entry was written.",
    });
  };

  return (
    <>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <ProfilePanel user={user} userId={userId} />
          <LedgerPanel ledger={ledger} />
          <PurchasesPanel purchases={purchases} />
          <NotesPanel notes={notes} onAdd={() => setPending("note")} />
        </div>

        <div className="flex flex-col gap-5 xl:sticky xl:top-24 xl:self-start">
          <BalancePanel user={user} />

          <Panel tone="danger">
            <PanelHeading
              title="Administrative actions"
              description="Every action here is recorded against your name with the reason you give."
            />

            <ul className="flex flex-col gap-2.5">
              <ActionButton
                tone={suspended ? "default" : "destructive"}
                icon={suspended ? <Refresh className="size-4" /> : <ShieldAlert className="size-4" />}
                title={suspended ? "Reactivate account" : "Suspend account"}
                detail={
                  suspended
                    ? "Restores sign-in and processing. Credits are unchanged."
                    : "Blocks sign-in and processing until reactivated. Credits are preserved."
                }
                onClick={() => setPending(suspended ? "reactivate" : "suspend")}
              />
              <ActionButton
                tone="default"
                icon={<Plus className="size-4" />}
                title="Grant promotional credits"
                detail="Adds credits outside a purchase, recorded separately from revenue."
                onClick={() => setPending("grant")}
              />
              <ActionButton
                tone="default"
                icon={<Wallet className="size-4" />}
                title="Adjust credit balance"
                detail="Corrects a balance. Posts an immutable ledger transaction."
                onClick={() => setPending("adjust")}
              />
              <ActionButton
                tone="default"
                icon={<User className="size-4" />}
                title="Add an administrative note"
                detail="Visible to other administrators. Not shown to the customer."
                onClick={() => setPending("note")}
              />
            </ul>

            {result ? (
              <p
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-card border border-warning/40 bg-warning-soft p-3.5 text-sm leading-relaxed text-ink"
              >
                <Alert className="mt-0.5 size-3.5 shrink-0 text-warning-ink" />
                {result.message}
              </p>
            ) : null}
          </Panel>

          <GovernancePanel user={data} />
        </div>
      </div>

      <ConfirmAction
        open={pending === "suspend"}
        tone="destructive"
        title="Suspend this account?"
        intro={
          <>
            <strong className="font-medium text-ink">
              {data?.email ?? "This customer"}
            </strong>{" "}
            will be unable to sign in or start any processing until the account
            is reactivated.
          </>
        }
        consequences={[
          "Sign-in is blocked immediately.",
          "Any generation already running is left to finish.",
          "Credits on the account are preserved, not forfeited.",
          "Existing download links keep working.",
          "The customer is not automatically told.",
        ]}
        changes={
          data
            ? [
                {
                  label: "Account status",
                  from: ACCOUNT_STATUS_META[data.status].label,
                  to: "Suspended",
                },
              ]
            : undefined
        }
        typedPhrase="SUSPEND"
        confirmLabel="Suspend account"
        reasonLabel="Reason for suspension"
        onCancel={() => {
          setPending(null);
          setResult(null);
        }}
        onConfirm={(reason) => run(() => adminActions.suspendUser(userId, reason))}
        result={result}
      />

      <ConfirmAction
        open={pending === "reactivate"}
        title="Reactivate this account?"
        intro={
          <>
            <strong className="font-medium text-ink">
              {data?.email ?? "This customer"}
            </strong>{" "}
            will be able to sign in and start processing again immediately.
          </>
        }
        consequences={[
          "Sign-in and processing are restored.",
          "Credits are unchanged by this action.",
          "If the account was suspended for abuse, reactivating removes that block.",
        ]}
        changes={
          data
            ? [
                {
                  label: "Account status",
                  from: ACCOUNT_STATUS_META[data.status].label,
                  to: "Active",
                },
              ]
            : undefined
        }
        typedPhrase={null}
        confirmLabel="Reactivate account"
        reasonLabel="Reason for reactivation"
        onCancel={() => {
          setPending(null);
          setResult(null);
        }}
        onConfirm={(reason) => run(() => adminActions.reactivateUser(userId, reason))}
        result={result}
      />

      <CreditActionDialog
        open={pending === "grant" || pending === "adjust"}
        mode={pending === "grant" ? "grant" : "adjust"}
        currentBalance={data?.availableCredits ?? null}
        onCancel={() => {
          setPending(null);
          setResult(null);
        }}
        onConfirm={(amount, reason) =>
          run(() =>
            pending === "grant"
              ? adminActions.grantCredits(userId, amount, reason)
              : adminActions.adjustCredits(userId, amount, reason),
          )
        }
        result={result}
      />

      <ConfirmAction
        open={pending === "note"}
        title="Add an administrative note"
        intro="Notes are visible to every administrator with access to this customer. They are never shown to the customer."
        consequences={[
          "The note is stored permanently and cannot be deleted through this interface.",
          "It is recorded in the audit log against your name.",
        ]}
        typedPhrase={null}
        confirmLabel="Save note"
        reasonLabel="Note"
        reasonHint="What should the next administrator know? Stored verbatim."
        onCancel={() => {
          setPending(null);
          setResult(null);
        }}
        onConfirm={(reason) => run(() => adminActions.addNote(userId, reason))}
        result={result}
      />
    </>
  );
}

/* ---------------------------------------------------------------- actions */

function ActionButton({
  tone,
  icon,
  title,
  detail,
  onClick,
}: {
  tone: "default" | "destructive";
  icon: ReactNode;
  title: string;
  detail: string;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex w-full items-start gap-3 rounded-control border p-3.5 text-left transition-colors duration-150",
          tone === "destructive"
            ? "border-error/30 bg-error-soft/50 hover:border-error/50 hover:bg-error-soft"
            : "border-line bg-white hover:border-line-strong hover:bg-surface",
        )}
      >
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-pill",
            tone === "destructive"
              ? "bg-white text-error"
              : "bg-violet-light text-violet",
          )}
        >
          {icon}
        </span>
        <span className="min-w-0">
          <span className="block text-base font-medium text-ink">{title}</span>
          <span className="mt-0.5 block text-sm leading-relaxed text-body">
            {detail}
          </span>
        </span>
      </button>
    </li>
  );
}

/* -------------------------------------------------------- credit movement */

function CreditActionDialog({
  open,
  mode,
  currentBalance,
  onCancel,
  onConfirm,
  result,
}: {
  open: boolean;
  mode: "grant" | "adjust";
  currentBalance: number | null;
  onCancel: () => void;
  /** Receives both the amount typed here and the reason the dialog collects. */
  onConfirm: (amount: number, reason: string) => void | Promise<void>;
  result?: { tone: "warning" | "error"; message: string } | null;
}) {
  const [amount, setAmount] = useState("");

  const parsed = Number(amount);
  const positive = mode === "grant";
  const validAmount =
    amount.trim() !== "" &&
    Number.isFinite(parsed) &&
    Number.isInteger(parsed) &&
    parsed > 0 &&
    parsed <= 10_000;

  return (
    <ConfirmAction
      open={open}
      title={
        positive ? "Grant promotional credits" : "Adjust the credit balance"
      }
      intro={
        positive
          ? "Credits granted outside a purchase. They are recorded as a promotional grant so they can be told apart from revenue in every report."
          : "A correction to a balance. The correction posts an immutable ledger transaction — it does not edit the number in place."
      }
      consequences={
        positive
          ? [
              "The customer's available balance increases immediately.",
              "The grant is recorded with your name and your reason.",
              "Promotional grants are excluded from revenue reporting.",
            ]
          : [
              "The change posts as an immutable ledger transaction.",
              "Existing transactions are never altered or deleted.",
              "The previous balance is preserved in the transaction record.",
            ]
      }
      changes={
        currentBalance !== null && validAmount
          ? [
              {
                label: "Available credits",
                from: formatCredits(currentBalance),
                to: formatCredits(
                  positive ? currentBalance + parsed : currentBalance - parsed,
                ),
              },
            ]
          : undefined
      }
      fields={
        <div>
          <label
            htmlFor="credit-amount"
            className="block text-base font-medium text-ink"
          >
            {positive ? "Credits to grant" : "Credits to remove"}
          </label>
          <p className="mt-0.5 text-sm leading-relaxed text-body">
            A whole number between 1 and 10,000. The change cannot take a
            balance below zero — the ledger rejects it rather than silently
            allowing a negative balance.
          </p>
          <input
            id="credit-amount"
            type="number"
            inputMode="numeric"
            min={1}
            max={10000}
            step={1}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-invalid={amount.trim() !== "" && !validAmount ? true : undefined}
            placeholder="0"
            className={cn(
              "mt-2 h-11 w-40 rounded-control border bg-white px-3.5 text-base tabular-nums text-ink transition-colors duration-150",
              "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
              amount.trim() !== "" && !validAmount
                ? "border-error"
                : "border-line hover:border-line-strong",
            )}
          />
          {amount.trim() !== "" && !validAmount ? (
            <p role="alert" className="mt-1.5 text-sm text-error-ink">
              Enter a whole number of credits between 1 and 10,000.
            </p>
          ) : null}
        </div>
      }
      fieldsValid={validAmount}
      typedPhrase={null}
      confirmLabel={positive ? "Grant credits" : "Post adjustment"}
      reasonLabel={
        positive ? "Reason for the grant" : "Reason for the adjustment"
      }
      onCancel={() => {
        setAmount("");
        onCancel();
      }}
      onConfirm={(reason) => {
        void onConfirm(parsed, reason);
        setAmount("");
      }}
      result={result}
    />
  );
}

/* ----------------------------------------------------------------- panels */

function ProfilePanel({
  user,
  userId,
}: {
  user: Query<AdminUserDetail>;
  userId: string;
}) {
  const data = user.state === "ready" ? user.data : null;

  return (
    <Panel>
      <PanelHeading
        title="Profile"
        description="Identity and standing as the authentication system records them."
      />

      {user.state === "loading" ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-4 w-40" />
        </div>
      ) : data ? (
        <>
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-pill bg-violet-light text-violet">
              <User className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-medium text-ink">
                {data.email}
              </p>
              <p className="truncate text-sm text-muted">
                {data.fullName ?? "No name on file"}
              </p>
            </div>
            <span className="ml-auto shrink-0">
              <StatusPill tone={ACCOUNT_STATUS_META[data.status].tone as PillTone}>
                {ACCOUNT_STATUS_META[data.status].label}
              </StatusPill>
            </span>
          </div>

          <KeyList className="mt-5">
            <KeyRow label="User ID" value={userId} mono />
            <KeyRow label="Registered" value={formatDateTime(data.registeredAt)} />
            <KeyRow
              label="Last seen"
              value={data.lastSeenAt ? formatDateTime(data.lastSeenAt) : "Never"}
            />
            <KeyRow
              label="Email verified"
              value={data.emailConfirmed ? "Yes" : "Not yet"}
            />
            <KeyRow label="Generations run" value={data.generationCount.toLocaleString()} />
          </KeyList>
        </>
      ) : (
        <UnavailableState
          title="No customer record to show."
          description="This panel reads from the authentication and database services, which are not connected in this build."
          reason={user.state === "unavailable" ? user.reason : "No record."}
        />
      )}
    </Panel>
  );
}

function BalancePanel({ user }: { user: Query<AdminUserDetail> }) {
  const data = user.state === "ready" ? user.data : null;

  return (
    <Panel>
      <PanelHeading
        title="Credit position"
        description="What the customer holds, and what serving them has cost."
      />
      <KeyList>
        <KeyRow
          label="Available credits"
          value={data ? formatCredits(data.availableCredits) : "—"}
        />
        <KeyRow
          label="Reserved credits"
          value={data ? formatCredits(data.reservedCredits) : "—"}
        />
        <KeyRow
          label="Provider expenditure"
          value={data ? formatUsd(data.providerCostUsd) : "—"}
        />
      </KeyList>
      <p className="mt-4 text-sm leading-relaxed text-body">
        Provider expenditure is the confirmed ClipSDK cost attributed to this
        customer&apos;s jobs, not an estimate and not a price charged to them.
        It is what those jobs cost Zybble to run.
      </p>
    </Panel>
  );
}

function GovernancePanel({ user }: { user: AdminUserDetail | null }) {
  return (
    <Panel>
      <PanelHeading
        title="Access"
        description="What this account is currently permitted to do."
      />
      <p className="rounded-card bg-surface p-4 text-base leading-relaxed text-body">
        {user?.accessSummary ??
          "Customers hold no administrative permissions. A person reaches this panel only through a role granted on an existing account — there is no public administrator sign-up, and no way to request one from the product."}
      </p>
    </Panel>
  );
}

/* ------------------------------------------------------------- ledger panel */

const LEDGER_COLUMNS: DataTableColumn<AdminCreditTransaction>[] = [
  {
    key: "when",
    header: "When",
    primary: true,
    render: (row) => (
      <span>
        <span className="block">{formatDateTime(row.createdAt)}</span>
        <span className="block text-sm text-muted">{row.description}</span>
      </span>
    ),
  },
  {
    key: "kind",
    header: "Type",
    render: (row) => <StatusPill tone="neutral">{row.kind}</StatusPill>,
    secondary: true,
  },
  {
    key: "amount",
    header: "Change",
    align: "right",
    render: (row) => (
      <span
        className={cn(
          "font-medium",
          row.amount >= 0 ? "text-success-ink" : "text-ink",
        )}
      >
        {row.amount >= 0 ? "+" : "−"}
        {formatCredits(Math.abs(row.amount))}
      </span>
    ),
  },
  {
    key: "balance",
    header: "Balance after",
    align: "right",
    render: (row) => formatCredits(row.balanceAfter),
  },
  {
    key: "actor",
    header: "By",
    secondary: true,
    render: (row) =>
      row.actorName ? (
        <span>
          <span className="block">{row.actorName}</span>
          <span className="block text-sm text-muted">{row.reason}</span>
        </span>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
];

function LedgerPanel({ ledger }: { ledger: Query<AdminCreditTransaction[]> }) {
  return (
    <Panel padded={false}>
      <div className="p-5 sm:p-6">
        <PanelHeading
          title="Credit ledger"
          description="Every movement on this account, newest first. Entries are immutable."
          action={
            <Link
              href="/admin/transactions"
              className="inline-flex min-h-6 items-center text-sm font-medium text-violet hover:text-violet-hover"
            >
              Full ledger
            </Link>
          }
        />
      </div>

      <div className="border-t border-line">
        {ledger.state === "loading" ? (
          <div className="p-5">
            <SkeletonRows rows={3} />
          </div>
        ) : ledger.state === "ready" ? (
          <DataTable
            caption="Credit transactions for this customer"
            columns={LEDGER_COLUMNS}
            rows={ledger.data}
            rowKey={(row) => row.id}
            empty={
              <TableEmptyState
                title="No credit activity on this account."
                description="Purchases, reservations, settlements and adjustments all post here."
              />
            }
            noResults={
              <TableEmptyState
                title="No credit activity on this account."
                description="Nothing has been recorded against this customer yet."
              />
            }
          />
        ) : (
          <UnavailableState
            title="No ledger to show."
            description="The credit ledger lives in the operational database, which is not connected in this build."
            reason={
              ledger.state === "unavailable" ? ledger.reason : "No record."
            }
          />
        )}
      </div>
    </Panel>
  );
}

/* ----------------------------------------------------------- purchases */

const PURCHASE_COLUMNS: DataTableColumn<AdminPayment>[] = [
  {
    key: "when",
    header: "Purchased",
    primary: true,
    render: (row) => formatDateTime(row.createdAt),
  },
  {
    key: "pack",
    header: "Package",
    render: (row) => row.packName,
  },
  {
    key: "reference",
    header: "Checkout reference",
    secondary: true,
    render: (row) => (
      <span className="font-mono text-sm text-body">{row.checkoutReference}</span>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    render: (row) => `${formatUsd(row.amountUsd)} ${row.currency}`,
  },
  {
    key: "status",
    header: "Payment state",
    render: (row) => (
      <StatusPill
        tone={
          row.status === "succeeded"
            ? "success"
            : row.status === "failed"
              ? "error"
              : row.status === "refunded"
                ? "warning"
                : "neutral"
        }
      >
        {row.status}
      </StatusPill>
    ),
    secondary: true,
  },
];

function PurchasesPanel({ purchases }: { purchases: Query<AdminPayment[]> }) {
  return (
    <Panel padded={false}>
      <div className="p-5 sm:p-6">
        <PanelHeading
          title="Purchase history"
          description="Payment records from Dodo Payments, matched to this account."
        />
      </div>

      <div className="border-t border-line">
        {purchases.state === "loading" ? (
          <div className="p-5">
            <SkeletonRows rows={3} />
          </div>
        ) : purchases.state === "ready" ? (
          <DataTable
            caption="Purchases for this customer"
            columns={PURCHASE_COLUMNS}
            rows={purchases.data}
            rowKey={(row) => row.id}
            empty={
              <TableEmptyState
                title="No purchases on this account."
                description="Credit packs bought by this customer appear here with the provider's own payment identifier."
              />
            }
            noResults={
              <TableEmptyState
                title="No purchases on this account."
                description="Nothing has been recorded against this customer yet."
              />
            }
          />
        ) : (
          <UnavailableState
            title="No purchase records to show."
            description="Payment records come from Dodo Payments, which is not connected in this build."
            reason={
              purchases.state === "unavailable"
                ? purchases.reason
                : "No record."
            }
          />
        )}
      </div>
    </Panel>
  );
}

/* ---------------------------------------------------------------- notes */

function NotesPanel({
  notes,
  onAdd,
}: {
  notes: Query<AdminNote[]>;
  onAdd: () => void;
}) {
  return (
    <Panel>
      <PanelHeading
        title="Administrative notes"
        description="Visible to administrators only. Never shown to the customer."
        action={
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-9 items-center gap-1.5 rounded-pill border border-line bg-white px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface"
          >
            <Plus className="size-3.5" />
            Add note
          </button>
        }
      />

      {notes.state === "loading" ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-16 w-full rounded-card" />
          <Skeleton className="h-16 w-full rounded-card" />
        </div>
      ) : notes.state === "ready" && notes.data.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {notes.data.map((note) => (
            <li key={note.id} className="rounded-card border border-line p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-ink">
                  {note.authorName}
                </span>
                <span className="text-xs text-muted">{note.authorRole}</span>
                <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted">
                  <Clock className="size-3" />
                  {formatDateTime(note.createdAt)}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed text-body">
                {note.body}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-card bg-surface px-5 py-10 text-center">
          <h3 className="text-subsection text-ink">No notes yet.</h3>
          <p className="mx-auto mt-2.5 max-w-[48ch] text-base leading-relaxed text-body">
            Notes are how one administrator hands context to the next. An
            empty list here means nobody has recorded anything about this
            customer.
          </p>
        </div>
      )}
    </Panel>
  );
}
