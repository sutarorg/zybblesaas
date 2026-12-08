# API documentation

Every endpoint in the application. All responses use one shape:

```jsonc
{ "ok": true,  "data": { /* … */ } }
{ "ok": false, "error": { "code": "invalid_request", "message": "…" } }
```

Internal detail — Supabase error strings, provider payloads, stack traces — is
logged server-side and never returned.

A failure the customer may need to quote carries a short reference in the
error object — `"reference": "7F3A-91C2"` — which is the same value written
to the server log line for that request. Failures that are refused without a
log line (validation, rate limits) carry none.

---

## Authentication

| Endpoint | Auth | Notes |
| --- | --- | --- |
| `/api/contact` | Public | Rate-limited per IP |
| `/api/webhooks/*` | Signature | Verified per provider protocol |
| `/api/internal/*` | `CRON_SECRET` | Worker and scheduler |
| everything else | Session | `getUser()` revalidates the JWT |

A missing or invalid session returns `401`. A valid session without the
permission returns `403`. A record that exists but belongs to someone else
returns `404` — the same answer as one that does not exist.

---

## Uploads

### `POST /api/uploads/presign`

Issues a short-lived upload URL and creates the source record.

```jsonc
// request
{
  "filename": "episode-12.mp4",
  "contentType": "video/mp4",
  "sizeBytes": 402000000,
  "projectId": "uuid"          // optional; a project is created if omitted
}

// 201
{
  "ok": true,
  "data": {
    "sourceVideoId": "uuid",
    "projectId": "uuid",
    "objectKey": "users/<uid>/sources/<id>.mp4",
    "uploadUrl": "https://…presigned PUT…",
    "contentType": "video/mp4",
    "expiresAt": "2026-12-03T18:30:00.000Z",
    "maxBytes": 5368709120
  }
}
```

Validates the extension and MIME type against the provider's accepted set,
the size against the 5 GB limit, and derives the object key from the
**session**, never from the request.

| Status | Meaning |
| --- | --- |
| `400 unsupported_type` | Extension or content type is not accepted |
| `404 not_found` | The named project is not the caller's |
| `413` / `400` | Size exceeds the limit |

### `POST /api/uploads/complete`

Verifies the object actually landed.

```jsonc
// request
{ "sourceVideoId": "uuid", "objectKey": "users/…" }
```

Confirms the object exists in R2 and its size matches what was declared. A
browser claiming an upload is not evidence of one.

| Status | Meaning |
| --- | --- |
| `409 not_uploaded` | The bytes have not arrived yet |
| `422 empty_file` | Zero-byte object |
| `422 size_mismatch` | Larger than declared |

### `POST /api/uploads/multipart`

Starts a multipart upload for files large enough to need one. Returns the
upload id and presigned part URLs; `completeMultipart` finishes it.

### `POST /api/uploads/import`

Records a video the processing service will fetch from a link. There are no
bytes: nothing is uploaded, nothing is fetched here and nothing is charged —
the job is a separate step with its own hold.

```jsonc
// request
{
  "url": "https://www.youtube.com/watch?v=…",
  "projectId": "uuid",          // optional; a project is created if omitted
  "projectName": "Episode 12"   // optional; defaults to the video's name
}

// 201
{
  "ok": true,
  "data": {
    "sourceVideoId": "uuid",
    "projectId": "uuid",
    "label": "YouTube video",
    "kind": "platform",          // or "file", for a direct link to a video file
    "platform": "YouTube"        // null for a direct file link
  }
}
```

The link is checked against ClipSDK's own list — fifteen platforms and
direct MP4/MOV/WebM/MKV links — rather than sent to be refused: a page on a
platform the provider does not accept comes back as a failed job the
customer waited for, and a URL with a username and password in it would put
the customer's credentials into a request to a third party.

The record has no size, content type or storage key. `source_type` is `url`
and `upload_status` is `complete`, because there is nothing left to wait
for: what the provider makes of the link is the job's business, and a link
it cannot fetch fails the job and charges nothing.

| Status | Meaning |
| --- | --- |
| `400 invalid_request` | No URL, one longer than 4096 characters, or a malformed project id |
| `400 unsupported_link` | Not a platform or file link the provider accepts, not HTTPS, or carries credentials |
| `404 not_found` | The named project is not the caller's |

---

## Generations

### `POST /api/generations`

```jsonc
// request
{
  "sourceVideoId": "uuid",
  "params": {
    "clips": 8,
    "minSeconds": 15,
    "maxSeconds": 45,
    "aspect": "9:16",
    "reframe": "auto",
    "captions": true,
    "captionPreset": "bold",
    "captionStyle": { /* the preset's style; sent only once customised */ },
    "captionsCustomised": false,
    "bleep": false,
    "hook": true,
    "hookStyle": { /* the template's style */ },
    "hookCustomised": false,
    "quality": "standard",
    "language": "en",
    "prompt": "moments about pricing",
    "firstSeconds": null
  }
}
```

