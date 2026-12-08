import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { isSignedIn } from "@/lib/auth/session";
import type { CreditPack } from "@/content/pricing";
import { PackCheckoutButton } from "./PackCheckoutButton";

/**
 * A credit pack's call to action on the public site.
 *
 * Where it leads depends on who is looking:
 *
 *   signed out  → the sign-up page. A purchase needs an account, because
 *                 the credits have to land in one.
 *   signed in   → the payment provider's checkout for that pack, started
 *                 from here. The browser is sent to Dodo Payments, and comes
 *                 back to the dashboard once the payment has gone through.
 *
 * The session is read inside a Suspense boundary, so the page stays static:
 * the prerendered shell carries the sign-up link and the signed-in button
 * arrives with the response.
 */
export function PackAction({
  pack,
  variant = "primary",
  size = "md",
  className,
}: {
  pack: CreditPack;
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <Suspense
      fallback={
        <SignUpLink
          pack={pack}
          variant={variant}
          size={size}
          className={className}
        />
      }
    >
      <Action
        pack={pack}
        variant={variant}
        size={size}
        className={className}
      />
    </Suspense>
  );
}

async function Action(props: {
  pack: CreditPack;
  variant: "primary" | "secondary";
  size: "sm" | "md" | "lg";
  className?: string;
}) {
  const { pack, ...rest } = props;
  const label = `Buy ${pack.credits} credits`;

  return (await isSignedIn()) ? (
    <PackCheckoutButton pack={pack.id} {...rest}>
      {label}
    </PackCheckoutButton>
  ) : (
    <SignUpLink pack={pack} {...rest} />
  );
}

function SignUpLink({
  pack,
  variant,
  size,
  className,
}: {
  pack: CreditPack;
  variant: "primary" | "secondary";
  size: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <ButtonLink
      href="/signup"
      variant={variant}
      size={size}
      className={className}
    >
      Buy {pack.credits} credits
    </ButtonLink>
  );
}
