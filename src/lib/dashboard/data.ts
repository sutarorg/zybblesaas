import type {
  Account,
  Clip,
  CreditBalance,
  CreditTransaction,
  Generation,
  OverviewSummary,
  Project,
  Purchase,
  Query,
  SourceVideo,
} from "./types";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { currentUser } from "@/lib/authz";
import { ensureAccount } from "@/lib/auth/account";
import type { AuthMethods } from "@/lib/auth/methods";
import { readAuthMethods } from "@/lib/auth/methods.server";
import { logServerWarning } from "@/lib/api/log";
import type { Database, Json } from "@/lib/supabase/database.types";
import { readStoredParams } from "./clipsdk";
import { messageForJobFailure } from "@/lib/clipsdk/client";
import { elevatedFromPricingReason } from "@/lib/clipsdk/billing";
import { followUpFor } from "@/lib/clipsdk/follow-up";

/**
 * The data boundary for the authenticated application.
 *
 * This is the module Phase 4 built against and Phase 6 fills in. Every
 * function returns `Query<T>`, and every page already handles all five
 * states, so nothing above this line changed when the database arrived.
 *
 * Two behaviours are deliberate and must survive refactoring:
 *
 *  - **A failure is `error`, not `empty`.** A customer who cannot be told
 *     apart from a customer with nothing is the thing `Query` exists to
 *     prevent. When the database is unreachable the UI says so rather than
 *     presenting an empty workspace as though the account were new.
 *  - **Every query is scoped to the signed-in user.** `requireUser()` is
 *     called first, and the queries filter on the id it returns — never on
 *     one supplied by the caller.
 */

export { dashboardActions } from "./actions";
export type { ActionResult } from "./actions";

function unavailable<T>(reason: string): Query<T> {
  return { state: "unavailable", reason };
}

function failed<T>(message = "We couldn't load that. Try again in a moment."): Query<T> {
  return { state: "error", message };
}

function ready<T>(data: T): Query<T> {
  return { state: "ready", data };
}

/**
 * Runs a query and folds the result into the `Query` shape.
 *
 * Centralised so a thrown error and a returned error are handled the same
 * way, and so no caller accidentally treats a failed read as an empty list.
 */
async function run<T>(
  work: () => Promise<{ data: T | null; error: unknown }>,
  emptyWhen: (data: T) => boolean,
): Promise<Query<T>> {
  try {
    const { data, error } = await work();
    if (error) return failed<T>();
    if (data === null) return unavailable<T>(NO_BACKEND);
    if (emptyWhen(data)) return { state: "empty" } as unknown as Query<T>;
    return ready(data);
  } catch {
    return failed<T>();
  }
}

const NO_BACKEND =
  "No account data is connected. Supabase, R2, ClipSDK and Dodo Payments are wired in the backend phase.";

/**
 * QA-only state override.
 *
 * Opens the loading, empty and error branches for review and screenshots
 * without inventing a record. It forces *which* branch renders, never what
 * is in it, and it is inert in a production build so it cannot ship as a
 * backdoor.
 */
export type PreviewState = "loading" | "empty" | "error" | "unavailable";

export function resolvePreviewState(
  raw: string | string[] | undefined,
): PreviewState | null {
  if (process.env.NODE_ENV === "production") return null;
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (
    value === "loading" ||
    value === "empty" ||
    value === "error" ||
    value === "unavailable"
  ) {
    return value;
  }
  return null;
}

/**
 * Reads the override from a page's `searchParams`.
 *
 * In a production build this collapses to `return null` without touching the
 * promise, which matters: awaiting `searchParams` opts the route out of
 * prerendering under Cache Components. Call it inside a `<Suspense>`
 * boundary — in development it does await.
 */
export async function previewFrom(
  searchParams: Promise<Record<string, string | string[] | undefined>>,
): Promise<PreviewState | null> {
  if (process.env.NODE_ENV === "production") return null;
  return resolvePreviewState((await searchParams).__state);
}

