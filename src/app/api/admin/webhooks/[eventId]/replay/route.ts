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
 * Idempotency keys make this safe in principle, and the operator's reason
 * makes it accountable. It is still gated to the owner tier: replaying a
 * payment event is the sort of thing that should require the narrowest
 * possible audience.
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
      .select("id, provider, event_type, payload, related_record_id")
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
      type: "generation.processed",
      payload: {
        jobId: event.related_record_id,
        event: event.event_type.includes("failed") ? "failed" : "succeeded",
        providerEventId: `${eventId}:replay`,
        job: event.payload,
      },
      idempotencyKey: `replay:${eventId}:${crypto.randomUUID()}`,
    });

    // Queued, so it is replayed now, after this response.
    kickWorker("admin.webhooks.replay");

    return ok({ eventId, queued: true });
  } catch (error) {
    return toResponse(error, "api.admin.webhooks.replay");
  }
}
