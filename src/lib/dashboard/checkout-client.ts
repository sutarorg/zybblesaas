/**
 * Starting a purchase from the browser.
 *
 * One function for every place a customer can press a buy button, so the
 * request, the redirect and the failure wording cannot drift between the
 * credits page and the top-up dialog.
 *
 * It never marks anything paid. Credits arrive from the signed webhook, which
 * is why the page can be closed at any point without losing a purchase.
 */

export type CheckoutStart =
  { ok: true; url: string } | { ok: false; message: string };

export async function startCheckout(pack: string): Promise<CheckoutStart> {
  try {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pack }),
    });

    const payload = (await response.json().catch(() => null)) as
      | { ok: true; data: { checkoutUrl: string } }
      | { ok: false; error?: { message?: string } }
      | null;

    if (response.ok && payload?.ok && payload.data.checkoutUrl) {
      return { ok: true, url: payload.data.checkoutUrl };
    }

    return {
      ok: false,
      message:
        (!payload?.ok && payload?.error?.message) ||
        "Checkout could not be started. Nothing was charged.",
    };
  } catch {
    return {
      ok: false,
      message:
        "Checkout could not be started. Check your connection — nothing was charged.",
    };
  }
}