export function applyPreview<T>(
  query: Query<T>,
  preview: PreviewState | null,
): Query<T> {
  if (!preview) return query;
  if (preview === "loading") return { state: "loading" };
  if (preview === "empty") return { state: "empty" };
  if (preview === "error") {
    return {
      state: "error",
      message: "We couldn't load this. Try again in a moment.",
    };
  }
  return unavailable<T>(NO_BACKEND);
}

/* ---------------------------------------------------------------- reads */

export const dashboardData = {
  async account(): Promise<Query<Account>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    try {
      const supabase = await createClient();
      const read = () =>
        supabase
          .from("profiles")
          .select("id, full_name, email, avatar_url, created_at, email_confirmed_at")
          .eq("id", user.id)
          .maybeSingle();

      let { data, error } = await read();
      if (error) return failed<Account>();

      // A signed-in customer with no profile row is an account that was
      // created before the trigger in migration 0015 existed, not an
      // unavailable backend. Create the row and read it again.
      if (!data) {
        await ensureAccount(user);
        ({ data, error } = await read());
        if (error) return failed<Account>();
      }
      if (!data) return unavailable(NO_BACKEND);

      return ready<Account>({
        id: data.id,
        fullName: data.full_name ?? "",
        email: data.email,
        avatarUrl: data.avatar_url,
        createdAt: data.created_at,
        emailConfirmedAt: data.email_confirmed_at,
      });
    } catch {
      return failed<Account>();
    }
  },

  /**
   * Which ways the signed-in customer can sign in.
   *
   * Read from the verified user record, never from a request: the security
   * page uses it to decide between Set password and Change password, and a
   * mode chosen from anything the browser supplied would let a visitor pick
   * which fields they are asked for. `lib/auth/methods.ts` says what the
   * answer is derived from and where it cannot be exact.
   */
  async authMethods(): Promise<Query<AuthMethods>> {
    // `connection()` first, and outside the `try`: its rejection while the
    // static shell is being prepared is how the framework falls back to the
    // Suspense boundary above this read, and catching it would fill that
    // boundary with an error state instead.
    await connection();
    try {
      const methods = await readAuthMethods();
      return methods ? ready(methods) : unavailable(NO_BACKEND);
    } catch {
      return failed<AuthMethods>();
    }
  },

  async overview(): Promise<Query<OverviewSummary>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    try {
      const supabase = await createClient();

      const readBalance = () =>
        supabase
          .from("credit_accounts")
          .select("available, reserved, lifetime_purchased, lifetime_spent")
          .eq("user_id", user.id)
          .maybeSingle();

      const [
        balance,
        { count: generations, error: generationsError },
        { count: clips, error: clipsError },
        { count: active, error: activeError },
      ] = await Promise.all([
        readBalance(),
        supabase
          .from("generations")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("clips")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("generations")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .in("status", ["pending", "queued", "processing", "copying"]),
      ]);

      // A read that failed is not a zero. The figures on this page are
      // claims about the account, so a failed query must not become "0
      // credits, 0 generations" — which is exactly what a customer with a
      // genuinely empty account sees.
      if (generationsError || clipsError || activeError) return failed();
      if (balance.error) return failed<OverviewSummary>();

      let account = balance.data;
      if (!account) {
        // A missing balance row is a pre-0015 account, not an unavailable
        // backend — see `account()`.
        await ensureAccount(user);
        const reread = await readBalance();
        if (reread.error) return failed<OverviewSummary>();
        account = reread.data;
      }
      if (!account) {
        // Not an empty balance: a read that saw nothing at all. Every
        // customer has the row (migration 0015) and may read their own
        // (migration 0020), so a read that cannot see it is a database that
        // is not letting the owner see it — and it must not pass for an
        // account with nothing in it.
        logServerWarning(
          "lib/dashboard/data",
          new Error("No credit balance is visible to the signed-in customer"),
          { userId: user.id, stage: "overview.balance" },
        );
        return unavailable(NO_BACKEND);
      }

      return ready<OverviewSummary>({
        credits: {
          available: account.available,
          reserved: account.reserved,
          lifetimePurchased: account.lifetime_purchased,
          lifetimeSpent: account.lifetime_spent,
        },
        totalGenerations: generations ?? 0,
        totalClips: clips ?? 0,
        activeGenerations: active ?? 0,
      });
    } catch {
      return failed();
    }
  },

  async credits(): Promise<Query<CreditBalance>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    try {
      const supabase = await createClient();
      const read = () =>
        supabase
          .from("credit_accounts")
          .select("available, reserved, lifetime_purchased, lifetime_spent")
          .eq("user_id", user.id)
          .maybeSingle();

      let { data, error } = await read();
      if (error) return failed<CreditBalance>();

      // See `account()`: a missing balance row is a pre-0015 account.
      if (!data) {
        await ensureAccount(user);
        ({ data, error } = await read());
        if (error) return failed<CreditBalance>();
      }
      if (!data) {
        // See `overview()`: a balance the signed-in customer cannot see is
        // not a balance of zero, and the difference is the whole point of
        // `Query`.
        logServerWarning(
          "lib/dashboard/data",
          new Error("No credit balance is visible to the signed-in customer"),
          { userId: user.id, stage: "credits.balance" },
        );
        return unavailable(NO_BACKEND);
      }

      return ready<CreditBalance>({
        available: data.available,
        reserved: data.reserved,
        lifetimePurchased: data.lifetime_purchased,
        lifetimeSpent: data.lifetime_spent,
      });
    } catch {
      return failed<CreditBalance>();
    }
  },

  async creditTransactions(): Promise<Query<CreditTransaction[]>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    return run(
      async () => {
        const supabase = await createClient();
        return supabase
          .from("credit_ledger")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100);
      },
      (rows) => rows.length === 0,
    ).then((query) =>
      query.state === "ready"
        ? ready<CreditTransaction[]>(
            query.data.map((row) => ({
              id: row.id,
              kind: row.kind,
              amount: row.amount,
              balanceAfter: row.balance_after,
              createdAt: row.created_at,
              description: row.description,
              generationId: row.generation_id,
              orderId: row.checkout_order_id,
            })),
          )
        : query,
    );
  },

  async projects(): Promise<Query<Project[]>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("projects")
        .select("*, source_videos(count), generations(count), clips(count)")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (error) return failed<Project[]>();
      if (!data || data.length === 0) return { state: "empty" };

      return ready<Project[]>(
        data.map((row) => ({
          id: row.id,
          name: row.name,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          sourceVideoCount: row.source_videos?.[0]?.count ?? 0,
          generationCount: row.generations?.[0]?.count ?? 0,
          clipCount: row.clips?.[0]?.count ?? 0,
          latestStatus: null,
        })),
      );
    } catch {
      return failed<Project[]>();
    }
  },

  async project(projectId: string): Promise<Query<Project>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) return failed<Project>();
      // A project belonging to someone else must look exactly like one that
      // does not exist.
      if (!data) return { state: "empty" };

      return ready<Project>({
        id: data.id,
        name: data.name,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        sourceVideoCount: 0,
        generationCount: 0,
        clipCount: 0,
        latestStatus: null,
      });
    } catch {
      return failed<Project>();
    }
  },

  async sourceVideos(projectId: string): Promise<Query<SourceVideo[]>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    return run(
      async () => {
        const supabase = await createClient();
        return supabase
          .from("source_videos")
          .select("*")
          .eq("project_id", projectId)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
      },
      (rows) => rows.length === 0,
    ).then((query) =>
      query.state === "ready"
        ? ready<SourceVideo[]>(
            query.data.map((row) => ({
              id: row.id,
              projectId: row.project_id,
              filename: row.original_filename,
              durationSeconds: row.duration_seconds,
              sizeBytes: row.size_bytes,
              uploadedAt: row.created_at,
              origin: row.source_type,
              sourceUrl: row.source_url,
              posterUrl: null,
            })),
          )
        : query,
    );
  },

  /**
   * The account's generations, newest first — or one project's, when
   * `projectId` is given. A detail page that shows every job in the account
   * under the heading "this project" is worse than an empty list.
   */
  async generations(
    filter: { projectId?: string } = {},
  ): Promise<Query<Generation[]>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    return run(
      async () => {
        const supabase = await createClient();
        const query = supabase
          .from("generations")
          .select("*, projects(name), source_videos(*)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(50);
        return filter.projectId
          ? query.eq("project_id", filter.projectId)
          : query;
      },
      (rows) => rows.length === 0,
    ).then((query) =>
      query.state === "ready"
        ? ready<Generation[]>(query.data.map(mapGeneration))
        : query,
    );
  },

  async generation(generationId: string): Promise<Query<Generation>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("generations")
        .select("*, projects(name), source_videos(*)")
        .eq("id", generationId)
        .maybeSingle();

      if (error) return failed<Generation>();
      if (!data || (data as { user_id?: string }).user_id !== user.id) {
        return { state: "empty" };
      }

      return ready<Generation>(mapGeneration(data));
    } catch {
      return failed<Generation>();
    }
  },

  /**
   * The account's clips, newest first — or one job's, or one project's, when
   * a filter is given. Ownership is still enforced by row-level security;
   * the filter only narrows what is shown.
   */
  async clips(
    filter: { generationId?: string; projectId?: string } = {},
  ): Promise<Query<Clip[]>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    try {
      const supabase = await createClient();
      let query = supabase
        .from("clips")
        .select("*, clip_assets(*), generations(project_id), projects(name)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (filter.generationId) {
        query = query.eq("generation_id", filter.generationId);
      }
      if (filter.projectId) {
        query = query.eq("project_id", filter.projectId);
      }

      const { data, error } = await query;

      if (error) return failed<Clip[]>();
      if (!data || data.length === 0) return { state: "empty" };

      return ready<Clip[]>(data.map(mapClip));
    } catch {
      return failed<Clip[]>();
    }
  },

  async clip(clipId: string): Promise<Query<Clip>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("clips")
        .select("*, clip_assets(*), generations(project_id), projects(name)")
        .eq("id", clipId)
        .maybeSingle();

      if (error) return failed<Clip>();
      if (!data || (data as { user_id?: string }).user_id !== user.id) {
        return { state: "empty" };
      }

      return ready<Clip>(mapClip(data));
    } catch {
      return failed<Clip>();
    }
  },

  async purchases(): Promise<Query<Purchase[]>> {
    const user = await currentUser().catch(() => null);
    if (!user) return unavailable(NO_BACKEND);

    return run(
      async () => {
        const supabase = await createClient();
        return supabase
          .from("checkout_orders")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(50);
      },
      (rows) => rows.length === 0,
    ).then((query) =>
      query.state === "ready"
        ? ready<Purchase[]>(
            query.data.map((row) => ({
              id: row.id,
              orderReference: row.id.slice(0, 12).toUpperCase(),
              packName: packLabel(row.pack_slug),
              amountUsd: Number(row.amount_usd),
              creditsGranted: row.credits,
              status: row.status,
              createdAt: row.created_at,
              // Dodo hosts the receipt; we do not store its contents.
              receiptUrl: null,
            })),
          )
        : query,
    );
  },
};

