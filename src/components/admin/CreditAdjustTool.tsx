"use client";

import { useEffect, useState } from "react";
import { adminActions } from "@/lib/admin/actions";
import { SUPABASE_CONFIGURED } from "@/lib/dashboard/capabilities";
import type { AdminUser, Page, Query } from "@/lib/admin/types";

/**
 * What the directory search returns for one customer.
 *
 * A subset of `AdminUser`, and deliberately so: the search endpoint sends
 * only what this flow shows, and typing the result as the full record would
 * claim fields that are not in the response.
 */
type CustomerMatch = Pick<
  AdminUser,
  | "id"
  | "email"
  | "fullName"
  | "status"
  | "registeredAt"
  | "availableCredits"
  | "reservedCredits"
>;
import { formatCredits, formatDate } from "@/lib/dashboard/format";
import { ConfirmAction } from "./ConfirmAction";
import { Search, Check, Alert, User, Wallet } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

/**
 * Credit adjustment, as a three-step flow.
 *
 * Moving a customer's balance is the single most consequential routine action
 * in this panel, so it is deliberately not a one-line form. Search the
 * customer, confirm you have the right one, then state what you are changing
 * and why. Each step is a chance to notice you are in the wrong place.
 *
 * The rule the whole flow exists to protect:
 *
 *   **There is no silent balance edit.**
 *
 * Every change posts an immutable ledger transaction carrying the operator's
 * name and a written reason. The previous balance is preserved in the
 * transaction record. Nothing anywhere in this interface writes to a balance
 * column directly, because a balance that can be edited in place cannot be
 * audited afterwards.
 */
