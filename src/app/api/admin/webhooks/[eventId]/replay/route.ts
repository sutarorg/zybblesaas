import { connection } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/authz";
import { fail, ok, parseBody, toResponse } from "@/lib/api/respond";
import { createAdminClient } from "@/lib/supabase/admin";
import { logServerError } from "@/lib/api/log";
import { recordAudit } from "@/lib/admin/audit";
import { kickWorker } from "@/lib/queue/kick";

const schema = z.object({
  reason: z.string().trim().min(12).max(500),
});

/**
 * Replays a webhook event.
 *
 * A replay does not re-feed the stored event. What is stored is a summary
 * of what the provider said, not the job itself, and the handler that
 * records a finished job reads the job's clips, source and lock state —
 * none of which a summary carries. Feeding it back would record a result
 * that was never sent.
 *
 * So a replay asks the provider for the job again and applies whatever it
 * says now, through the same path the scheduled reconciliation uses. The
 * operator's reason makes it accountable, and it is gated to the owner tier:
 * replaying a provider event is the sort of thing that should require the
 * narrowest possible audience.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> },
) {
  // Request-scoped under Cache Components, which forbid the `dynamic`
  // segment config. These authenticate and write; none of it belongs at build.
  await connection();
  try {
    // `webhooks:replay` is held by the owner role alone (permissions.ts).
    const actor = await requirePermission("webhooks:replay");

    const { eventId } = await params;
    const parsed = await parseBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const db = createAdminClient();
    const { data: event, error: lookupError } = await db
      .from("webhook_events")
      .select("id, provider, event_type, related_record_id")
      .eq("id", eventId)
      .maybeSingle();

    // A read that failed is not a record that is missing: reporting it as
    // "does not exist" would tell the administrator something untrue, and
    // what follows is a write.
    if (lookupError) {
      logServerError("api.admin.webhooks.replay", lookupError, {
        eventId,
        stage: "lookup",
      });
      return fail(503, "unavailable", "That event could not be loaded. Nothing was replayed.");
    }
    if (!event) return fail(404, "not_found", "That event does not exist.");

    // Only a processing event can be replayed. A payment event cannot be:
    // its signature is not stored, and re-processing it would mean trusting
    // a payload this application cannot verify. Payments are corrected from
    // the payment record instead.
    if (event.provider !== "clipsdk" || !event.related_record_id) {
      return fail(
        409,
        "not_replayable",
        "Only a ClipSDK job event can be replayed. A payment event is reconciled from the payment record instead.",
      );
    }

    const { data: generation, error: generationError } = await db
      .from("generations")
      .select("id, status")
      .eq("provider_job_id", event.related_record_id)
      .maybeSingle();
    if (generationError) {
      logServerError("api.admin.webhooks.replay", generationError, {
        eventId,
        stage: "generation",
      });
      return fail(
        503,
        "unavailable",
        "The job this event belongs to could not be loaded. Nothing was replayed.",
      );
    }
    if (!generation) {
      return fail(
        409,
        "not_replayable",
        "No generation is linked to this event, so there is nothing to replay.",
      );
    }
    // A finished job is finished: asking the provider about it again would
    // queue work that changes nothing.
    if (generation.status === "completed" || generation.status === "failed") {
      return fail(
        409,
        "already_settled",
        `That job is already ${generation.status}, so replaying its event would change nothing.`,
      );
    }

    const recorded = await recordAudit({
      actor,
      action: "replay_webhook",
      resourceType: "webhook_event",
      resourceId: eventId,
      resourceLabel: `${event.provider} ${event.event_type}`,
      reason: parsed.data.reason,
      request,
    });
    if (!recorded) {
      return fail(500, "audit_failed", "The event was not replayed.");
    }

    const { enqueue } = await import("@/lib/queue/tasks");
    await enqueue({
      type: "generation.reconcile",
      payload: { generationId: generation.id },
      idempotencyKey: `replay:${eventId}:${crypto.randomUUID()}`,
    });

    // Queued, so it is replayed now, after this response.
    kickWorker("admin.webhooks.replay");

    return ok({ eventId, queued: true, generationId: generation.id });
  } catch (error) {
    return toResponse(error, "api/admin/webhooks.replay");
  }
}
