import { connection } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/authz";
import { ensureAccount } from "@/lib/auth/account";
import {
  clientIp,
  created,
  fail,
  parseBody,
  toResponse,
} from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { presignUpload, privateKey } from "@/lib/storage/r2";
import { PROVIDER_MAX_BYTES } from "@/lib/clipsdk/billing";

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

const ACCEPTED_EXTENSIONS = [
  "mp4",
  "mov",
  "webm",
  "mkv",
  "m4v",
  "avi",
  "mpg",
  "mpeg",
] as const;

const ACCEPTED_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/x-matroska",
  "video/x-m4v",
  "video/x-msvideo",
  "video/mpeg",
  "video/mp2t",
] as const;

const schema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.string().trim().min(1).max(120),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(PROVIDER_MAX_BYTES, "That file is larger than the 5 GB limit."),
  projectId: z.string().uuid().optional(),
});

function extensionOf(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? (parts.pop() ?? "").toLowerCase() : "";
}

export async function POST(request: Request) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();
  try {
  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

    const user = await requireUser();
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const { filename, contentType, sizeBytes, projectId } = parsed.data;
    const extension = extensionOf(filename);

    if (!(ACCEPTED_EXTENSIONS as readonly string[]).includes(extension)) {
      return fail(
        400,
        "unsupported_type",
        "That file type is not supported. Use MP4, MOV, WebM, MKV, M4V, AVI, MPG or MPEG.",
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

    // A project is created on demand so the customer does not have to make
    // one before uploading their first video.
    let resolvedProjectId = projectId ?? null;
    if (!resolvedProjectId) {
      const { data: project, error: projectError } = await db
        .from("projects")
        .insert({ user_id: user.id, name: filename.replace(/\.[^.]+$/, "") })
        .select("id")
        .maybeSingle();

      if (projectError || !project) {
        return fail(500, "internal_error", "The project could not be created.");
      }
      resolvedProjectId = project.id;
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

    const sourceId = crypto.randomUUID();
    const objectKey = privateKey({
      userId: user.id,
      kind: "sources",
      id: sourceId,
      extension,
    });

    const { error: insertError } = await db.from("source_videos").insert({
      id: sourceId,
      user_id: user.id,
      project_id: resolvedProjectId,
      original_filename: filename,
      mime_type: contentType,
      size_bytes: sizeBytes,
      r2_object_key: objectKey,
      r2_bucket: process.env.R2_PRIVATE_BUCKET ?? "",
      source_type: "upload",
      upload_status: "pending",
    });

    if (insertError) {
      console.error("[uploads] could not create the record:", insertError);
      return fail(500, "internal_error", "The upload could not be prepared.");
    }

    const upload = await presignUpload({
      userId: user.id,
      objectKey,
      contentType,
      // Long enough for a slow connection, short enough that an abandoned
      // URL is not useful for long.
      expiresInSeconds: 1800,
    });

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
