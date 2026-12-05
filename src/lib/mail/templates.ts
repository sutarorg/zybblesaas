/**
 * Branded transactional email templates.
 *
 * Built as strings rather than React components deliberately: these render
 * inside task handlers and webhook processing, where pulling in a component
 * renderer would be a dependency for no benefit, and the output is HTML
 * email whose constraints (tables, inline styles, no external CSS) do not
 * match a web component's anyway.
 *
 * Colours are the same tokens the site uses — Electric Violet `#6745F5` as
 * the single accent on a near-white surface — so an email is recognisably
 * the same product.
 */

const VIOLET = "#6745F5";
const VIOLET_HOVER = "#4E32CB";
const INK = "#171525";
const BODY = "#646174";
const LINE = "#EAE8F0";
const SURFACE = "#F8F7FC";

const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

export type EmailContent = { subject: string; html: string; text: string };

/** Escapes user-supplied text before it goes near HTML. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function shell(args: {
  heading: string;
  body: string;
  action?: { label: string; href: string };
  footer?: string;
}): string {
  const action = args.action
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0">
         <tr><td style="border-radius:999px;background:${VIOLET}">
           <a href="${escapeHtml(args.action.href)}"
              style="display:inline-block;padding:13px 26px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px">
             ${escapeHtml(args.action.label)}
           </a>
         </td></tr>
       </table>`
    : "";

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:${SURFACE};font-family:${FONT}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${SURFACE};padding:32px 16px">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid ${LINE};border-radius:16px;overflow:hidden">
            <tr>
              <td style="padding:28px 32px 0">
                <p style="margin:0;font-size:17px;font-weight:700;letter-spacing:-0.02em;color:${INK}">
                  <span style="display:inline-block;width:22px;height:22px;border-radius:6px;background:${VIOLET};vertical-align:-4px"></span>
                  &nbsp;Zybble
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px 8px">
                <h1 style="margin:0;font-size:22px;line-height:1.3;letter-spacing:-0.02em;color:${INK}">
                  ${escapeHtml(args.heading)}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px">
                <div style="font-size:15px;line-height:1.65;color:${BODY}">${args.body}</div>
                ${action}
              </td>
            </tr>
            <tr>
              <td style="padding:8px 32px 28px">
                <p style="margin:0;font-size:12px;line-height:1.6;color:#7A778C">
                  ${escapeHtml(
                    args.footer ??
                      "Zybble — turn long videos into short clips with AI.",
                  )}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function wrap(subject: string, html: string, text: string): EmailContent {
  return { subject, html, text };
}

function para(text: string): string {
  return `<p style="margin:0 0 14px">${text}</p>`;
}

/* ---------------------------------------------------------------- templates */

export function welcomeEmail(name: string | null): EmailContent {
  const greeting = name ? `Welcome, ${escapeHtml(name)}.` : "Welcome to Zybble.";
  return wrap(
    "Welcome to Zybble",
    shell({
      heading: greeting,
      body:
        para(
          "Your account is ready. Credits are separate: there is no subscription and nothing renews. You buy a pack when you need one.",
        ) +
        para(
          "Upload one long recording and Zybble finds the moments worth sharing, reframes them and writes the captions.",
        ),
      action: { label: "Upload your first video", href: "{{APP_URL}}/dashboard/projects/new" },
    }),
    `${greeting}\n\nYour account is ready. Credits are separate: there is no subscription and nothing renews.\n\nUpload your first video: {{APP_URL}}/dashboard/projects/new`,
  );
}

