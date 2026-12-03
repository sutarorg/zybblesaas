"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import type { CallbackInput } from "@/lib/auth/types";
import { CallbackPanel } from "./CallbackPanel";

/**
 * Collects everything Supabase can put on the callback URL and hands it to
 * the panel as one typed object.
 *
 * Supabase uses both `error_code` and `error_description`, and the PKCE and
 * token-hash flows use different parameters, so all of them are read rather
 * than guessing which flow produced the link.
 */
export function CallbackClient() {
  const params = useSearchParams();

  const input = useMemo<CallbackInput>(
    () => ({
      code: params.get("code"),
      tokenHash: params.get("token_hash"),
      type: params.get("type"),
      error: params.get("error"),
      errorCode: params.get("error_code"),
      errorDescription: params.get("error_description"),
      next: params.get("next"),
    }),
    [params],
  );

  return <CallbackPanel input={input} />;
}
