/**
 * Server-side logging that cannot carry customer data.
 *
 * A failed database write is reported by PostgREST as an object with
 * `code`, `message`, `hint` and `details`. `details` is where the row is:
 * for a constraint violation it is the whole failing row, filename and all.
 * Logging that object — which is what `console.error("…", error)` does —
 * writes a customer's data into a log store that is searched, copied into
 * tickets and kept for months.
 *
 * So this module logs the parts that describe the *failure* and drops the
 * parts that describe the *data*:
 *
 *  - `code`, `message`, `hint` — schema names and constraint names, clipped.
 *  - `details` — never.
 *  - a context allowlist of identifiers, so a caller cannot log a filename,
 *    an address or a token by passing the wrong key.
 *
 * Every line carries a short `reference`. The same reference is returned to
 * the customer with the error, so a report in the support widget points at
 * the exact log line without either side exchanging anything else.
 */

export type LogContext = Partial<
  Record<
    | "userId"
    | "projectId"
    | "sourceVideoId"
    | "generationId"
    | "orderId"
    | "eventId"
    | "taskId"
    | "resourceId"
    | "settingKey"
    | "submissionId"
    | "stage",
    string | number | boolean | null
  >
>;

const ALLOWED_CONTEXT = new Set<string>([
  "userId",
  "projectId",
  "sourceVideoId",
  "generationId",
  "orderId",
  "eventId",
  "taskId",
  "resourceId",
  "settingKey",
  "submissionId",
  "stage",
]);

const MAX_TEXT = 240;

/** `4F2A-9C1E`: short enough to read out, specific enough to find the line. */
export function newReference(): string {
  const uuid = crypto.randomUUID().replace(/-/g, "");
  return `${uuid.slice(0, 4)}-${uuid.slice(4, 8)}`.toUpperCase();
}

function clip(value: unknown): string {
  const text = typeof value === "string" ? value : String(value ?? "");
  return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}…` : text;
}

type Described = {
  name: string;
  message: string;
  code?: string;
  hint?: string;
  frames?: string[];
};

function describe(error: unknown): Described {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: clip(error.message),
      frames: (error.stack ?? "")
        .split("\n")
        .slice(1, 6)
        .map((frame) => frame.trim().slice(0, 200)),
    };
  }

  if (typeof error === "object" && error !== null) {
    const record = error as Record<string, unknown>;
    const described: Described = {
      name: clip(record.name ?? "Error"),
      message: clip(record.message ?? ""),
    };
    if (typeof record.code === "string") described.code = clip(record.code);
    if (typeof record.hint === "string" && record.hint) {
      described.hint = clip(record.hint);
    }
    // `details` is deliberately not read.
    return described;
  }

  return { name: typeof error, message: clip(error) };
}

/**
 * Writes one structured line and returns its reference.
 *
 * One JSON object per line, so a log search can match on `reference` or
 * `error.code` without parsing prose.
 */
export function logServerError(
  scope: string,
  error: unknown,
  context: LogContext = {},
  reference: string = newReference(),
): string {
  const safeContext: Record<string, string | number | boolean | null> = {};
  for (const [key, value] of Object.entries(context)) {
    if (ALLOWED_CONTEXT.has(key)) safeContext[key] = value;
  }

  console.error(
    JSON.stringify({
      at: new Date().toISOString(),
      level: "error",
      scope,
      reference,
      ...safeContext,
      error: describe(error),
    }),
  );

  return reference;
}

/** The same line at warning level, for a failure that was handled. */
export function logServerWarning(
  scope: string,
  error: unknown,
  context: LogContext = {},
  reference: string = newReference(),
): string {
  const safeContext: Record<string, string | number | boolean | null> = {};
  for (const [key, value] of Object.entries(context)) {
    if (ALLOWED_CONTEXT.has(key)) safeContext[key] = value;
  }

  console.warn(
    JSON.stringify({
      at: new Date().toISOString(),
      level: "warning",
      scope,
      reference,
      ...safeContext,
      error: describe(error),
    }),
  );

  return reference;
}
