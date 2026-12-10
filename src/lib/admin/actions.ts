/**
 * Administrative writes, callable from the browser.
 *
 * Client-safe for the same reason as the customer actions: each one calls an
 * API route over `fetch`, which authenticates the caller, checks the
 * administrator's role server-side, records an audit entry and only then
 * acts. Nothing here trusts a value from the request about who is asking.
 */
export type AdminActionResult<T = undefined> =
  | { status: "ok"; data: T }
  | { status: "error"; message: string }
  | { status: "unavailable"; message: string; audited: false };

/**
 * The failure message, safely.
 *
 * Write results are a three-way union where the `ok` branch carries no
 * message. Call sites that read `.message` without narrowing first cannot
 * compile, which is the correct outcome — this helper exists so the ones
 * that only want a message do not have to open a conditional for it.
 */
export function actionMessage(
  outcome: AdminActionResult<unknown>,
  fallback = "That did not go through.",
): string {
  return outcome.status === "ok" ? fallback : outcome.message;
}


async function call<T>(
  path: string,
  body: unknown,
  action: string,
): Promise<AdminActionResult<T>> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const payload = (await response.json().catch(() => null)) as
      | { ok: true; data: T }
      | { ok: false; error?: { message?: string } }
      | null;

    if (payload?.ok) return { status: "ok", data: payload.data };
    return {
      status: "error",
      message: payload?.error?.message ?? `${action} did not go through.`,
    };
  } catch {
    return {
      status: "error",
      message: `${action} could not reach the server. Nothing was changed.`,
    };
  }
}

export const adminActions = {
  async suspendUser(userId: string, reason: string) {
    return call(`/api/admin/users/${userId}/suspend`, { reason }, "Suspending an account");
  },

  async reactivateUser(userId: string, reason: string) {
    return call(`/api/admin/users/${userId}/reactivate`, { reason }, "Reactivating an account");
  },

  async grantCredits(userId: string, amount: number, reason: string) {
    return call(
      "/api/admin/credits/grant",
      { userId, amount, reason },
      "Granting promotional credits",
    );
  },

  async adjustCredits(userId: string, amount: number, reason: string) {
    return call(
      "/api/admin/credits/adjust",
      { userId, amount, reason },
      "Adjusting a credit balance",
    );
  },

  async addNote(userId: string, body: string) {
    return call(`/api/admin/users/${userId}/notes`, { body }, "Adding an administrative note");
  },

  async retryGeneration(generationId: string, reason: string) {
    return call(
      `/api/admin/generations/${generationId}/retry`,
      { reason },
      "Retrying a generation",
    );
  },

  async reconcileGeneration(generationId: string, reason: string) {
    return call(
      `/api/admin/generations/${generationId}/reconcile`,
      { reason },
      "Reconciling against the provider",
    );
  },

  async deleteAsset(assetId: string, reason: string) {
    return call(`/api/admin/assets/${assetId}`, { reason }, "Deleting a stored asset");
  },

  async replayWebhook(eventId: string, reason: string) {
    return call(`/api/admin/webhooks/${eventId}/replay`, { reason }, "Replaying a webhook event");
  },

  async recordRefund(paymentId: string, reason: string) {
    return call(`/api/admin/payments/${paymentId}/refund`, { reason }, "Recording a refund");
  },

  async updateShowcaseItem(
    id: string,
    changes: Record<string, unknown>,
    reason: string,
  ) {
    return call(
      "/api/admin/content/showcase",
      { id, changes, reason },
      "Updating a showcase clip",
    );
  },

  async createShowcaseItem(
    create: {
      title: string;
      category: string;
      durationSeconds: number;
      width: number;
      height: number;
      src: string;
      poster: string;
      alt: string;
    },
    reason: string,
  ) {
    return call<{ record: unknown }>(
      "/api/admin/content/showcase",
      { create, reason },
      "Adding a showcase clip",
    );
  },

  async updateTestimonial(
    id: string,
    changes: Record<string, unknown>,
    reason: string,
  ) {
    return call(
      "/api/admin/content/testimonials",
      { id, changes, reason },
      "Updating a testimonial",
    );
  },

  async updateBrandLogo(
    id: string,
    changes: Record<string, unknown>,
    reason: string,
  ) {
    return call(
      "/api/admin/content/brand-logos",
      { id, changes, reason },
      "Updating a brand logo entry",
    );
  },

  async updateSetting(key: string, value: string, reason: string) {
    return call(
      "/api/admin/settings",
      { key, value, reason },
      "Changing an application setting",
    );
  },

  async markContactRead(submissionId: string, read = true) {
    return call(
      `/api/admin/contact-submissions/${submissionId}/read`,
      { read },
      "Marking a submission as read",
    );
  },
};
