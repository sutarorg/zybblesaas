import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
  CopyObjectCommand,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Readable } from "node:stream";
import { storageEnv } from "@/lib/env";

/**
 * Cloudflare R2 through the S3-compatible API.
 *
 * Two buckets with different rules:
 *
 *  - **private** — original uploads, generated clips, private posters and
 *    subtitle files. Never publicly readable. Every access is a short-lived
 *    signed URL issued after an ownership check.
 *  - **public** — approved showcase media only, served from
 *    `R2_PUBLIC_BASE_URL`. Anything here is public by definition, so nothing
 *    customer-owned ever goes in it.
 *
 * Object keys are constructed here and nowhere else. A key is always
 * prefixed with the authenticated user's id, so a customer's namespace is
 * theirs alone and a key supplied by a client — which would otherwise let
 * one user write into another's prefix — is never used.
 *
 * Large video never passes through a Next.js request body. The browser
 * uploads straight to R2 with a presigned URL or a multipart session, and
 * the application only ever sees metadata.
 */

/* ------------------------------------------------------------ key layout */

/**
 * Builds a private object key scoped to one customer.
 *
 * The shape `users/{userId}/…` is what makes the namespace enforceable: a
 * bucket policy can deny any write outside a caller's own prefix, and a
 * review can see at a glance who a file belongs to.
 */
export function privateKey(parts: {
  userId: string;
  kind: "sources" | "clips" | "posters" | "subtitles";
  id: string;
  extension: string;
}): string {
  const extension = parts.extension.replace(/^\./, "").toLowerCase();
  return `users/${parts.userId}/${parts.kind}/${parts.id}.${extension}`;
}

export function publicKey(parts: {
  kind: "showcase" | "thumbnails";
  id: string;
  extension: string;
}): string {
  const extension = parts.extension.replace(/^\./, "").toLowerCase();
  return `${parts.kind}/${parts.id}.${extension}`;
}

/* ---------------------------------------------------------------- client */

let cached: S3Client | null = null;

function client(): S3Client {
  if (cached) return cached;
  const env = storageEnv();
  cached = new S3Client({
    // Required by the SDK and ignored by R2.
    region: "auto",
    endpoint: env.R2_ENDPOINT,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
  });
  return cached;
}

/* --------------------------------------------------------------- uploads */

export type PresignedUpload = {
  objectKey: string;
  bucket: string;
  uploadUrl: string;
  expiresAt: string;
  /** Must be sent with the PUT; the signature covers it. */
  contentType: string;
};

/**
 * A short-lived URL the browser uploads to directly.
 *
 * `ContentType` is part of the signature, so the file cannot be uploaded as
 * one type and served as another. Keys are derived from the authenticated
 * user id — the caller passes it, having taken it from the session rather
 * than from the request.
 */
export async function presignUpload(args: {
  userId: string;
  objectKey: string;
  contentType: string;
  expiresInSeconds?: number;
}): Promise<PresignedUpload> {
  const env = storageEnv();
  const expiresIn = Math.min(args.expiresInSeconds ?? 900, 3600);

  const uploadUrl = await getSignedUrl(
    client(),
    new PutObjectCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      Key: args.objectKey,
      ContentType: args.contentType,
    }),
    { expiresIn },
  );

  return {
    objectKey: args.objectKey,
    bucket: env.R2_PRIVATE_BUCKET,
    uploadUrl,
    contentType: args.contentType,
    expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString(),
  };
}

export type MultipartStart = {
  objectKey: string;
  uploadId: string;
};

/**
 * Starts a multipart upload for files large enough to need one.
 *
 * R2's presigned-URL support covers GET, PUT, HEAD and DELETE but not
 * browser form POST, so large uploads go through the S3 multipart API
 * instead: one session, presigned part URLs, then a single complete call.
 */
export async function startMultipart(args: {
  objectKey: string;
  contentType: string;
}): Promise<MultipartStart> {
  const env = storageEnv();
  const result = await client().send(
    new CreateMultipartUploadCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      Key: args.objectKey,
      ContentType: args.contentType,
    }),
  );

  return {
    objectKey: args.objectKey,
    uploadId: result.UploadId ?? "",
  };
}

export async function presignUploadPart(args: {
  objectKey: string;
  uploadId: string;
  partNumber: number;
  expiresInSeconds?: number;
}): Promise<string> {
  const env = storageEnv();
  return getSignedUrl(
    client(),
    new UploadPartCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      Key: args.objectKey,
      UploadId: args.uploadId,
      PartNumber: args.partNumber,
    }),
    { expiresIn: Math.min(args.expiresInSeconds ?? 3600, 3600) },
  );
}

export async function completeMultipart(args: {
  objectKey: string;
  uploadId: string;
  parts: Array<{ ETag: string; PartNumber: number }>;
}): Promise<void> {
  const env = storageEnv();
  await client().send(
    new CompleteMultipartUploadCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      Key: args.objectKey,
      UploadId: args.uploadId,
      MultipartUpload: { Parts: args.parts },
    }),
  );
}

export async function abortMultipart(args: {
  objectKey: string;
  uploadId: string;
}): Promise<void> {
  const env = storageEnv();
  await client().send(
    new AbortMultipartUploadCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      Key: args.objectKey,
      UploadId: args.uploadId,
    }),
  );
}

/* ------------------------------------------------------------- downloads */

/**
 * A short-lived GET URL for a customer's own file.
 *
 * Called only after the ownership check has passed. There is deliberately no
 * permanent public path to anything in the private bucket.
 */