function packLabel(slug: string): string {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}

/* -------------------------------------------------------------- mapping */

type JoinedGeneration = Database["public"]["Tables"]["generations"]["Row"] & {
  projects?: { name: string } | null;
  source_videos?: Database["public"]["Tables"]["source_videos"]["Row"] | null;
};

function mapGeneration(row: JoinedGeneration): Generation {
  const source = row.source_videos;
  const metadata = (row.provider_metadata ?? {}) as {
    created_at?: unknown;
    pricing?: { reason?: string | null } | null;
  };
  // The provider's own creation time is what its seven days are counted
  // from; when an older row has none, the time we sent it is the next best.
  const jobCreatedAt =
    typeof metadata.created_at === "string"
      ? metadata.created_at
      : (row.submitted_at ?? row.created_at);

  return {
    id: row.id,
    projectId: row.project_id,
    projectName: row.projects?.name ?? "",
    sourceVideo: {
      id: source?.id ?? row.source_video_id,
      projectId: row.project_id,
      filename: source?.original_filename ?? "source video",
      durationSeconds: source?.duration_seconds ?? null,
      sizeBytes: source?.size_bytes ?? null,
      uploadedAt: source?.created_at ?? row.created_at,
      origin: source?.source_type ?? "upload",
      sourceUrl: source?.source_url ?? null,
      posterUrl: null,
    },
    status: row.status,
    createdAt: row.created_at,
    completedAt: row.completed_at,
    params: readStoredParams(row.params),
    clipCount: row.clip_count,
    creditsReserved: row.credits_reserved,
    creditsCharged: row.credits_settled,
    failure: row.provider_error_code
      ? {
          code: row.provider_error_code,
          message: messageForJobFailure(
            row.provider_error_code,
            "This job did not complete. Nothing was charged.",
          ),
          // A job the provider lost or timed out is not the customer's
          // fault and runs again from the same file.
          retryable:
            row.provider_error_code === "TIMEOUT" ||
            row.provider_error_code === "INTERNAL" ||
            row.provider_error_code === "JOB_EXPIRED",
        }
      : null,
    timeline: timelineFor(row),
    fromGenerationId: row.from_generation_id,
    followUp: followUpFor({
      status: row.status,
      providerJobId: row.provider_job_id,
      jobCreatedAt,
      sourceDurationSeconds: row.source_duration_seconds,
      elevated: elevatedFromPricingReason(
        metadata.pricing?.reason ?? row.pricing_reason,
      ),
    }),
  };
}

