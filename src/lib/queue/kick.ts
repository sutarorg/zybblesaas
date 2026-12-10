import { after } from "next/server";
import { logServerWarning } from "@/lib/api/log";

/**
 * Drains the queue from inside the request that queued the work.
 *
 * The queue was designed to be drained by a scheduler calling
 * `/api/internal/worker`. That is still the backstop, but a scheduler is not
 * something a customer should have to wait for: a job they just started, a
 * webhook that just arrived and a receipt that was just queued all have
 * somewhere to go right now.
 *
 * So every request that leaves work behind calls `kickWorker()`. The drain
 * runs after the response has been sent, through `after()`, so the customer
 * never waits for it, and it loops until the queue has nothing ready or the
 * time budget runs out. A chain of quick tasks — copy the clips, finish the
 * job, settle the credits — therefore completes in one go.
 *
 * ### Why this exists
 *
 * The scheduled worker runs from GitHub Actions. Through 2026 GitHub's
 * scheduler created those runs hours late or not at all: this repository's
 * five-minute worker ran four times in two days. A job submitted between
 * those runs waited for the next one. See DEPLOYMENT.md, section 7.5.
 *
 * ### What it is not
 *
 * It is not a replacement for the schedule. Work left behind when nobody is
 * looking — a browser closed half way through, a webhook that arrived while
 * the function was being replaced — is still the scheduler's job, and the
 * reconciliation sweep is still what recovers it.
 *
 * ### Safety
 *
 *  - Claiming is atomic, so a kick and the scheduled worker can run at the
 *    same time without taking the same task.
 *  - Nothing here throws into the request that called it. A drain that fails
 *    is logged and the tasks stay queued for the next run.
 *  - Kicks are throttled per process, so a burst of webhooks is one drain
 *    and not one each. A task queued after that drain has finished is picked
 *    up by the next kick.
 */

/** Collapses a burst of kicks in one process into a single drain. */
const THROTTLE_MS = 1_000;

/**
 * Small batches, so the budget is checked often. The budget is checked
 * between batches; a batch that is already running is never cut short,
 * because a task interrupted half way stays locked until the reconciliation
 * sweep reclaims it.
 */
const DRAIN_BATCH = 5;

/**
 * Well inside the function's own limit, so a drain ends by itself rather
 * than being killed with a task in its hands.
 */
const DRAIN_BUDGET_MS = 50_000;

let lastKickAt = 0;

/**
 * Schedules a drain after the current response.
 *
 * `reason` names the caller in the log when the drain fails. It is not
 * shown to anyone else.
 */
export function kickWorker(reason: string): void {
  if (Date.now() - lastKickAt < THROTTLE_MS) return;

  try {
    after(async () => {
      try {
        // Imported here, not at the top: the worker pulls in the generation
        // orchestrator, the mailer and the provider client, and a route that
        // only wants to queue one task should not load any of it.
        const { drainQueue } = await import("./worker");
        await drainQueue({
          batchSize: DRAIN_BATCH,
          budgetMs: DRAIN_BUDGET_MS,
        });
      } catch (error) {
        logServerWarning("lib/queue/kick", error, { stage: reason });
      }
    });
    lastKickAt = Date.now();
  } catch (error) {
    // No request scope — a script, a test, a build. There is nothing to
    // schedule on, and the scheduled worker still drains the queue.
    logServerWarning("lib/queue/kick", error, { stage: reason });
  }
}
