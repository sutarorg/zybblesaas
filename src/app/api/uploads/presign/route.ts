import { connection } from "next/server";
import { z } from "zod";
import { requireActiveUser } from "@/lib/authz";
import { ensureAccount } from "@/lib/auth/account";
import {
  clientIp,
  created,
  fail,
  failWithReference,
  parseBody,
  toResponse,
} from "@/lib/api/respond";
import { logServerError, logServerWarning } from "@/lib/api/log";
import { classifyStoreError } from "@/lib/storage/errors";
import { createAdminClient } from "@/lib/supabase/admin";
import { presignUpload, privateKey } from "@/lib/storage/r2";
import { PROVIDER_MAX_BYTES } from "@/lib/clipsdk/billing";
import { CLIPSDK, sourceFormatLabel } from "@/lib/dashboard/clipsdk";

/**
 * Issues a short-lived upload URL for one source video.
 *
 * The workflow is: this endpoint creates the record and returns a presigned
 * PUT; the browser uploads straight to R2; `complete` then verifies the
 * object actually landed and its size matches. The video bytes never pass
 * through a Next.js request body.
 *
 * Three checks happen here before a URL is issued:
 *
 *  - **the extension and MIME type** are validated against the provider's
 *    accepted set, and must agree with each other;
 *  - **the size** is within the provider's limit;
 *  - **the object key is derived from the session**, not from the request.
 *    A client-supplied key would let one customer write into another's
 *    prefix.
 */

// The provider's accepted set, from the one object the upload form reads, so
// what this endpoint will sign for and what the browser offers cannot drift
// apart. It is MP4, MOV, WebM and MKV — nothing else the provider will take.
const ACCEPTED_EXTENSIONS = CLIPSDK.source.extensions;
const ACCEPTED_MIME_TYPES = CLIPSDK.source.mimeTypes;

/** "MP4, MOV, WebM or MKV" — the accepted set as a sentence. */
const ACCEPTED_LABEL = sourceFormatLabel();

const schema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.string().trim().min(1).max(120),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(PROVIDER_MAX_BYTES, "That file is larger than the 5 GB limit."),
  projectId: z.string().uuid().optional(),
  /** Name for the project created on demand. Defaults to the filename. */
  projectName: z.string().trim().min(1).max(120).optional(),
});

function extensionOf(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? (parts.pop() ?? "").toLowerCase() : "";
}

/**
 * The project name used when the customer did not give one.
 *
 * A filename may be 255 characters and may be nothing but an extension; a
 * project name is 1–120 characters with no blank edges. So the name is the
 * filename without its extension, with runs of whitespace collapsed, cut to
 * 120 characters — and never empty.
 */
function projectNameFrom(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "").replace(/\s+/g, " ").trim();
  if (!base) return "Untitled project";
  return [...base].slice(0, 120).join("").trim() || "Untitled project";
}

export async function POST(request: Request) {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {
    const user = await requireActiveUser();
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const { filename, contentType, sizeBytes, projectId, projectName } =
      parsed.data;
    const extension = extensionOf(filename);

    if (!(ACCEPTED_EXTENSIONS as readonly string[]).includes(extension)) {
      return fail(
        400,
        "unsupported_type",
        `That file type is not supported. Use ${ACCEPTED_LABEL}.`,
      );
    }

    if (!(ACCEPTED_MIME_TYPES as readonly string[]).includes(contentType)) {
      return fail(
        400,
        "unsupported_type",
        "That content type is not supported.",
      );
    }

    const db = createAdminClient();

    // A customer who signed up before the profile trigger existed has an
    // auth user and nothing else. Create the missing rows before writing, so
    // the first upload does not depend on the order the migrations ran in.
    await ensureAccount(user);

    const sourceId = crypto.randomUUID();
    const objectKey = privateKey({
      userId: user.id,
      kind: "sources",
      id: sourceId,
      extension,
    });

    // Signed before anything is written. A storage misconfiguration then
    // fails with its own message instead of leaving an empty project and a
    // source record behind, and the bucket comes back from the signer, so
    // the row always names the bucket the URL points at.
    const upload = await presignUpload({
      userId: user.id,
      objectKey,
      contentType,
      // Long enough for a slow connection, short enough that an abandoned
      // URL is not useful for long.
      expiresInSeconds: 1800,
    });

    // A project is created on demand so the customer does not have to make
    // one before uploading their first video.
    let resolvedProjectId = projectId ?? null;
    let createdProjectId: string | null = null;
    if (!resolvedProjectId) {
      const { data: project, error: projectError } = await db
        .from("projects")
        .insert({
          user_id: user.id,
          name: projectName ?? projectNameFrom(filename),
        })
        .select("id")
        .maybeSingle();

      if (projectError || !project) {
        const failure = classifyStoreError(projectError, "project");
        const reference = logServerError(
          "api/uploads/presign",
          projectError ?? new Error("The project insert returned no row."),
          { userId: user.id, stage: "projects.insert" },
        );
        return failWithReference(
          failure.status,
          failure.code,
          failure.message,
          reference,
        );
      }
      resolvedProjectId = project.id;
      createdProjectId = project.id;
    } else {
      // Ownership of the named project must be confirmed, not assumed.
      const { data: owned } = await db
        .from("projects")
        .select("id")
        .eq("id", resolvedProjectId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (!owned) {
        return fail(404, "not_found", "That project does not exist.");
      }
    }

    const { error: insertError } = await db.from("source_videos").insert({
      id: sourceId,
      user_id: user.id,
      project_id: resolvedProjectId,
      original_filename: filename,
      mime_type: contentType,
      size_bytes: sizeBytes,
      r2_object_key: objectKey,
      r2_bucket: upload.bucket,
      source_type: "upload",
      upload_status: "pending",
    });

    if (insertError) {
      const failure = classifyStoreError(insertError, "source");
      const reference = logServerError(
        "api/uploads/presign",
        insertError,
        {
          userId: user.id,
          projectId: resolvedProjectId,
          sourceVideoId: sourceId,
          stage: "source_videos.insert",
        },
      );

      // A project made for this upload and nothing else would sit in the
      // customer's list, empty, so it is removed again.
      if (createdProjectId) {
        const { error: cleanupError } = await db
          .from("projects")
          .delete()
          .eq("id", createdProjectId)
          .eq("user_id", user.id);
        if (cleanupError) {
          logServerWarning(
            "api/uploads/presign",
            cleanupError,
            {
              userId: user.id,
              projectId: createdProjectId,
              stage: "projects.cleanup",
            },
          );
        }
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
      projectId: resolvedProjectId,
      objectKey: upload.objectKey,
      uploadUrl: upload.uploadUrl,
      contentType: upload.contentType,
      expiresAt: upload.expiresAt,
      maxBytes: PROVIDER_MAX_BYTES,
      clientIp: clientIp(request) ?? null,
    });
  } catch (error) {
    return toResponse(error, "api/uploads/presign");
  }
}
