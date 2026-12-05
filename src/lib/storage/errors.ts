/**
 * What a failed database write means, in terms a customer can be told.
 *
 * A PostgREST error is written for an engineer and names tables, columns and
 * sometimes the value that broke a constraint. None of that belongs in an API
 * response. This turns the error's SQLSTATE — which is a stable, non-secret
 * classification — into one of a small set of states the interface can
 * present differently, and pairs each with a sentence that is true whatever
 * the underlying cause was.
 *
 * The split that matters operationally:
 *
 *  - `store_unavailable` — the schema the code expects is not there. Almost
 *    always a migration that has not been applied to this database. Retrying
 *    will not help; an operator has to run it.
 *  - `store_rejected` — the schema is there and the credentials were refused.
 *    A configuration problem, also not fixed by retrying.
 *  - everything else — the request itself, or a transient fault.
 */

export type StoreFailureCode =
  | "store_unavailable"
  | "store_rejected"
  | "record_conflict"
  | "related_record_missing"
  | "invalid_record"
  | "internal_error";

export type StoreFailure = {
  status: number;
  code: StoreFailureCode;
  /** Safe to return to the caller. */
  message: string;
  /** True when sending the same request again could succeed. */
  retryable: boolean;
};

type PostgrestLikeError = {
  code?: string | null;
  message?: string | null;
  /** Accepted because PostgREST sends it, and deliberately never read. */
  details?: string | null;
} | null | undefined;

const SUBJECT: Record<string, string> = {
  project: "the project",
  source: "the upload",
  order: "the order",
  message: "your message",
  event: "the event",
};

/**
 * Classifies one failed write.
 *
 * `subject` names what was being written, so the sentence reads naturally
 * without the caller having to write a second copy of these messages.
 */
export function classifyStoreError(
  error: PostgrestLikeError,
  subject: keyof typeof SUBJECT | string,
): StoreFailure {
  const what = SUBJECT[subject] ?? "the record";
  const code = String(error?.code ?? "");
  const message = String(error?.message ?? "");

  // Undefined table or column, and PostgREST's own "relation not found in
  // the schema cache" — the code and the database disagree about the shape
  // of the schema. A migration has not been applied, or the cache has not
  // been reloaded since it was.
  if (
    code === "42P01" ||
    code === "42703" ||
    code === "PGRST205" ||
    code === "PGRST204" ||
    /relation .* does not exist/i.test(message) ||
    /could not find the .* in the schema cache/i.test(message)
  ) {
    return {
      status: 503,
      code: "store_unavailable",
      message: `This part of the service is not set up yet, so ${what} could not be saved. Nothing was charged.`,
      retryable: false,
    };
  }

  // Row-level security or a missing grant. The credentials in use do not
  // allow this write.
  if (code === "42501" || /row-level security/i.test(message)) {
    return {
      status: 500,
      code: "store_rejected",
      message: `The service could not save ${what}. Nothing was charged.`,
      retryable: false,
    };
  }

  if (code === "23505") {
    return {
      status: 409,
      code: "record_conflict",
      message: `A record for ${what} already exists. Nothing was charged. Try again.`,
      retryable: true,
    };
  }

  if (code === "23503") {
    return {
      status: 409,
      code: "related_record_missing",
      message: `Something ${what} depends on no longer exists. Nothing was charged. Start again from the beginning.`,
      retryable: false,
    };
  }

  // A check constraint, a not-null column or a value of the wrong type: the
  // request described something the schema does not allow.
  if (code === "23514" || code === "23502" || code === "22P02" || code === "22001") {
    return {
      status: 422,
      code: "invalid_record",
      message: `${capitalise(what)} could not be saved because something about it is not allowed. Nothing was charged. Check the details and try again.`,
      retryable: false,
    };
  }

  return {
    status: 500,
    code: "internal_error",
    message: `${capitalise(what)} could not be saved. Nothing was charged.`,
    retryable: true,
  };
}

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
