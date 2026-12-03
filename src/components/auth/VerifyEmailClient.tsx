"use client";

import { useSearchParams } from "next/navigation";
import { VerifyEmailPanel } from "./VerifyEmailPanel";

/**
 * Reads the address the signup flow passed through, so the user does not
 * have to retype it. Falls back to an empty field when the page is opened
 * directly.
 */
export function VerifyEmailClient() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  return <VerifyEmailPanel initialEmail={email} />;
}
