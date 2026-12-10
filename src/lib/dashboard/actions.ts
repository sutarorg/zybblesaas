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
import type { GenerationParams } from "./clipsdk";

export type ActionResult<T = undefined> =
  | { status: "ok"; data: T }
  /**
   * The request was made and the server refused it. `code` is the API's
   * error code, which is what tells one refusal from another — "the service
   * is not set up" is a different situation from "try again".
   */
  | {
      status: "error";
      message: string;
      code?: string;
      httpStatus?: number;
      /** Matches the server's log line for this failure, when it has one. */
      reference?: string;
    }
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
      | {
          ok: false;
          error?: { code?: string; message?: string; reference?: string };
        }
      | null;

    if (payload?.ok) return { status: "ok", data: payload.data };

    return {
      status: "error",
      message: payload?.error?.message ?? `${action} did not go through.`,
      code: payload?.error?.code,
      httpStatus: response.status,
      reference: payload?.error?.reference,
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

  /**
   * Records a video the processing service will fetch from a link. Nothing is
   * uploaded and nothing is charged; the job is a separate step.
   */
  async importLink(args: {
    url: string;
    projectId?: string;
    projectName?: string;
  }): Promise<
    ActionResult<{
      sourceVideoId: string;
      projectId: string;
      /** What the video is called in the customer's lists. */
      label: string;
      kind: "platform" | "file";
      platform: string | null;
    }>
  > {
    return call("/api/uploads/import", args, "Adding the link");
  },

  /**
   * Starts a job. `params` is validated on the server by the same schema the
   * form uses, so what is sent here is a convenience, not the control.
   */
  async createGeneration(args: {
    sourceVideoId: string;
    params: GenerationParams;
  }): Promise<ActionResult<{ generationId: string; reservedCredits: number }>> {
    return call("/api/generations", args, "Starting a generation");
  },

  /**
   * More clips from the video of a finished job. The provider keeps a job's
   * video for seven days and skips the moments that job already clipped, so
   * the video is not sent again.
   */
  async createMoreClips(args: {
    generationId: string;
    clips: number;
    minSeconds: number;
    maxSeconds: number;
  }): Promise<
    ActionResult<{
      generationId: string;
      reservedCredits: number;
      fromGenerationId: string;
    }>
  > {
    return call(
      `/api/generations/${args.generationId}/more`,
      {
        clips: args.clips,
        minSeconds: args.minSeconds,
        maxSeconds: args.maxSeconds,
      },
      "Starting the job",
    );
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

  /**
   * Records, on the server, that this account now has a password created
   * through Zybble's Set password form.
   *
   * The password itself was already set through the customer's own session
   * before this is called. No password travels in this request, and no user
   * id either: the route takes the account from the verified session, so
   * this call can only ever describe the caller's own account.
   *
   * A failure here does not mean the password was not created — the panel
   * says so and offers to record it again.
   */
  async recordPasswordCreated(): Promise<ActionResult> {
    return call(
      "/api/auth/password-state",
      { hasPassword: true },
      "Recording your password",
    );
  },
};