export function CreditAdjustTool() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<CustomerMatch | null>(null);
  const [mode, setMode] = useState<"grant" | "adjust">("grant");
  const [amount, setAmount] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [result, setResult] = useState<{
    tone: "success" | "warning" | "error";
    message: string;
    reference: string | null;
  } | null>(null);

  // A server lookup against the search term. The hook waits for typing to
  // pause before it asks, and the interface says what happened when the
  // answer is not a list of people.
  const users = useCustomerLookup(search);

  const results = users.state === "ready" ? users.data.items : [];
  const needle = search.trim().toLowerCase();
  const matches = needle
    ? results.filter(
        (user) =>
          user.email.toLowerCase().includes(needle) ||
          (user.fullName ?? "").toLowerCase().includes(needle),
      )
    : results;

  const parsed = Number(amount);
  const validAmount =
    amount.trim() !== "" &&
    Number.isFinite(parsed) &&
    Number.isInteger(parsed) &&
    parsed > 0 &&
    parsed <= 10_000;

  const submit = async (reason: string) => {
    if (!selected || !validAmount) return;

    // The reason the dialog collected becomes the audit record, so it
    // travels with the request rather than being written separately.
    const outcome =
      mode === "grant"
        ? await adminActions.grantCredits(selected.id, parsed, reason)
        : await adminActions.adjustCredits(selected.id, parsed, reason);

    if (outcome.status === "ok") {
      setResult({
        tone: "success",
        message: "The ledger transaction was posted and is visible in the audit log.",
        reference: "data" in outcome ? (outcome.data as { transactionId?: string })?.transactionId ?? null : null,
      });
      setDialogOpen(false);
      setAmount("");
      return;
    }

    setResult({
      tone: outcome.status === "unavailable" ? "warning" : "error",
      message: outcome.message ?? "That did not go through.",
      reference: null,
    });
    setDialogOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* ---- step 1: find the customer ---- */}
      <section>
        <div className="flex items-baseline gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-violet-light text-sm font-medium text-violet">
            1
          </span>
          <div>
            <h2 className="text-lg font-semibold text-ink">Find the customer</h2>
            <p className="mt-0.5 text-base leading-relaxed text-body">
              Search by email address or name, then select the account.
            </p>
          </div>
        </div>

        <div className="mt-3 rounded-tile bg-surface p-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setSelected(null);
              }}
              placeholder="Search by email or name"
              aria-label="Search customers"
              className="h-11 w-full rounded-control bg-white pl-9 pr-3 text-base text-ink transition-colors duration-150 placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            />
          </div>

          {users.state === "unavailable" ? (
            <div className="mt-4 rounded-card bg-surface-2 px-4 py-8 text-center">
              <span className="mx-auto flex size-10 items-center justify-center rounded-pill bg-white text-muted">
                <User className="size-4" />
              </span>
              <p className="mt-3 text-base font-medium text-ink">
                No customer directory to search.
              </p>
              <p className="mx-auto mt-1.5 max-w-[46ch] text-sm leading-relaxed text-body">
                {users.reason}
              </p>
            </div>
          ) : users.state === "error" ? (
            <div className="mt-4 rounded-card bg-error-soft px-4 py-8 text-center">
              <p className="text-base font-medium text-error-ink">
                The search did not run.
              </p>
              <p className="mx-auto mt-1.5 max-w-[46ch] text-sm leading-relaxed text-body">
                {users.message}
              </p>
            </div>
          ) : needle.length < 2 ? (
            <p className="mt-4 rounded-card bg-white p-4 text-sm leading-relaxed text-body">
              Type at least two characters of an email address or a name. A
              short fragment matches too many people to be worth a search.
            </p>
          ) : users.state === "loading" ? (
            <p className="mt-4 rounded-card bg-white p-4 text-sm leading-relaxed text-body">
              Searching…
            </p>
          ) : matches.length === 0 ? (
            <div className="mt-4 rounded-card bg-surface-2 px-4 py-8 text-center">
              <p className="text-base font-medium text-ink">
                {needle ? "No customer matches that." : "No customer accounts yet."}
              </p>
              <p className="mx-auto mt-1.5 max-w-[46ch] text-sm leading-relaxed text-body">
                {needle
                  ? "Try a different email fragment, or clear the search to see everyone."
                  : "Accounts appear here as people sign up."}
              </p>
            </div>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {matches.slice(0, 8).map((user) => {
                const active = selected?.id === user.id;
                return (
                  <li key={user.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(user)}
                      aria-pressed={active}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-control p-3.5 text-left transition-colors duration-150",
                        active
                          ? "bg-violet-light"
                          : "bg-white hover:bg-surface-2",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-pill",
                          active ? "bg-white text-violet" : "bg-surface-2 text-muted",
                        )}
                      >
                        {active ? (
                          <Check className="size-4" />
                        ) : (
                          <User className="size-4" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-medium text-ink">
                          {user.email}
                        </span>
                        <span className="block truncate text-sm text-muted">
                          {user.fullName ?? "No name on file"} · registered{" "}
                          {formatDate(user.registeredAt)}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-base font-medium tabular-nums text-ink">
                          {formatCredits(user.availableCredits)}
                        </span>
                        <span className="block text-xs text-muted">
                          available
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* ---- step 2: the change ---- */}
      <section>
        <div className="flex items-baseline gap-3">
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-pill text-sm font-medium",
              selected
                ? "bg-violet-light text-violet"
                : "bg-surface-2 text-body",
            )}
          >
            2
          </span>
          <div>
            <h2 className="text-lg font-semibold text-ink">Set the change</h2>
            <p className="mt-0.5 text-base leading-relaxed text-body">
              Choose the direction and the number of credits.
            </p>
          </div>
        </div>

        <div
          className={cn(
            "mt-3 rounded-tile bg-white p-5",
            !selected && "opacity-60",
          )}
        >
          {!selected ? (
            <p className="text-base text-body">
              Select a customer first. The change cannot be set before there is
              an account to apply it to.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-pill bg-surface px-3 py-1.5 text-sm">
                  <User className="size-3.5 text-muted" />
                  <span className="font-medium text-ink">{selected.email}</span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-pill bg-surface px-3 py-1.5 text-sm">
                  <Wallet className="size-3.5 text-muted" />
                  <span className="tabular-nums text-ink">
                    {formatCredits(selected.availableCredits)} available
                  </span>
                </span>
              </div>

              <fieldset className="mt-5">
                <legend className="text-base font-medium text-ink">Direction</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      {
                        value: "grant",
                        title: "Grant promotional credits",
                        detail: "Adds credits outside a purchase.",
                      },
                      {
                        value: "adjust",
                        title: "Adjust the balance",
                        detail: "Posts a correction to the balance.",
                      },
                    ] as const
                  ).map((option) => (
                    <label
                      key={option.value}
                      className={cn(
                        "cursor-pointer rounded-control p-3.5 transition-colors duration-150",
                        mode === option.value
                          ? "bg-violet-light"
                          : "bg-white hover:bg-surface-2",
                      )}
                    >
                      <input
                        type="radio"
                        name="credit-mode"
                        value={option.value}
                        checked={mode === option.value}
                        onChange={() => setMode(option.value)}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          "block text-base font-medium",
                          mode === option.value ? "text-violet" : "text-ink",
                        )}
                      >
                        {option.title}
                      </span>
                      <span className="mt-0.5 block text-sm text-muted">
                        {option.detail}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-5">
                <label
                  htmlFor="credit-adjust-amount"
                  className="block text-base font-medium text-ink"
                >
                  Credits to {mode === "grant" ? "grant" : "remove"}
                </label>
                <input
                  id="credit-adjust-amount"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={10000}
                  step={1}
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  aria-invalid={
                    amount.trim() !== "" && !validAmount ? true : undefined
                  }
                  placeholder="0"
                  className={cn(
                    "mt-2 h-11 w-40 rounded-control bg-white px-3.5 text-base tabular-nums text-ink transition-colors duration-150",
                    "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                    amount.trim() !== "" && !validAmount
                      ? "ring-2 ring-error/40" : undefined,
                  )}
                />
                {amount.trim() !== "" && !validAmount ? (
                  <p role="alert" className="mt-1.5 text-sm text-error-ink">
                    Enter a whole number of credits between 1 and 10,000.
                  </p>
                ) : null}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ---- step 3: confirm ---- */}
      <section>
        <div className="flex items-baseline gap-3">
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-pill text-sm font-medium",
              selected && validAmount
                ? "bg-violet-light text-violet"
                : "bg-surface-2 text-body",
            )}
          >
            3
          </span>
          <div>
            <h2 className="text-lg font-semibold text-ink">Confirm and record</h2>
            <p className="mt-0.5 text-base leading-relaxed text-body">
              The reason is mandatory and becomes part of the audit record.
            </p>
          </div>
        </div>

        <div className="mt-3 rounded-tile bg-surface p-5">
          <button
            type="button"
            disabled={!selected || !validAmount}
            onClick={() => setDialogOpen(true)}
            className="inline-flex h-11 items-center justify-center rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover disabled:pointer-events-none disabled:opacity-50"
          >
            Review and confirm
          </button>
          {!selected || !validAmount ? (
            <p className="mt-2 text-sm text-muted">
              Select a customer and enter an amount to continue.
            </p>
          ) : null}

          {result ? (
            <div
              role={result.tone === "success" ? "status" : "alert"}
              className={cn(
                "mt-5 rounded-card border p-4",
                result.tone === "success" && "border-success/30 bg-success-soft",
                result.tone === "warning" && "border-warning/40 bg-warning-soft",
                result.tone === "error" && "border-error/35 bg-error-soft",
              )}
            >
              <p className="flex items-start gap-2 text-base text-ink">
                {result.tone === "success" ? (
                  <Check className="mt-0.5 size-4 shrink-0 text-success-ink" />
                ) : (
                  <Alert
                    className={cn(
                      "mt-0.5 size-4 shrink-0",
                      result.tone === "warning" ? "text-warning-ink" : "text-error",
                    )}
                  />
                )}
                <span>
                  <strong className="font-medium">
                    {result.tone === "success"
                      ? "Recorded."
                      : result.tone === "warning"
                        ? "Nothing was changed."
                        : "That did not go through."}
                  </strong>{" "}
                  <span className="text-body">{result.message}</span>
                  {result.reference ? (
                    <span className="mt-1 block text-sm text-muted">
                      Transaction reference{" "}
                      <span className="font-mono text-body">{result.reference}</span>
                    </span>
                  ) : null}
                </span>
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <ConfirmAction
        open={dialogOpen}
        title={
          mode === "grant"
            ? "Grant promotional credits"
            : "Adjust the credit balance"
        }
        intro={
          <>
            Applying to{" "}
            <strong className="font-medium text-ink">
              {selected?.email ?? "this customer"}
            </strong>
            . This posts an immutable ledger transaction.
          </>
        }
        consequences={[
          "The change is recorded with your name and your reason.",
          "The previous balance is preserved in the transaction record.",
          "Existing transactions are never altered or deleted.",
          "Promotional grants are excluded from revenue reporting.",
        ]}
        changes={
          selected && validAmount
            ? [
                {
                  label: "Available credits",
                  from: formatCredits(selected.availableCredits),
                  // A customer with no credit account has no balance to
                  // project from, and the ledger will refuse the post.
                  to: formatCredits(
                    selected.availableCredits === null
                      ? null
                      : mode === "grant"
                        ? selected.availableCredits + parsed
                        : selected.availableCredits - parsed,
                  ),
                },
              ]
            : undefined
        }
        typedPhrase={null}
        confirmLabel={
          mode === "grant" ? "Grant credits" : "Post adjustment"
        }
        reasonLabel={
          mode === "grant" ? "Reason for the grant" : "Reason for the adjustment"
        }
        onCancel={() => setDialogOpen(false)}
        onConfirm={(reason) => submit(reason)}
        result={
          result && result.tone !== "success"
            ? { tone: result.tone as "warning" | "error", message: result.message }
            : null
        }
      />
    </div>
  );
}

