import { classifyStoreError } from "@/lib/storage/errors";
import { logServerError, logServerWarning } from "@/lib/api/log";
import { fail, failWithReference } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The project a new source video belongs to.
 *
 * An upload and a linked import both need the same thing: use the project
 * the customer named — after confirming it is theirs — or make one on
 * demand, so nobody has to create a project before their first video. That
 * rule lives here so the two endpoints cannot drift apart on the ownership
 * check, which is the part that matters.
 */

export async function projectForSource(args: {
  userId: string;
  /** The project the customer named. Omitted to have one made. */
  projectId?: string;
  /** The name for a project made on demand. */
  name: string;
  /** Log scope, e.g. `api/uploads/import`. */
  scope: string;
}): Promise<
  | { ok: true; projectId: string; created: boolean }
  | { ok: false; response: Response }
> {
  const db = createAdminClient();

  if (args.projectId) {
    // Ownership of the named project must be confirmed, not assumed.
    const { data: owned } = await db
      .from("projects")
      .select("id")
      .eq("id", args.projectId)
      .eq("user_id", args.userId)
      .maybeSingle();

    if (!owned) {
      return {
        ok: false,
        response: fail(404, "not_found", "That project does not exist."),
      };
    }
    return { ok: true, projectId: owned.id, created: false };
  }

  const { data: project, error } = await db
    .from("projects")
    .insert({ user_id: args.userId, name: args.name })
    .select("id")
    .maybeSingle();

  if (error || !project) {
    const failure = classifyStoreError(error, "project");
    const reference = logServerError(
      args.scope,
      error ?? new Error("The project insert returned no row."),
      { userId: args.userId, stage: "projects.insert" },
    );
    return {
      ok: false,
      response: failWithReference(
        failure.status,
        failure.code,
        failure.message,
        reference,
      ),
    };
  }

  return { ok: true, projectId: project.id, created: true };
}

/**
 * Removes a project that was made for a source video that could not be
 * saved. An empty project in the customer's list is worse than no project.
 */
export async function discardProject(args: {
  userId: string;
  projectId: string;
  scope: string;
}): Promise<void> {
  const { error } = await createAdminClient()
    .from("projects")
    .delete()
    .eq("id", args.projectId)
    .eq("user_id", args.userId);

  if (error) {
    logServerWarning(args.scope, error, {
      userId: args.userId,
      projectId: args.projectId,
      stage: "projects.cleanup",
    });
  }
}