`params` is validated by `generationParamsSchema` — the same schema the
upload form uses — against ClipSDK's documented ranges (`clips` 1–20,
`min_seconds` 10–85, `max_seconds` 15–90 and at least 5 more than the
minimum, `first_seconds` 60–10800 and at least `min_seconds`). A crafted
request cannot reach the provider with a value the form would have refused.
`firstSeconds` is optional on the wire and defaults to `null`, the whole
video; only the part asked for is transcribed and billed. Then the source is
preflighted, credits are estimated, **reserved atomically**, and only then
does the job exist.

A source imported from a link (`source_type: "url"`) is priced differently,
because nothing about it can be measured before the provider fetches it.
The hold is the most a job can cost — up to three hours of source at the
higher clip-minute rate, or the part `firstSeconds` asks for — and the
`preflight` in the response says so rather than claiming a rate that may not
be the one the provider applies. Settlement charges what was processed and
releases the rest. The `409` and `422` rows below are about uploaded files.

```jsonc
// 201
{
  "ok": true,
  "data": {
    "generationId": "uuid",
    "status": "pending",
    "reservedCredits": 42,
    "estimatedCredits": 42,
    "preflight": {
      "standardRate": true,
      "elevatedReason": null,
      "willBeTruncated": false,
      "explanation": "This source is within the standard pricing envelope…"
    }
  }
}
```

| Status | Meaning |
| --- | --- |
| `400 invalid_request` | A field is outside the provider's range |
| `402 insufficient_credits` | The reservation was refused |
| `404 not_found` | The source video is not the caller's |
| `409 not_ready` | The upload has not completed |
| `422 source_too_long` | Beyond the 48-hour provider limit |

### `GET /api/generations`

The caller's jobs, newest first. `GET /api/generations/{id}` adds clips,
assets and the settled cost.

### `POST /api/generations/{id}/more`

Starts a follow-up job: more clips from the video of a finished job. The
processing service keeps a job's video for seven days and will clip it
again, skipping the moments that job already clipped, so the video is not
uploaded or sent again.

```jsonc
// request
{ "clips": 3, "minSeconds": 20, "maxSeconds": 60 }

// 201
{
  "ok": true,
  "data": {
    "generationId": "uuid",
    "status": "pending",
    "reservedCredits": 6,
    "estimatedCredits": 5,
    "fromGenerationId": "uuid"
  }
}
```

Only the three numbers that describe the new clips are taken from the
request. Every other setting is the earlier job's — including the part of
the video it used — and the merged result goes through
`generationParamsSchema`, so a crafted request cannot reach the provider
with a value the upload form would have refused.

The provider job id is read from the earlier generation and never accepted
from the request: a caller who could name any job id could have another
account's video clipped, and billed to Zybble.

The hold is priced from what the provider reported for the earlier job: its
length, and whether it billed at the higher clip-minute rate. The file is
not measured again, because it is not sent again.

| Status | Meaning |
| --- | --- |
| `400 invalid_request` | A field is missing or not an integer |
| `402 insufficient_credits` | The reservation was refused |
| `404 not_found` | That job is not the caller's |
| `409 not_available` | The job has not finished, its length is not on record, or the provider's seven days have passed |
| `422 invalid_settings` | The merged settings are outside the provider's ranges |

A follow-up the provider then refuses — the earlier job is past its week on
the provider's own clock, or is not one it would clip again — ends as
`FOLLOW_UP_REFUSED`: nothing ran, the hold is released, and the customer is
told to start a new job from their own file. The earlier job is not
affected.

No cancellation or retry endpoints: ClipSDK documents neither, and this
application does not pretend otherwise. Failure recovery is by starting a new
generation. A follow-up is not a retry — it cuts different moments from the
same video — and is offered only for a finished job the provider still has.

---

## Credits

| Endpoint | Returns |
| --- | --- |
| `GET /api/credits` | `{ available, reserved, lifetimePurchased, lifetimeSpent }` |
| `GET /api/credits/transactions?limit=&before=&kind=` | Paged ledger rows |

Balances never change in response to anything a browser does. `POST` on either
returns `405` with that said plainly.

---

## Checkout

### `POST /api/checkout`

