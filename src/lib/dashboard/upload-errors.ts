/**
 * What an upload failure should say.
 *
 * The three stages fail for different reasons and need different advice, so
 * each has its own function. The API's error `code` decides the wording
 * where there is one; the server's message is used as the detail, because it
 * was written for a customer in the first place.
 *
 * Pure functions with no dependencies, so they can be tested without a
 * browser or a server.
 */

export type UploadFailure = {
  /** Short headline. */
  title: string;
  /** What happened and what to do. */
  detail: string;
  /** False when sending the same request again cannot succeed. */
  retryable: boolean;
  /** True when the customer should be pointed at support rather than a retry. */
  support: boolean;
  /** Matches the server's log line. Shown so a report can be traced. */
  reference?: string;
};

/** Attaches the server's reference, if it sent one. */
function withReference(
  failure: UploadFailure,
  reference: string | undefined,
): UploadFailure {
  return reference ? { ...failure, reference } : failure;
}

const SUPPORT =
  "If this keeps happening, send us a message from the button in the corner and we will look at it.";

/**
 * Adds the reassurance exactly once.
 *
 * The server's own sentences for a failed write already end with it, so
 * appending blindly produced "Nothing was charged. Nothing was charged."
 */
function reassure(message: string): string {
  return /nothing was charged/i.test(message)
    ? message
    : `${message} Nothing was charged.`;
}

/** Step one: the server issues a destination for the file. */
export function describePrepareFailure(
  code: string | undefined,
  message: string,
  reference?: string,
): UploadFailure {
  switch (code) {
    case "not_configured":
      return withReference(
        {
          title: "Uploads aren't switched on yet.",
          detail: message,
          retryable: false,
          support: false,
        },
        reference,
      );
    case "store_unavailable":
      return withReference(
        {
          title: "Uploads aren't set up on this account yet.",
          detail: `${message} ${SUPPORT}`,
          retryable: false,
          support: true,
        },
        reference,
      );
    case "store_rejected":
      return withReference(
        {
          title: "The upload could not be prepared.",
          detail: `${message} ${SUPPORT}`,
          retryable: false,
          support: true,
        },
        reference,
      );
    case "not_found":
      return withReference(
        {
          title: "That project no longer exists.",
          detail: `${message} Choose a video again to start a new project.`,
          retryable: false,
          support: false,
        },
        reference,
      );
    case "unsupported_type":
      return withReference(
        {
          title: "That file type isn't supported.",
          detail: message,
          retryable: false,
          support: false,
        },
        reference,
      );
    case "invalid_request":
      return withReference(
        {
          title: "That file can't be uploaded.",
          detail: message,
          retryable: false,
          support: false,
        },
        reference,
      );
    case "record_conflict":
      return withReference(
        {
          title: "The upload could not be prepared.",
          detail: reassure(message),
          retryable: true,
          support: false,
        },
        reference,
      );
    default:
      return withReference(
        {
          title: "The upload could not be prepared.",
          detail: reassure(message),
          retryable: true,
          support: false,
        },
        reference,
      );
  }
}

/**
 * Step two: the browser sends the bytes straight to storage.
 *
 * `status` is the HTTP status storage answered with, or 0 when the request
 * never completed — a dropped connection, or a browser that refused the
 * cross-origin request before it was sent.
 */
export function describeTransferFailure(
  status: number,
  reference?: string,
): UploadFailure {
  if (status === 0) {
    return withReference(
      {
        title: "The file did not reach storage.",
        detail:
          "The connection failed before storage answered. Check your connection and try again — nothing was charged.",
        retryable: true,
        support: false,
      },
      reference,
    );
  }
  if (status === 403) {
    return withReference(
      {
        title: "Storage refused the upload.",
        detail:
          "The upload link is single-use and expires after 30 minutes, so an old one is refused. Start the upload again to get a fresh link — nothing was charged.",
        retryable: true,
        support: false,
      },
      reference,
    );
  }
  if (status === 413) {
    return withReference(
      {
        title: "Storage says the file is too large.",
        detail:
          "The limit is 5 GB. Split the recording into parts and upload each part as its own video. Nothing was charged.",
        retryable: false,
        support: false,
      },
      reference,
    );
  }
  if (status >= 500) {
    return withReference(
      {
        title: "Storage had a problem.",
        detail:
          "The file did not finish uploading. Wait a moment and try again — nothing was charged.",
        retryable: true,
        support: false,
      },
      reference,
    );
  }
  return withReference(
    {
      title: "The file did not finish uploading.",
      detail: `Storage answered ${status}. Try again — nothing was charged.`,
      retryable: true,
      support: false,
    },
    reference,
  );
}

/** Step three: the server checks the object landed and measures it. */
export function describeConfirmFailure(
  code: string | undefined,
  message: string,
  reference?: string,
): UploadFailure {
  switch (code) {
    case "not_uploaded":
      return withReference(
        {
          title: "The file hasn't arrived in storage yet.",
          detail: "Give it a moment and try again — nothing was charged.",
          retryable: true,
          support: false,
        },
        reference,
      );
    case "empty_file":
      return withReference(
        {
          title: "That file is empty.",
          detail: "Choose a different file. Nothing was charged.",
          retryable: false,
          support: false,
        },
        reference,
      );
    case "size_mismatch":
      return withReference(
        {
          title: "The file that arrived is not the file that was sent.",
          detail:
            "Start the upload again. If it happens more than once, the connection may be altering the file. Nothing was charged.",
          retryable: true,
          support: false,
        },
        reference,
      );
    case "store_unavailable":
    case "store_rejected":
      return withReference(
        {
          title: "The upload arrived but could not be recorded.",
          detail: `${message} ${SUPPORT}`,
          retryable: false,
          support: true,
        },
        reference,
      );
    default:
      return withReference(
        {
          title: "The upload arrived but could not be checked.",
          detail: reassure(message),
          retryable: true,
          support: false,
        },
        reference,
      );
  }
}
