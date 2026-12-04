import { connection } from "next/server";

/**
 * TEMPORARY diagnostic — not part of the application.
 *
 * Reproduces the `source_videos` insert that `/api/uploads/presign` performs
 * and reports what the database says, so the "upload could not be prepared"
 * failure can be explained rather than guessed at. It runs only on preview
 * deployments, only with a one-off token, writes one project row plus one
 * source row and deletes both before returning.
 *
 * Delete this file once the cause is known.
 */

const TOKEN = "e746e891a4be2b74cd4653f67569cda0";

type Json = Record<string, unknown>;

function describeKey(key: string): string {
  if (key.startsWith("sb_secret_")) return `sb_secret (${key.length} chars)`;
  if (key.startsWith("eyJ")) {
    try {
      const payload = JSON.parse(
        Buffer.from(key.split(".")[1] ?? "", "base64url").toString("utf8"),
      ) as { role?: string; exp?: number };
      return `legacy JWT role=${payload.role ?? "?"} exp=${payload.exp ?? "?"}`;
    } catch {
      return "legacy JWT (undecodable)";
    }
  }
  return `other prefix=${key.slice(0, 4)} length=${key.length}`;
}

export async function GET(request: Request) {
  await connection();

  if (process.env.VERCEL_ENV === "production") {
    return new Response("Not found", { status: 404 });
  }
  if (new URL(request.url).searchParams.get("token") !== TOKEN) {
    return new Response("Not found", { status: 404 });
  }

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.SUPABASE_SECRET_KEY ?? "";
  const headers = { apikey: key, "Content-Type": "application/json" };
  const out: Json = {
    vercelEnv: process.env.VERCEL_ENV ?? null,
    key: describeKey(key),
    r2PrivateBucket: process.env.R2_PRIVATE_BUCKET ?? null,
    r2Endpoint: process.env.R2_ENDPOINT ?? "(derived)",
    r2AccountIdLength: process.env.R2_ACCOUNT_ID?.length ?? 0,
    r2AccessKeyIdLength: process.env.R2_ACCESS_KEY_ID?.length ?? 0,
    r2SecretLength: process.env.R2_SECRET_ACCESS_KEY?.length ?? 0,
    dodoEnvironment: process.env.DODO_PAYMENTS_ENVIRONMENT ?? null,
    dodoKeyLength: process.env.DODO_PAYMENTS_API_KEY?.length ?? 0,
    dodoProducts: [
      process.env.DODO_PRODUCT_STARTER,
      process.env.DODO_PRODUCT_CREATOR,
      process.env.DODO_PRODUCT_STUDIO,
    ].map((value) => (value ? `${value.slice(0, 4)}…(${value.length})` : null)),
    resendKeyLength: process.env.RESEND_API_KEY?.length ?? 0,
    resendFrom: process.env.RESEND_FROM_EMAIL ?? null,
    contactInbox: process.env.CONTACT_INBOX_EMAIL ?? null,
  };

  // ── schema as PostgREST sees it ────────────────────────────────────────
  try {
    const spec = (await fetch(`${base}/rest/v1/`, { headers }).then((r) =>
      r.json(),
    )) as {
      definitions?: Record<
        string,
        { required?: string[]; properties?: Record<string, Json> }
      >;
    };
    for (const table of ["source_videos", "projects", "profiles"]) {
      const definition = spec.definitions?.[table];
      out[`schema_${table}`] = definition
        ? {
            required: definition.required ?? [],
            columns: Object.fromEntries(
              Object.entries(definition.properties ?? {}).map(([name, column]) => [
                name,
                {
                  type: column.type,
                  format: column.format,
                  enum: column.enum,
                  default: column.default,
                  maxLength: column.maxLength,
                },
              ]),
            ),
          }
        : null;
    }
    out.tables = Object.keys(spec.definitions ?? {});
  } catch (error) {
    out.schemaError = String(error);
  }

  // ── row counts ─────────────────────────────────────────────────────────
  for (const table of [
    "profiles",
    "credit_accounts",
    "projects",
    "source_videos",
  ]) {
    const response = await fetch(`${base}/rest/v1/${table}?select=*&limit=0`, {
      headers: { apikey: key, Prefer: "count=exact", Range: "0-0" },
    });
    out[`count_${table}`] =
      response.headers.get("content-range") ?? `status ${response.status}`;
  }

  // ── the insert `/api/uploads/presign` performs ─────────────────────────
  try {
    const users = (await fetch(
      `${base}/auth/v1/admin/users?page=1&per_page=50`,
      { headers },
    ).then((r) => r.json())) as {
      users?: Array<{
        id: string;
        email_confirmed_at: string | null;
        created_at: string;
      }>;
    };
    const list = users.users ?? [];
    out.userCount = list.length;
    out.users = list.map((user) => ({
      id: user.id,
      confirmed: Boolean(user.email_confirmed_at),
      created: user.created_at,
    }));

    const user = list[0];
    if (user) {
      const projectResponse = await fetch(`${base}/rest/v1/projects`, {
        method: "POST",
        headers: { ...headers, Prefer: "return=representation" },
        body: JSON.stringify({ user_id: user.id, name: "zybble-probe" }),
      });
      const projectBody = await projectResponse.text();
      out.projectInsert = {
        status: projectResponse.status,
        body: projectBody.slice(0, 1200),
      };

      let projectId: string | undefined;
      try {
        const parsed = JSON.parse(projectBody) as Array<{ id?: string }>;
        projectId = Array.isArray(parsed) ? parsed[0]?.id : undefined;
      } catch {
        projectId = undefined;
      }

      if (projectId) {
        const sourceResponse = await fetch(`${base}/rest/v1/source_videos`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            id: crypto.randomUUID(),
            user_id: user.id,
            project_id: projectId,
            original_filename: "probe.mp4",
            mime_type: "video/mp4",
            size_bytes: 1024,
            r2_object_key: `users/${user.id}/sources/${crypto.randomUUID()}.mp4`,
            r2_bucket: process.env.R2_PRIVATE_BUCKET ?? "",
            source_type: "upload",
            upload_status: "pending",
          }),
        });
        out.sourceInsert = {
          status: sourceResponse.status,
          body: (await sourceResponse.text()).slice(0, 2000),
        };

        await fetch(
          `${base}/rest/v1/source_videos?project_id=eq.${projectId}`,
          { method: "DELETE", headers },
        );
        await fetch(`${base}/rest/v1/projects?id=eq.${projectId}`, {
          method: "DELETE",
          headers,
        });
        out.cleanedUp = true;
      }
    }
  } catch (error) {
    out.insertError = String(error);
  }

  return Response.json(out);
}
