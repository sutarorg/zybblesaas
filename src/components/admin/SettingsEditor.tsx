"use client";

import { useState } from "react";
import { adminActions } from "@/lib/admin/actions";
import type { AdminSetting } from "@/lib/admin/types";
import { ConfirmAction } from "./ConfirmAction";

/**
 * Changing one application setting.
 *
 * Every setting in this panel governs something a customer experiences — an
 * upload limit, a retention period, what is charged. So each change goes
 * through the same audited path as an account action: state the new value,
 * see the old one beside it, and write down why.
 *
 * The dialog shows the change as a diff before it applies, because "what is
 * this actually going to do" is much easier to answer from two values side
 * by side than from a number in a form.
 */
export function ConfirmActionClient({
  setting,
}: {
  setting: Omit<AdminSetting, "value">;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const trimmed = value.trim();
  const valid = trimmed.length > 0;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setResult(null);
          setOpen(true);
        }}
        className="inline-flex h-10 shrink-0 items-center rounded-pill border border-line bg-white px-4 text-base font-medium text-ink transition-colors duration-150 hover:bg-surface"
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
            ? [
                {
                  label: setting.label,
                  from: "current value (not connected)",
                  to: trimmed,
                },
              ]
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
            <input
              id="setting-value"
              type="text"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Enter the new value"
              className="mt-2 h-11 w-full rounded-control border border-line bg-white px-3.5 text-base text-ink transition-colors duration-150 hover:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            />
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
        onConfirm={async () => {
          const outcome = await adminActions.updateSetting();
          if (outcome.status === "ok") {
            setOpen(false);
            setValue("");
            setResult(null);
            return;
          }
          // Failure keeps the dialog open so the reason is visible. A
          // message rendered inside a dialog that closes on the same tick is
          // a message nobody ever reads.
          setResult({
            tone: outcome.status === "unavailable" ? "warning" : "error",
            message: outcome.message ?? "That did not go through.",
          });
        }}
        result={result}
      />
    </>
  );
}
