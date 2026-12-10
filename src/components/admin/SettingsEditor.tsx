"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminActions } from "@/lib/admin/actions";
import {
  LIVE_SETTINGS,
  validateSetting,
  type LiveSettingKey,
} from "@/lib/admin/settings";
import type { AdminSetting } from "@/lib/admin/types";
import { ConfirmAction } from "./ConfirmAction";

/**
 * The "Change" button and dialog for one editable setting.
 *
 * The same `validateSetting` the API uses runs here as the operator types,
 * so the dialog cannot offer to save a value the server would refuse. The
 * server still validates: this is convenience, not the boundary.
 */
export function ConfirmActionClient({
  setting,
  current,
  disabled = false,
}: {
  setting: Omit<AdminSetting, "value">;
  /** The value shown on the page, for the before → after line. */
  current: string;
  /** True when the settings table could not be read, so nothing can be saved. */
  disabled?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const definition = LIVE_SETTINGS[setting.key as LiveSettingKey];
  const check = value.trim() ? validateSetting(setting.key, value) : null;
  const valid = Boolean(check?.ok);
  const normalised = check?.ok ? check.value : value.trim();
  const message = check && !check.ok ? check.message : null;

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        title={
          disabled
            ? "The settings table could not be read, so nothing can be saved."
            : undefined
        }
        onClick={() => {
          setResult(null);
          setValue("");
          setOpen(true);
        }}
        className="inline-flex h-10 shrink-0 items-center rounded-control border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-surface disabled:pointer-events-none disabled:opacity-50"
      >
        Change
      </button>
      <ConfirmAction
        open={open}
        title={setting.label}
        intro={
          <>
            Changing{" "}
            <span className="font-mono text-ink">{setting.key}</span>.{" "}
            {setting.description}
          </>
        }
        consequences={[
          "The change is recorded against your name with the reason you give.",
          "The previous value is preserved in the audit log.",
          "Customers are affected from the next request, not the next login.",
        ]}
        changes={
          valid
            ? [{ label: setting.label, from: current, to: normalised }]
            : undefined
        }
        fields={
          <div>
            <label
              htmlFor="setting-value"
              className="block text-base font-medium text-ink"
            >
              New value
            </label>
            {definition?.kind === "switch" ? (
              <select
                id="setting-value"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                className="mt-2 h-11 w-full rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              >
                <option value="">Choose…</option>
                {definition.allowed.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="setting-value"
                type="text"
                inputMode="numeric"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Enter the new value"
                aria-describedby="setting-value-hint"
                className="mt-2 h-11 w-full rounded-control bg-white px-3.5 text-base text-ink transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              />
            )}
            <p id="setting-value-hint" className="mt-1.5 text-sm leading-relaxed text-body">
              {message ?? `Enter ${definition?.hint ?? "a value"}.`}
            </p>
          </div>
        }
        fieldsValid={valid}
        typedPhrase={null}
        confirmLabel="Apply change"
        reasonLabel="Reason for the change"
        reasonHint="What does this fix, and who asked for it?"
        onCancel={() => {
          setOpen(false);
          setValue("");
        }}
        onConfirm={async (reason) => {
          const outcome = await adminActions.updateSetting(
            setting.key,
            normalised,
            reason,
          );
          if (outcome.status === "ok") {
            setOpen(false);
            setValue("");
            setResult(null);
            // The value on the page came from the server; ask for it again.
            router.refresh();
            return;
          }
          // Failure leaves the dialog open: a message shown inside a dialog
          // that closes on the same tick is a message nobody reads.
          setResult({
            tone: outcome.status === "unavailable" ? "warning" : "error",
            message: outcome.message,
          });
        }}
        result={result}
      />
    </>
  );
}
