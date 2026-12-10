import { connection } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { cronSecret } from "@/lib/env";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { drainQueue } from "@/lib/queue/worker";

/**
 * The background worker, called by a scheduler.
 *
 * Never called by a browser. The work itself — which task types exist, what
 * a failure does, what a deferral means — is in `lib/queue/worker`. This
 * route is the scheduled entry point to it: authenticate, claim one batch,
 * answer with what was done.
 *
 * `POST` and `GET` are the same handler. Vercel Cron sends `GET`; an
 * external scheduler can send either.
 *
 * ### Authentication
 *
 * `CRON_SECRET`, compared in constant time. Without it anyone could drain
 * the queue or, worse, enqueue arbitrary work. It is checked before
 * anything else happens.
 *
 * ### The schedule is not the only driver
 *
 * A request that queues work also drains the queue itself, through
 * `kickWorker()` in `lib/queue/kick`. That is what makes a job finish while
 * the customer is watching it; this route is the backstop for work left
 * behind when nobody is.
 */

function authorised(request: Request): boolean {
  const header = request.headers.get("authorization");
  const provided = header?.startsWith("Bearer ")
    ? header.slice("Bearer ".length).trim()
    : (request.headers.get("x-cron-secret") ?? "").trim();

  const secret = cronSecret();
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);

  // Timing-safe comparison. A plain === would leak the secret's length and
  // prefix through response timing.
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * How many tasks one visit claims.
 *
 * Five unless the caller asks for more, and never more than 25: a batch that
 * large already runs close to the function's time limit. A `batch` that is
 * not a number — a scheduler with a typo in its URL, say — falls back to the
 * default instead of reaching the database as `NaN`, which it would reject.
 */
function batchSizeFrom(url: URL): number {
  const raw = url.searchParams.get("batch");
  const requested = raw === null ? Number.NaN : Number(raw);
  if (!Number.isFinite(requested)) return 5;
  return Math.min(Math.max(Math.trunc(requested), 1), 25);
}

export async function POST(request: Request) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {

    if (!authorised(request)) {
      return fail(401, "unauthorised", "That request was not authorised.");
    }

    const { workerId, claimed, results } = await drainQueue({
      batchSize: batchSizeFrom(new URL(request.url)),
    });

    return ok({
      workerId,
      claimed,
      results,
      // Said so the scheduler log is unambiguous about what it just did.
      ...(claimed === 0 ? { note: "The queue is empty." } : {}),
    });
  } catch (error) {
    return toResponse(error, "api/internal/worker");
  }
}

/**
 * Vercel Cron invokes a scheduled path with `GET`, carrying
 * `Authorization: Bearer $CRON_SECRET`. Answering 405 meant a cron job
 * configured exactly as the deployment guide describes would fail every
 * time, so `GET` runs the same handler — under the same secret, compared in
 * constant time, before anything else happens.
 */
export const GET = POST;
