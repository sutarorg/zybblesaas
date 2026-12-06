import { connection } from "next/server";
import { requireUser } from "@/lib/authz";
import { fail, ok, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { messageForJobFailure } from "@/lib/clipsdk/client";

/**
 * One generation, with its clips and the cost as it stands.
 *
 * Everything shown here is the server's record. The status, the stage and
 * the credit figures are written by the pipeline, not accepted from the
 * browser — so what a customer reads is what actually happened.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {

  // Marks the handler as request-scoped under Cache Components, which
  // forbid the `dynamic` segment config. These routes authenticate a caller
  // and call external services; none of that can happen at build time.
  await connection();

  try {

    const user = await requireUser();
    const { id } = await params;
    const db = createAdminClient();

    const { data: generation, error } = await db
      .from("generations")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) return fail(500, "internal_error", "That job could not be loaded.");
    if (!generation || generation.user_id !== user.id) {
      return fail(404, "not_found", "That job does not exist.");
    }

    const { data: clips } = await db
      .from("clips")
      .select("*")
      .eq("generation_id", id)
      .order("rank", { ascending: true });

    const clipIds = (clips ?? []).map((clip) => clip.id);
    const { data: assets } = clipIds.length
      ? await db.from("clip_assets").select("*").in("clip_id", clipIds)
      : { data: [] as never[] };

    return ok({
      generation: {
        id: generation.id,
        status: generation.status,
        stage: generation.provider_stage,
        params: generation.params,
        sourceDurationSeconds: generation.source_duration_seconds,
        pricingBasis: generation.pricing_basis,
        pricingReason: generation.pricing_reason,
        providerCostUsd: generation.provider_cost_usd,
        creditsReserved: generation.credits_reserved,
        creditsSettled: generation.credits_settled,
        financiallySettled: generation.financially_settled,
        outputCopyStatus: generation.output_copy_status,
        providerErrorCode: generation.provider_error_code,
        // The provider's own message is kept on the record for support but
        // is written for an engineer and can name internal hosts, so what
        // leaves the server is the sentence for that code.
        providerErrorMessage: generation.provider_error_code
          ? messageForJobFailure(
              generation.provider_error_code,
              "This job did not complete. Nothing was charged.",
            )
          : null,
        clipCount: generation.clip_count,
        createdAt: generation.created_at,
        submittedAt: generation.submitted_at,
        completedAt: generation.completed_at,
      },
      clips: clips ?? [],
      assets: assets ?? [],
    });
  } catch (error) {
    return toResponse(error, "api/generations/detail");
  }
}