/**
 * Customer lookup.
 *
 * Returns the derived state rather than setting it: the effect only starts
 * the request and records the result, so there is no synchronous `setState`
 * in the effect body and no cascading render when the search term changes.
 *
 * Three things keep this from being a denial-of-service button against the
 * customer table:
 *
 *  - the request waits until typing has paused for 300 ms;
 *  - a term shorter than two characters sends nothing;
 *  - a new search aborts the one before it.
 *
 * When nothing is configured there is no directory to search, and the hook
 * says so without sending a request that would fail.
 */
function useCustomerLookup(search: string): Query<Page<CustomerMatch>> {
  const term = search.trim();
  const [settled, setSettled] = useState<{
    term: string;
    result: Query<Page<CustomerMatch>>;
  } | null>(null);

  useEffect(() => {
    if (!SUPABASE_CONFIGURED || term.length < 2) return;
    let cancelled = false;
    const controller = new AbortController();

    const timer = setTimeout(() => {
      void fetch(`/api/admin/users?q=${encodeURIComponent(term)}`, {
        credentials: "same-origin",
        signal: controller.signal,
      })
        .then(async (response) => {
          const payload = (await response.json().catch(() => null)) as
            | { ok: true; data: { users: CustomerMatch[] } }
            | { ok: false; error?: { code?: string; message?: string } }
            | null;
          if (!payload) {
            return {
              state: "error",
              message:
                "The directory returned something unreadable. Try again in a moment.",
            } as Query<Page<CustomerMatch>>;
          }
          if (!payload.ok) {
            const message =
              payload.error?.message ?? "The directory could not be searched.";
            // A service that is not configured is a different thing from a
            // search that failed, and the panel says which it was.
            return (
              response.status === 503
                ? { state: "unavailable", reason: message }
                : { state: "error", message }
            ) as Query<Page<CustomerMatch>>;
          }
          const found = payload.data.users;
          if (found.length === 0) {
            return { state: "empty" } as Query<Page<CustomerMatch>>;
          }
          return {
            state: "ready",
            data: {
              items: found,
              total: found.length,
              page: 1,
              pageSize: found.length,
              truncated: false,
            },
          } as Query<Page<CustomerMatch>>;
        })
        .catch(() => {
          if (controller.signal.aborted) return null;
          return {
            state: "error",
            message:
              "The search could not reach the server. Check your connection and try again.",
          } as Query<Page<CustomerMatch>>;
        })
        .then((result) => {
          if (result && !cancelled) setSettled({ term, result });
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  if (!SUPABASE_CONFIGURED) {
    return {
      state: "unavailable",
      reason:
        "Customer search reads the operational database, and this deployment has no database configured. No request was sent.",
    };
  }

  if (term.length < 2) return { state: "empty" };

  return settled && settled.term === term
    ? settled.result
    : { state: "loading" };
}
