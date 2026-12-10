import { Suspense, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { isSignedIn } from "@/lib/auth/session";

/**
 * The home page's "Start Creating Free" button.
 *
 * Where it leads depends on who is looking:
 *
 *   signed out  → the sign-up page. The button is the invitation to create
 *                 the account.
 *   signed in   → the dashboard. They already have the account the button
 *                 invites them to create, and the sign-up page would only
 *                 offer to make a second one.
 *
 * The session is read inside a Suspense boundary, so the page stays static:
 * the prerendered shell carries the sign-up link, and the signed-in button
 * arrives with the response.
 */
export function StartCreatingAction({
  children,
  size = "md",
  className,
  withArrow,
}: {
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
  withArrow?: boolean;
}) {
  const props = { size, className, withArrow };

  return (
    <Suspense fallback={<SignUpLink {...props}>{children}</SignUpLink>}>
      <Action {...props}>{children}</Action>
    </Suspense>
  );
}

async function Action({
  children,
  ...rest
}: {
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
  withArrow?: boolean;
}) {
  return (
    <ButtonLink
      href={(await isSignedIn()) ? "/dashboard" : "/signup"}
      {...rest}
    >
      {children}
    </ButtonLink>
  );
}

function SignUpLink({
  children,
  ...rest
}: {
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
  withArrow?: boolean;
}) {
  return (
    <ButtonLink href="/signup" {...rest}>
      {children}
    </ButtonLink>
  );
}
