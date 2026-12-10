import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { prerender } from "react-dom/static";
import { renderToStaticMarkup } from "react-dom/server";

/**
 * "Start Creating Free" on the home page.
 *
 * The button used to lead to `/pricing` for everyone. It now leads to the
 * sign-up page, and to the dashboard for a visitor who already has an
 * account — so what has to hold is that the destination follows the session,
 * that the label and the button's own markup do not change with it, and that
 * the prerendered page still carries a real link to sign-up for crawlers and
 * for anyone whose browser never runs the streamed update.
 */

const h = vi.hoisted(() => ({ isSignedIn: vi.fn() }));

vi.mock("@/lib/auth/session", () => ({ isSignedIn: h.isSignedIn }));

const { StartCreatingAction } = await import(
  "@/components/marketing/StartCreatingAction"
);
const { Hero } = await import("@/components/marketing/Hero");
const { FinalCta } = await import("@/components/marketing/FinalCta");

/** The page as it is served: every boundary resolved. */
async function html(element: ReactElement): Promise<string> {
  const { prelude } = await prerender(element);
  return new Response(prelude).text();
}

/**
 * The markup a browser ends up with.
 *
 * A boundary that is still pending when the shell is flushed is emitted as
 * its fallback plus the real content in a hidden element that a small script
 * swaps in, so the raw stream carries both. Dropping the fallback segments
 * leaves what the visitor is looking at once the swap has run.
 */
const live = (markup: string): string =>
  markup.replace(/<!--\$\?-->[\s\S]*?<!--\/\$-->/g, "");

const hrefs = (markup: string): string[] =>
  [...live(markup).matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => m[1]);

beforeEach(() => {
  h.isSignedIn.mockReset();
  h.isSignedIn.mockResolvedValue(false);
});

describe("StartCreatingAction", () => {
  it("leads to sign-up when nobody is signed in", async () => {
    const markup = await html(
      <StartCreatingAction withArrow>Start Creating Free</StartCreatingAction>,
    );

    expect(hrefs(markup)).toEqual(["/signup"]);
    expect(markup).toContain("Start Creating Free");
  });

  it("leads to the dashboard when the visitor is signed in", async () => {
    h.isSignedIn.mockResolvedValue(true);

    const markup = await html(
      <StartCreatingAction withArrow>Start Creating Free</StartCreatingAction>,
    );

    expect(hrefs(markup)).toEqual(["/dashboard"]);
    expect(markup).toContain("Start Creating Free");
  });

  it("reads the session once per button", async () => {
    await html(<StartCreatingAction>Start Creating Free</StartCreatingAction>);

    expect(h.isSignedIn).toHaveBeenCalledTimes(1);
  });

  it("keeps the size, the arrow and the classes it was given", async () => {
    h.isSignedIn.mockResolvedValue(true);

    const markup = await html(
      <StartCreatingAction size="lg" withArrow className="mt-9">
        Start Creating Free
      </StartCreatingAction>,
    );

    expect(markup).toContain("mt-9");
    expect(markup).toContain("h-[3.25rem]");
    expect(markup).toContain("<svg");
  });

  it("shows the sign-up link while the session is still being read", () => {
    // Never settles: this is the shell, before the request is served.
    h.isSignedIn.mockReturnValue(new Promise<boolean>(() => {}));

    const markup = renderToStaticMarkup(
      <StartCreatingAction withArrow>Start Creating Free</StartCreatingAction>,
    );

    expect(hrefs(markup)).toEqual(["/signup"]);
    expect(markup).toContain("Start Creating Free");
  });
});

describe("home page", () => {
  it("sends a signed-out visitor from the hero to sign-up", async () => {
    const markup = await html(<Hero />);

    expect(hrefs(markup)).toEqual(["/signup"]);
    expect(markup).toContain("Start Creating Free");
  });

  it("sends a signed-in visitor from the hero to the dashboard", async () => {
    h.isSignedIn.mockResolvedValue(true);

    const markup = await html(<Hero />);

    expect(hrefs(markup)).toEqual(["/dashboard"]);
  });

  it("sends a signed-out visitor from the closing call to action to sign-up", async () => {
    const markup = await html(<FinalCta />);

    expect(hrefs(markup)).toEqual(["/signup"]);
    expect(markup).toContain("Start Creating Free");
  });

  it("sends a signed-in visitor from the closing call to action to the dashboard", async () => {
    h.isSignedIn.mockResolvedValue(true);

    const markup = await html(<FinalCta />);

    expect(hrefs(markup)).toEqual(["/dashboard"]);
  });

  it("leaves a call to action with its own destination alone", async () => {
    const markup = await html(
      <FinalCta ctaLabel="See pricing" ctaHref="/pricing" />,
    );

    expect(hrefs(markup)).toEqual(["/pricing"]);
    expect(h.isSignedIn).not.toHaveBeenCalled();
  });

  it("keeps the second destination beside the first", async () => {
    h.isSignedIn.mockResolvedValue(true);

    const markup = await html(
      <FinalCta secondary={{ label: "See pricing", href: "/pricing" }} />,
    );

    expect(hrefs(markup)).toEqual(["/dashboard", "/pricing"]);
  });
});