export function purchaseEmail(args: {
  name: string | null;
  packName: string;
  credits: number;
  amountUsd: number;
  orderReference: string;
}): EmailContent {
  const heading = `${args.credits} credits added to your account`;
  return wrap(
    `Payment received — ${args.packName} pack`,
    shell({
      heading,
      body:
        para(
          `Thanks${args.name ? `, ${escapeHtml(args.name)}` : ""}. Your payment of <strong style="color:${INK}">$${args.amountUsd.toFixed(2)}</strong> went through and your balance has been updated.`,
        ) +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 18px;border:1px solid ${LINE};border-radius:12px">
           <tr>
             <td style="padding:14px 18px;font-size:14px;color:${BODY};border-bottom:1px solid ${LINE}">Package</td>
             <td style="padding:14px 18px;font-size:14px;color:${INK};font-weight:600;text-align:right;border-bottom:1px solid ${LINE}">${escapeHtml(args.packName)}</td>
           </tr>
           <tr>
             <td style="padding:14px 18px;font-size:14px;color:${BODY};border-bottom:1px solid ${LINE}">Credits</td>
             <td style="padding:14px 18px;font-size:14px;color:${INK};font-weight:600;text-align:right;border-bottom:1px solid ${LINE}">${args.credits}</td>
           </tr>
           <tr>
             <td style="padding:14px 18px;font-size:14px;color:${BODY}">Order reference</td>
             <td style="padding:14px 18px;font-size:14px;color:${INK};font-weight:600;text-align:right">${escapeHtml(args.orderReference)}</td>
           </tr>
         </table>` +
        para(
          "Credits do not expire. If a job ever fails, its reservation is returned in full.",
        ),
      action: { label: "Open your workspace", href: "{{APP_URL}}/dashboard" },
      footer: "Your receipt is available from the payment provider.",
    }),
    `Payment received.\n\n${args.packName} pack — ${args.credits} credits — $${args.amountUsd.toFixed(2)}\nOrder reference: ${args.orderReference}\n\nCredits do not expire.`,
  );
}

export function generationStartedEmail(args: {
  filename: string;
  clips: number;
}): EmailContent {
  return wrap(
    "Your video is being processed",
    shell({
      heading: "We've started on your video",
      body:
        para(
          `<strong style="color:${INK}">${escapeHtml(args.filename)}</strong> is in the queue. We are looking for up to ${args.clips} moments in it.`,
        ) +
        para(
          "You do not need to keep this page open. We'll write when it's finished, and you can see the current stage in your workspace at any time.",
        ),
      action: { label: "Watch the progress", href: "{{APP_URL}}/dashboard/generations" },
    }),
    `We've started on ${args.filename}. We're looking for up to ${args.clips} moments.\n\nTrack it: {{APP_URL}}/dashboard/generations`,
  );
}

export function generationCompletedEmail(args: {
  filename: string;
  clipCount: number;
  creditsCharged: number;
}): EmailContent {
  const clipWord = args.clipCount === 1 ? "clip" : "clips";
  return wrap(
    `Your clips are ready — ${args.clipCount} ${clipWord}`,
    shell({
      heading: `${args.clipCount} ${clipWord} ready to preview`,
      body:
        para(
          `We finished <strong style="color:${INK}">${escapeHtml(args.filename)}</strong> and found ${args.clipCount} ${clipWord} worth sharing.`,
        ) +
        para(
          `${args.creditsCharged} ${args.creditsCharged === 1 ? "credit was" : "credits were"} used, based on the length the processing service confirmed it handled. Anything held above that has been returned to your balance.`,
        ),
      action: { label: "Watch your clips", href: "{{APP_URL}}/dashboard/clips" },
    }),
    `${args.clipCount} ${clipWord} ready from ${args.filename}.\n\n${args.creditsCharged} credits used.\n\nWatch them: {{APP_URL}}/dashboard/clips`,
  );
}

export function generationFailedEmail(args: {
  filename: string;
  reason: string;
}): EmailContent {
  return wrap(
    "We couldn't finish that video",
    shell({
      heading: "That job didn't finish",
      body:
        para(
          `We weren't able to produce clips from <strong style="color:${INK}">${escapeHtml(args.filename)}</strong>.`,
        ) +
        para(escapeHtml(args.reason)) +
        para(
          "Nothing has been charged. Any credits held for this job have been returned to your balance in full.",
        ),
      action: { label: "Try again", href: "{{APP_URL}}/dashboard/projects/new" },
    }),
    `We couldn't finish ${args.filename}.\n\n${args.reason}\n\nNothing was charged and any held credits were returned.`,
  );
}