function timelineFor(
  row: Database["public"]["Tables"]["generations"]["Row"],
): Generation["timeline"] {
  const order: Generation["status"][] = [
    "pending",
    "queued",
    "processing",
    "copying",
    "completed",
  ];
  const terminal = row.status === "failed" || row.status === "cancelled";
  const currentIndex = order.indexOf(row.status);

  return order.map((status, index) => ({
    status,
    enteredAt:
      terminal && currentIndex < index
        ? null
        : index === 0
          ? row.created_at
          : index <= currentIndex
            ? row.updated_at
            : null,
    note: null,
  }));
}

type JoinedClip = Database["public"]["Tables"]["clips"]["Row"] & {
  clip_assets?: Database["public"]["Tables"]["clip_assets"]["Row"][];
  projects?: { name: string } | null;
};

function mapClip(row: JoinedClip): Clip {
  const assets = row.clip_assets ?? [];
  const assetFor = (kind: string) => assets.find((asset) => asset.kind === kind);

  return {
    id: row.id,
    generationId: row.generation_id,
    projectId: row.project_id,
    projectName: row.projects?.name ?? "",
    title: row.title ?? "Untitled clip",
    score: row.score,
    scoreReason: row.score_reason,
    startSeconds: row.start_seconds,
    endSeconds: row.end_seconds,
    durationSeconds: row.duration_seconds,
    aspect: row.aspect,
    posterUrl: null,
    mp4Url: null,
    srtUrl: null,
    vttUrl: null,
    transcript: row.transcript,
    caption: row.post_caption,
    createdAt: row.created_at,
    // Exposed so the UI can say whether a file is ready to download without
    // pretending a link exists.
    assets: assets.map((asset) => ({
      kind: asset.kind,
      status: asset.copy_status,
      sizeBytes: asset.size_bytes,
    })),
    hasVideo: Boolean(assetFor("video")),
  };
}

export type { Json };