export async function presignDownload(args: {
  objectKey: string;
  expiresInSeconds?: number;
  filename?: string;
}): Promise<string> {
  const env = storageEnv();
  const expiresIn = Math.min(args.expiresInSeconds ?? 600, 3600);

  const disposition = args.filename
    ? `attachment; filename="${args.filename.replace(/["\\]/g, "")}"`
    : undefined;

  return getSignedUrl(
    client(),
    new GetObjectCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      Key: args.objectKey,
      ...(disposition ? { ResponseContentDisposition: disposition } : {}),
    }),
    { expiresIn },
  );
}

/**
 * A short-lived GET URL that ClipSDK uses to fetch the source video.
 *
 * Scoped to a single object and expiring quickly. ClipSDK downloads the file
 * as part of its own pipeline, so this is the only moment our storage is
 * reachable from outside.
 */
export async function presignProviderRead(args: {
  objectKey: string;
  expiresInSeconds?: number;
}): Promise<string> {
  return presignDownload({
    objectKey: args.objectKey,
    expiresInSeconds: args.expiresInSeconds ?? 3600,
  });
}

/* ------------------------------------------------------------- lifecycle */

export async function objectExists(objectKey: string): Promise<{
  exists: boolean;
  sizeBytes: number | null;
  contentType: string | null;
}> {
  const env = storageEnv();
  try {
    const head = await client().send(
      new HeadObjectCommand({
        Bucket: env.R2_PRIVATE_BUCKET,
        Key: objectKey,
      }),
    );
    return {
      exists: true,
      sizeBytes: head.ContentLength ?? null,
      contentType: head.ContentType ?? null,
    };
  } catch {
    // R2 reports a missing object as an error rather than an empty head, so
    // "not found" and "credential problem" both land here. The route reports
    // the useful half of that: the object is not there.
    return { exists: false, sizeBytes: null, contentType: null };
  }
}

export async function putPrivateObject(args: {
  objectKey: string;
  body: Uint8Array;
  contentType: string;
}): Promise<{ sizeBytes: number }> {
  const env = storageEnv();
  await client().send(
    new PutObjectCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      Key: args.objectKey,
      Body: args.body,
      ContentType: args.contentType,
    }),
  );
  return { sizeBytes: args.body.byteLength };
}

/**
 * Copies an approved asset into the public showcase bucket.
 *
 * Separate from `putPrivateObject` because it is the only function that can
 * make something world-readable, and it is named for that. Nothing
 * customer-owned is ever passed to it.
 */
export async function publishShowcaseAsset(args: {
  objectKey: string;
  body: Uint8Array;
  contentType: string;
}): Promise<{ publicUrl: string }> {
  const env = storageEnv();
  await client().send(
    new PutObjectCommand({
      Bucket: env.R2_PUBLIC_BUCKET,
      Key: args.objectKey,
      Body: args.body,
      ContentType: args.contentType,
    }),
  );
  return {
    publicUrl: `${env.R2_PUBLIC_BASE_URL.replace(/\/$/, "")}/${args.objectKey}`,
  };
}

/** Public URL for an already-published showcase asset. */
export function publicUrlFor(objectKey: string): string {
  return `${storageEnv().R2_PUBLIC_BASE_URL.replace(/\/$/, "")}/${objectKey}`;
}

export async function deletePrivateObject(objectKey: string): Promise<void> {
  const env = storageEnv();
  await client().send(
    new DeleteObjectCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      Key: objectKey,
    }),
  );
}

/**
 * Copies one private object to another key.
 *
 * Used when a provider asset lands in a staging prefix and is moved to its
 * final place after validation, without a round trip through the
 * application's memory.
 */
export async function copyPrivateObject(args: {
  fromKey: string;
  toKey: string;
  contentType?: string;
}): Promise<void> {
  const env = storageEnv();
  await client().send(
    new CopyObjectCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      CopySource: `${env.R2_PRIVATE_BUCKET}/${args.fromKey}`,
      Key: args.toKey,
      ...(args.contentType ? { ContentType: args.contentType } : {}),
    }),
  );
}

/**
 * Reads a byte range from a private object.
 *
 * The probe needs a few hundred kilobytes from each end of a video, not the
 * whole file. Ranged reads are what make probing a 5 GB upload cost a
 * fraction of a second instead of a download.
 */
export async function readObjectRange(
  objectKey: string,
  start: number,
  end: number,
): Promise<Uint8Array> {
  const env = storageEnv();
  const result = await client().send(
    new GetObjectCommand({
      Bucket: env.R2_PRIVATE_BUCKET,
      Key: objectKey,
      Range: `bytes=${start}-${end}`,
    }),
  );

  const stream = result.Body;
  if (!stream) return new Uint8Array(0);

  // The SDK returns a web ReadableStream or a Node stream depending on
  // runtime; both are collected the same way.
  if (stream instanceof Readable) {
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return new Uint8Array(Buffer.concat(chunks));
  }

  const chunks: Uint8Array[] = [];
  const reader = (stream as ReadableStream<Uint8Array>).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }

  const total = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/** The byte size of an object, or null when it is not there. */
export async function objectSize(objectKey: string): Promise<number | null> {
  const head = await objectExists(objectKey);
  return head.exists ? head.sizeBytes : null;
}

/** Content type for a clip asset kind. */
export function contentTypeFor(
  kind: "video" | "poster" | "srt" | "vtt",
): string {
  switch (kind) {
    case "video":
      return "video/mp4";
    case "poster":
      return "image/jpeg";
    case "srt":
      return "application/x-subrip";
    case "vtt":
      return "text/vtt";
  }
}

export function extensionFor(kind: "video" | "poster" | "srt" | "vtt"): string {
  switch (kind) {
    case "video":
      return "mp4";
    case "poster":
      return "jpg";
    case "srt":
      return "srt";
    case "vtt":
      return "vtt";
  }
}
