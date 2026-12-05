import { AuthError } from "@/lib/authz";
import { logServerError } from "./log";

/**
 * One shape for every API response in the application.
 *
 * Clients get `{ ok: true, data }` or `{ ok: false, error: { code, message } }`
 * and never an unstructured error. Internal detail — stack traces, Supabase
 * error strings, provider payloads — is logged and never returned: a raw
 * Supabase message can leak table names, and a provider message can leak
 * whether an account exists.
 */
export type ApiSuccess<T> = { ok: true; data: T };
export type ApiFailure = {
  ok: false;
  error: {
    code: string;
    message: string;
    /** Matches the `reference` on the server's log line for this failure. */
    reference?: string;
  };
};
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export function ok<T>(data: T, init?: ResponseInit): Response {
  const body: ApiSuccess<T> = { ok: true, data };
  return Response.json(body, { status: 200, ...init });
}

export function created<T>(data: T): Response {
  const body: ApiSuccess<T> = { ok: true, data };
  return Response.json(body, { status: 201 });
}

export function fail(
  status: number,
  code: string,
  message: string,
  init?: ResponseInit,
): Response {
  const body: ApiFailure = { ok: false, error: { code, message } };
  return Response.json(body, { status, ...init });
}

/**
 * A failure the customer can quote back.
 *
 * The message is written for a customer; the reference is what makes the
 * failure findable in the logs. The two never mix: the log line holds the
 * technical detail, the response holds the sentence and the reference.
 */
export function failWithReference(
  status: number,
  code: string,
  message: string,
  reference: string,
): Response {
  const body: ApiFailure = { ok: false, error: { code, message, reference } };
  return Response.json(body, { status });
}

/**
 * Turns any thrown value into a response.
 *
 * An `AuthError` becomes its own status and code; anything else becomes a
 * generic 500 with the detail logged to the server console, where it is
 * useful, rather than returned, where it is a disclosure.
 */
export function toResponse(error: unknown, context: string): Response {
  if (error instanceof AuthError) {
    return fail(error.status, error.kind, error.message);
  }

  // A missing environment variable is a deployment problem, not a bug in the
  // request. Reporting it as "internal error" sends an operator looking in
  // the wrong place; 503 with a configuration message sends them to
  // ENVIRONMENT_VARIABLES.md.
  if (error instanceof Error && error.message.startsWith("[env]")) {
    logServerError(context, error, { stage: "configuration" });
    return fail(
      503,
      "not_configured",
      "This integration is not configured yet. Nothing was changed.",
    );
  }

  const reference = logServerError(context, error, { stage: "unhandled" });
  return failWithReference(
    500,
    "internal_error",
    "Something went wrong on our side. Nothing was changed.",
    reference,
  );
}

/** 405 for a method the route does not implement. */
export function methodNotAllowed(allowed: string[]): Response {
  return fail(
    405,
    "method_not_allowed",
    `Use ${allowed.join(", ")} on this endpoint.`,
    { headers: { Allow: allowed.join(", ") } },
  );
}

/**
 * Parses a request body and validates it, mapping a Zod failure to a 400.
 *
 * `schema.parseAsync` is used so a failing refinement produces a field-level
 * message rather than an exception.
 */
export async function parseBody<T>(
  request: Request,
  schema: {
    safeParseAsync: (
      value: unknown,
    ) => Promise<
      { success: true; data: T } | { success: false; error: { issues: Array<{ path: PropertyKey[]; message: string }> } }
    >;
  },
): Promise<{ ok: true; data: T } | { ok: false; response: Response }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return {
      ok: false,
      response: fail(400, "invalid_json", "The request body is not valid JSON."),
    };
  }

  const result = await schema.safeParseAsync(raw);
  if (!result.success) {
    const issues = result.error.issues.slice(0, 5).map((issue) => ({
      field: issue.path.join(".") || "(body)",
      message: issue.message,
    }));
    return {
      ok: false,
      response: fail(
        400,
        "invalid_request",
        issues.map((issue) => `${issue.field}: ${issue.message}`).join(" "),
      ),
    };
  }

  return { ok: true, data: result.data };
}

/** Reads the client IP for rate limiting and audit records. */
export function clientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    return first || null;
  }
  return request.headers.get("x-real-ip");
}