```jsonc
// request
{ "pack": "starter" }        // slug only — never a product id or a price

// 201
{
  "ok": true,
  "data": {
    "orderId": "uuid",
    "checkoutUrl": "https://checkout.dodopayments.com/session/…",
    "checkoutUrlExpiresInHours": 24,
    "pack": { "slug": "starter", "name": "Starter", "priceUsd": 9, "credits": 100 },
    "expectedAmountCents": 900,
    "note": "Credits are added when the payment is confirmed, not when you return from checkout."
  }
}
```

The order row is created **before** the provider call and marked pending, so a
provider timeout leaves something reconcilable rather than nothing. If the
provider call fails, the row is closed as `failed` before the error is
returned — an order with no session can never be paid — and the answer is
`502 provider_error` ("The payment provider did not accept that request.
Nothing was charged.") or `503 not_configured` when a product id is missing.

`GET /api/checkout/{orderId}` returns the order status. It grants nothing; the
webhook does that.

```jsonc
// 200
{
  "ok": true,
  "data": {
    "orderId": "uuid",
    "pack": "starter",
    "credits": 100,
    "amountUsd": 9,
    "currency": "USD",
    "status": "pending",          // pending | paid | failed | refunded | disputed
    "fulfilledAt": null,
    "createdAt": "2026-12-05T10:00:00.000Z",
    "awaitingWebhook": true
  }
}
```

An order that does not exist and an order that belongs to someone else both
answer `404`.

---

## Clips

| Endpoint | Returns |
| --- | --- |
| `GET /api/clips` | Clip metadata and asset copy status. **No URLs.** |
| `GET /api/clips/{id}` | One clip. `?links=1` adds short-lived signed links |

Permanent links to private media are permanent leaks, so URLs are issued per
request after an ownership check and expire: `downloads` (MP4, poster, SRT,
VTT, saved under the clip's title) after ten minutes, and `playback` (the
video and poster served inline for the player) after an hour. A file that has
not finished copying is in neither.

---

## Contact

### `POST /api/contact`

```jsonc
{ "name": "…", "email": "…", "subject": "…", "message": "…" }
```

Validates with Zod, stores the message, emails the owner's inbox from
`CONTACT_INBOX_EMAIL`, and sends the sender an acknowledgement.

```jsonc
// 201
{
  "ok": true,
  "data": {
    "received": true,
    "deliveredToTeam": true,
    "reference": "uuid"
  }
}
```

`deliveredToTeam` is separate from `received` on purpose: a message can be
stored and fail to send, and the response must not claim the owner was
notified when they were not. The owner's address is never in a response.

Rate limited to 5 per IP per 10 minutes.

---

## Support

### `POST /api/support`

The in-app support widget. Requires an active session.

```jsonc
// request
{
  "message": "…",                 // 10–2000 characters
  "pagePath": "/dashboard/clips"  // optional; where the message was written
}

// 201
{
  "ok": true,
  "data": {
    "received": true,
    "deliveredToTeam": true,
    "recorded": true,
    "reference": "8F8B25D4",
    "message": "Thanks — your message has been sent to the team."
  }
}
```

The reply goes to the address on the account; there is no field for a
different one. `deliveredToTeam` says whether the email to
`CONTACT_INBOX_EMAIL` was sent;
`recorded` says whether the row was written to `support_messages`
(`db/migrations/0016_support_messages.sql`). Either one being true is a
success for the customer. Only when both failed does the request answer
`500`, with a reference and nothing else. Until migration 0016 is applied the
endpoint emails the team and answers `recorded: false`.

Rate limited to 5 messages per account per 10 minutes.

---

## Webhooks

### `POST /api/webhooks/clipsdk`

Handles `job.succeeded` and `job.failed`. Verifies `Clipsdk-Signature`, persists
the event, enqueues processing, and returns `200`. It does **not** download
video — the provider allows 15 seconds and the copying is a task.

Retries: 5 attempts at 0 s, 10 s, 1 min 10 s, 6 min 10 s and 36 min 10 s.
Duplicate deliveries are recognised by the provider's `Idempotency-Key`
(`<job id>:<outcome>`) and acknowledged without repeating work.

### `POST /api/webhooks/dodo`

Handles `payment.succeeded`, `payment.failed`, `payment.cancelled` and
refund/dispute events. Verified with the Dodo SDK's `unwrap` over the
Standard Webhooks signature (`webhook-id`, `webhook-timestamp`,
`webhook-signature`).

| Answer | When |
| --- | --- |
| `401` | The signature does not verify. Nothing about why is returned |
| `400` | The delivery verifies but is not the `{business_id, data, timestamp, type}` envelope |
| `200` | The event was already processed, is a duplicate of one in flight, or is a type we do not act on |
| `500` | The work failed for a reason that could pass — the event is recorded as `failed` and the provider is expected to deliver it again |

On `payment.succeeded`: finds the order by our reference in the checkout
metadata, then by the checkout session id — there is no third fallback —
checks that the account on the payment is the account on the order, **verifies
product id, amount and currency against the catalogue**, checks it is not
already fulfilled, grants credits with `purchase:<payment id>` as the
idempotency key, marks the order paid while `fulfilled_at` is still null, and
enqueues the confirmation email.

A payment that does not match its order is **refused and flagged as disputed**
rather than reconciled automatically, and a `payment.succeeded` with no
payment id or no matching order is flagged for a person, not retried.

`payment.failed` and `payment.cancelled` mark an unfulfilled order `failed`.
A refund or dispute queues a reconciliation task; it does **not** reverse
credits automatically.

30-second timeout; the handler acknowledges quickly and does the work through
the queue.

---

## Workers

### `POST /api/internal/worker`

`Authorization: Bearer <CRON_SECRET>`. Claims up to `?batch=N` tasks (default
5, maximum 25) atomically and runs each one.

Task types: `generation.submit`, `generation.processed`,
`generation.copy_assets`, `generation.settle`, `generation.reconcile`,
`email.send`, `uploads.cleanup`, `storage.delete`, `orders.reconcile`.

A failure schedules a retry with exponential backoff and a `dead` state once
attempts are exhausted — a dead-letter queue a human has to look at.

### `POST /api/internal/reconcile`

The same secret. Reclaims tasks stranded by a dead worker, polls generations
whose webhook never arrived, cleans up abandoned uploads, and finds orders
that never got a checkout session. **Nothing here grants credits or changes
money** — it only arranges for the work that would to run again.

---

## Administration

All under `/api/admin/*`. Each route names the permission it needs and calls
`requirePermission`, which resolves the caller's grant from `admin_roles` and
refuses anything the role does not hold. The permission ids are in
`lib/admin/permissions.ts`.

| Endpoint | Action | Audit entry |
| --- | --- | --- |
| `GET /api/admin/users?q=` | Search the customer directory | — |
| `POST /api/admin/users/{id}/suspend` | Block sign-in and processing | yes |
| `POST /api/admin/users/{id}/reactivate` | Restore access | yes |
| `POST /api/admin/users/{id}/notes` | Add an administrative note | yes |
| `POST /api/admin/credits/grant` | Promotional credits | yes |
| `POST /api/admin/credits/adjust` | Ledger correction | yes |
| `POST /api/admin/generations/{id}/retry` | Resubmit an identical job | yes |
| `POST /api/admin/generations/{id}/reconcile` | Re-read the provider record | yes |
| `POST /api/admin/payments/{id}/refund` | Record a refund or dispute | yes |
| `POST /api/admin/assets/{id}` | Delete a stored asset | yes |
| `POST /api/admin/webhooks/{id}/replay` | Re-process an event | yes |

Every one of them **requires a written reason of at least 12 characters**, and
the audit entry is written before the action takes effect. If the audit write
fails, the action is refused — an unrecorded administrative change is worse
than one that did not happen.

The entry comes after the checks that can refuse the action and before the
action itself, so a refusal is not logged as an attempt. An attempt that was
logged and then failed is followed by a second entry whose action ends in
`_failed` (`record_refund_incomplete` where part of the refund did land).

A read that fails is reported as `503 unavailable`, never as `404 not_found`:
a database error must not tell an administrator that a customer, a payment or
a job does not exist.

Manual credit operations create ledger rows. There is no endpoint anywhere
that edits a balance directly.

---

## Errors

| Status | Code | Meaning |
| --- | --- | --- |
| 400 | `invalid_request`, `invalid_json`, `unsupported_type` | The request is malformed |
| 401 | `unauthenticated`, `unauthorised` | No valid session or secret |
| 402 | `insufficient_credits` | The reservation was refused |
| 403 | `forbidden` | Signed in, but not permitted |
| 404 | `not_found` | Does not exist, or is not the caller's |
| 405 | `method_not_allowed` | Includes an `Allow` header |
| 409 | `not_ready`, `not_uploaded`, `conflict`, `self_target`, `not_retryable`, `already_refunded`, `not_refundable`, `refused` | State conflict |
| 422 | `empty_file`, `size_mismatch`, `source_too_long` | Valid request, unusable input |
| 429 | `rate_limited` | Includes `Retry-After` |
| 500 | `internal_error`, `audit_failed` | Logged server-side; generic message returned. `audit_failed` means the action was refused because it could not be recorded |
| 502 | `storage_unavailable` | Object storage refused; nothing was changed |
| 503 | `not_configured`, `unavailable` | A required integration is not set up, or a record could not be read |
