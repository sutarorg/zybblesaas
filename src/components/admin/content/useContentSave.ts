"use client";

import { useCallback, useState } from "react";
import { actionMessage, type AdminActionResult } from "@/lib/admin/actions";

type SaveResult = { tone: "warning" | "error"; message: string } | null;

/**
 * Local state for a content manager that writes to the server.
 *
 * The list is shown immediately so a reorder feels instant, and every change
 * is sent to the audited API in the same breath. If any write fails the list
 * is put back the way it was, so what the administrator sees is never a
 * change that was not stored.
 *
 * Updates run in the order they are given, not in parallel: the database
 * allows one featured clip, and two requests that each set a different clip
 * as featured would race each other.
 */
export function useContentSave<T extends { id: string }>(
  initial: T[],
  save: (
    id: string,
    changes: Record<string, unknown>,
    reason: string,
  ) => Promise<AdminActionResult<unknown>>,
) {
  const [items, setItems] = useState<T[]>(initial);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SaveResult>(null);

  const commit = useCallback(
    async (
      next: T[],
      updates: Array<{ id: string; changes: Record<string, unknown> }>,
      reason: string,
    ): Promise<boolean> => {
      const previous = items;
      setItems(next);
      setBusy(true);
      setResult(null);
      let failure: AdminActionResult<unknown> | null = null;
      for (const update of updates) {
        const outcome = await save(update.id, update.changes, reason);
        if (outcome.status !== "ok") {
          failure = outcome;
          break;
        }
      }
      setBusy(false);
      if (failure) {
        setItems(previous);
        setResult({
          tone: failure.status === "unavailable" ? "warning" : "error",
          message:
            actionMessage(failure) +
            (updates.length > 1 ? " Reload the page to see what was stored." : ""),
        });
        return false;
      }
      return true;
    },
    [items, save],
  );

  return { items, setItems, busy, result, setResult, commit };
}

/**
 * The rows whose position changed when a list was reordered, each with the
 * position it now holds.
 */
export function reorderUpdates<T extends { id: string; order: number }>(
  next: T[],
): Array<{ id: string; changes: Record<string, unknown> }> {
  return next
    .map((item, position) => ({ item, position }))
    .filter(({ item, position }) => item.order !== position)
    .map(({ item, position }) => ({ id: item.id, changes: { sortOrder: position } }));
}
