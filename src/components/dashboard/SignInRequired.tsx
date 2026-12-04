import Link from "next/link";
import { ZybbleMark } from "@/components/ui/Logo";

/**
 * What a visitor who is not signed in sees instead of the application.
 *
 * There is no proxy in front of the dashboard, so this is the gate. It does
 * not redirect: a redirect thrown from inside the shell's Suspense boundary
 * cannot be prefetched, and a signed-out visitor following a link to a
 * project should be told what is happening rather than bounced. Signing in
 * from here lands on the dashboard.
 */
export function SignInRequired() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-canvas px-6 text-center">
      <ZybbleMark className="size-10" />
      <h1 className="mt-6 text-subsection text-ink">
        Sign in to see your workspace
      </h1>
      <p className="mt-2.5 max-w-[42ch] text-base leading-relaxed text-body">
        Your projects, clips and credits belong to your account, so this page
        is only shown to you.
      </p>
      <Link
        href="/login"
        className="mt-7 inline-flex h-11 items-center justify-center rounded-control bg-violet px-5 text-base font-medium text-white transition-colors duration-200 hover:bg-violet-hover"
      >
        Sign in
      </Link>
      <p className="mt-4 text-base text-body">
        No account yet?{" "}
        <Link href="/signup" className="zy-link">
          Create one
        </Link>
      </p>
    </div>
  );
}
