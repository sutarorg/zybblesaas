/**
 * Writes a customer can trigger from the browser.
 *
 * Client-safe by construction: every one calls an API route over `fetch`, so
 * this module imports no Supabase client and no `next/headers`. That matters
 * because the components that use these are client components, and a server
 * dependency would be dragged into the browser bundle.
 *
 * Each route authenticates and validates again on the server. The
 * client-side validation the forms already perform is a convenience; the
 * server's is the control.
 */
export type ActionResult<T = undefined> =
  | { status: "ok"; data: T }
  | { status: "error"; message: string }
  | { status: "unavailable"; message: string; audited: false };

const WRITE_UNAVAILABLE = (action: string): ActionResult<never> => ({
  status: "unavailable",
  message: `${action} isn't connected yet. Your input was validated but nothing was sent and nothing was stored.`,
  audited: false,
});

/** POSTs to an API route and folds the response into `ActionResult`. */
async function call<T>(
  path: string,
  body: unknown,
  action: string,
): Promise<ActionResult<T>> {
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

export const dashboardActions = {
  async createProject(name: string): Promise<ActionResult<{ id: string }>> {
    return call("/api/projects", { name }, "Creating a project");
  },

  async deleteProject(projectId: string): Promise<ActionResult> {
    return call(`/api/projects/${projectId}/delete`, {}, "Deleting a project");
  },

  async startUpload(args: {
    filename: string;
    contentType: string;
    sizeBytes: number;
    projectId?: string;
    projectName?: string;
  }): Promise<
    ActionResult<{
      uploadUrl: string;
      sourceVideoId: string;
      objectKey: string;
      /** Must be sent as `Content-Type` on the PUT; the signature covers it. */
      contentType: string;
    }>
  > {
    return call("/api/uploads/presign", args, "Preparing the upload");
  },

  /**
   * Tells the server the bytes landed, and gets back what the server
   * measured about the file. `durationSeconds` is the browser's own reading,
   * used only when the server cannot read the container.
   */
  async completeUpload(args: {
    sourceVideoId: string;
    objectKey: string;
    durationSeconds?: number | null;
  }): Promise<
    ActionResult<{
      source: {
        durationSeconds: number | null;
        measured: boolean;
        width: number | null;
        height: number | null;
        frameRate: number | null;
        bitrate: number | null;
        codec: string | null;
      };
    }>
  > {
    return call("/api/uploads/complete", args, "Confirming the upload");
  },

  async createGeneration(args: {
    sourceVideoId: string;
    clips: number;
    minSeconds: number;
    maxSeconds: number;
    aspect: "9:16" | "1:1" | "4:5" | "16:9";
    reframe: "auto" | "center" | "none";
    captions: "bold" | "karaoke" | "minimal" | "none";
    language?: string;
    prompt?: string;
  }): Promise<ActionResult<{ generationId: string; reservedCredits: number }>> {
    return call("/api/generations", args, "Starting a generation");
  },

  async cancelGeneration(): Promise<ActionResult> {
    return WRITE_UNAVAILABLE("Cancelling a generation");
  },

  async retryGeneration(): Promise<ActionResult<{ id: string }>> {
    return WRITE_UNAVAILABLE("Retrying a generation");
  },

  /** Re-renders one moment at a different ratio or caption style. */
  async recutClip(): Promise<ActionResult<{ id: string }>> {
    return WRITE_UNAVAILABLE("Re-rendering a clip");
  },

  async updateProfile(): Promise<ActionResult> {
    return WRITE_UNAVAILABLE("Saving your profile");
  },

  async deleteAccount(): Promise<ActionResult> {
    return WRITE_UNAVAILABLE("Account deletion");
  },
};
