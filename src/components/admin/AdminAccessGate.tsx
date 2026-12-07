import Link from "next/link";
import { ZybbleMark } from "@/components/ui/Logo";

/**
 * What a visitor who may not see the administration panel gets instead of
 * it.
 *
 * Three cases, three answers. Someone who is not signed in is told to sign
 * in — and is sent back here afterwards, which is what `?next=/admin` is
 * for. Someone who is signed in without a grant is told the area is
 * restricted rather than bounced to a sign-in form they have already
 * completed. Someone whose access could not be checked is told that, not
 * that they are refused: a database blip must not read as a verdict.
 *
 * No redirect: a redirect thrown from inside the layout's Suspense boundary
 * cannot be prefetched, and a visitor following a link should be told what
 * is happening rather than moved somewhere else.
 */
export type AdminGateState = "signed_out" | "forbidden" | "unavailable";

const COPY: Record<
  AdminGateState,
  { title: string; body: string; action: string; href: string }
> = {
  signed_out: {
    title: "Sign in to the administration panel",
    body: "This panel is reached through an administrator grant on an existing account. Sign in with the account that holds one.",
    action: "Sign in",
    href: "/login?next=/admin",
  },
  forbidden: {
    title: "This area is restricted to administrators",
    body: "You are signed in, but this account holds no administrator grant. If you were given one, it has to be active before this page will open.",
    action: "Back to your workspace",
    href: "/dashboard",
  },
  unavailable: {
    title: "Access could not be verified",
    body: "The panel could not read your session or your administrator role. Try again in a moment; if it keeps happening, check the application configuration.",
    action: "Back to your workspace",
    href: "/dashboard",
  },
};

export function AdminAccessGate({ state }: { state: AdminGateState }) {
  const copy = COPY[state];

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-canvas px-6 text-center">
      <ZybbleMark className="size-10" />
      <h1 className="mt-6 text-subsection text-ink">{copy.title}</h1>
      <p className="mt-2.5 max-w-[46ch] text-base leading-relaxed text-body">
        {copy.body}
      </p>
      <Link
        href={copy.href}
        className="mt-7 inline-flex h-11 items-center justify-center rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover"
      >
        {copy.action}
      </Link>
    </div>
  );
}
