import { connection } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";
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

  const secret = serverEnv().CRON_SECRET;
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);

  // Timing-safe comparison. A plain === would leak the secret's length and
  // prefix through response timing.
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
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

    const url = new URL(request.url);
    const batchSize = Math.min(Number(url.searchParams.get("batch") ?? "5"), 25);

    const { workerId, claimed, results } = await drainQueue({ batchSize });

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