export function contactReceivedEmail(args: {
  name: string;
  subject: string;
  message: string;
}): EmailContent {
  return wrap(
    `New contact message: ${args.subject}`,
    shell({
      heading: args.subject,
      body:
        `<p style="margin:0 0 14px;font-size:13px;color:#7A778C">From ${escapeHtml(args.name)}</p>` +
        `<div style="padding:16px 18px;border:1px solid ${LINE};border-radius:12px;background:${SURFACE};font-size:15px;line-height:1.7;color:${INK}">${escapeHtml(
          args.message,
        ).replace(/\n/g, "<br>")}</div>`,
      footer: "Sent from the contact form on zybble.com.",
    }),
    `New contact message from ${args.name}\n\nSubject: ${args.subject}\n\n${args.message}`,
  );
}

export function contactAcknowledgementEmail(args: {
  name: string;
  subject: string;
}): EmailContent {
  return wrap(
    "We've got your message",
    shell({
      heading: `Thanks${args.name ? `, ${escapeHtml(args.name)}` : ""} — message received`,
      body:
        para(
          `We've received your message about <strong style="color:${INK}">${escapeHtml(
            args.subject,
          )}</strong> and it's with the team.`,
        ) +
        para(
          "Someone will reply by email. There is no ticket number to keep track of — replying to this thread reaches a person.",
        ),
      action: { label: "See how Zybble works", href: "{{APP_URL}}/how-it-works" },
      footer: "This is an acknowledgement of a message you sent. It is not a mailing list.",
    }),
    `Thanks — we've received your message about "${args.subject}". Someone will reply by email.`,
  );
}

/**
 * A message from the support widget inside the dashboard.
 *
 * Sent to the team, never to the customer: the widget already confirms
 * receipt on screen, and an acknowledgement email for every message would
 * be noise. The reply-to header carries the customer's address, so
 * answering the email answers the customer.
 */
export function supportMessageEmail(args: {
  name: string | null;
  replyEmail: string;
  message: string;
  pagePath: string | null;
  reference: string;
}): EmailContent {
  const who = args.name ? `${args.name} (${args.replyEmail})` : args.replyEmail;
  const where = args.pagePath ?? "the dashboard";
  return wrap(
    `Support message ${args.reference}`,
    shell({
      heading: "A customer needs help",
      body:
        `<p style="margin:0 0 14px;font-size:13px;color:#7A778C">From ${escapeHtml(
          who,
        )} · ${escapeHtml(where)} · reference ${escapeHtml(args.reference)}</p>` +
        `<div style="padding:16px 18px;border:1px solid ${LINE};border-radius:12px;background:${SURFACE};font-size:15px;line-height:1.7;color:${INK}">${escapeHtml(
          args.message,
        ).replace(/\n/g, "<br>")}</div>`,
      footer:
        "Sent from the support widget in the Zybble dashboard. Replying to this email answers the customer.",
    }),
    `Support message ${args.reference}\nFrom: ${who}\nPage: ${where}\n\n${args.message}`,
  );
}

export function passwordResetEmail(resetUrl: string): EmailContent {
  return wrap(
    "Reset your Zybble password",
    shell({
      heading: "Set a new password",
      body:
        para(
          "Someone asked to reset the password on your Zybble account. If that was not you, you can ignore this message — nothing has changed.",
        ) +
        para("This link works once and expires shortly."),
      action: { label: "Set a new password", href: resetUrl },
      footer: "For your security, never share this link with anyone.",
    }),
    `Set a new password: ${resetUrl}\n\nIf you didn't ask for this, you can ignore this message.`,
  );
}

/** Fills the app URL placeholder without leaking it into every call site. */
export function resolveAppUrl(content: EmailContent, appUrl: string): EmailContent {
  const url = appUrl.replace(/\/$/, "");
  return {
    subject: content.subject,
    html: content.html.replace(/\{\{APP_URL\}\}/g, url),
    text: content.text.replace(/\{\{APP_URL\}\}/g, url),
  };
}

export const BRAND = { VIOLET, VIOLET_HOVER, INK, BODY } as const;
