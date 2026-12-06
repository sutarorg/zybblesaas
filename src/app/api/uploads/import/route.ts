import { connection } from "next/server";
import { z } from "zod";
import { requireActiveUser } from "@/lib/authz";
import { ensureAccount } from "@/lib/auth/account";
import {
  created,
  fail,
  failWithReference,
  parseBody,
  toResponse,
} from "@/lib/api/respond";
import { logServerError } from "@/lib/api/log";
import { classifyStoreError } from "@/lib/storage/errors";
import { createAdminClient } from "@/lib/supabase/admin";
import { linkedSourceLabel, validateSourceUrl } from "@/lib/dashboard/clipsdk";
import { discardProject, projectForSource } from "@/lib/uploads/project";

/**
 * Records a video the processing service will fetch from a link.
 *
 * Unlike an upload there are no bytes: the provider fetches the video
 * itself, so this endpoint only has to decide whether the link is one the
 * provider documents as acceptable and write the record. Nothing is fetched
 * here, and nothing is charged — a job is a separate step, with its own
 * hold.
 *
 * The link is checked against the provider's own list rather than sent to
 * be refused: a page on a platform the provider does not accept comes back
 * as a failed job the customer waited for, and a URL with a username and
 * password in it would put the customer's credentials into a request to a
 * third party.
 */

/** The provider's own limit on `video_url`. */
const MAX_URL_LENGTH = 4096;

const schema = z.object({
  url: z.string().trim().min(1).max(MAX_URL_LENGTH),
  projectId: z.string().uuid().optional(),
  /** Name for the project created on demand. Defaults to the video's name. */
  projectName: z.string().trim().min(1).max(120).optional(),
});

export async function POST(request: Request) {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {
    const user = await requireActiveUser();
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const { url, projectId, projectName } = parsed.data;
    const check = validateSourceUrl(url);
    if (!check.ok) {
      return fail(400, "unsupported_link", check.reason);
    }

    // A customer who signed up before the profile trigger existed has an
    // auth user and nothing else. Create the missing rows before writing.
    await ensureAccount(user);

    const label = linkedSourceLabel(check, check.url);
    const project = await projectForSource({
      userId: user.id,
      projectId,
      name: projectName ?? [...label].slice(0, 120).join(""),
      scope: "api/uploads/import",
    });
    if (!project.ok) return project.response;

    const sourceId = crypto.randomUUID();
    const db = createAdminClient();

    // There is no object, no size and no content type for a video that has
    // not been fetched. The row is `complete` because there is nothing left
    // to wait for: what the provider does with the link is the job's
    // business, and a link it cannot fetch fails the job and charges
    // nothing.
    const { error } = await db.from("source_videos").insert({
      id: sourceId,
      user_id: user.id,
      project_id: project.projectId,
      original_filename: label,
      source_type: "url",
      source_url: check.url,
      upload_status: "complete",
    });

    if (error) {
      const failure = classifyStoreError(error, "source");
      const reference = logServerError("api/uploads/import", error, {
        userId: user.id,
        projectId: project.projectId,
        sourceVideoId: sourceId,
        stage: "source_videos.insert",
      });

      // A project made for this link and nothing else would sit in the
      // customer's list, empty, so it is removed again.
      if (project.created) {
        await discardProject({
          userId: user.id,
          projectId: project.projectId,
          scope: "api/uploads/import",
        });
      }
      return failWithReference(
        failure.status,
        failure.code,
        failure.message,
        reference,
      );
    }

    return created({
      sourceVideoId: sourceId,
      projectId: project.projectId,
      label,
      kind: check.kind,
      platform: check.kind === "platform" ? check.platform : null,
    });
  } catch (error) {
    return toResponse(error, "api/uploads/import");
  }
}
