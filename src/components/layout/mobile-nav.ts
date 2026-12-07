"use client";

import { createContext, useContext } from "react";

/**
 * Lets a control rendered inside the header's mobile sheet close the sheet.
 *
 * The session-aware buttons are rendered on the server and handed to the
 * header as slots, so they cannot be given an `onClick` from the layout.
 * The header provides this instead; anything inside the sheet can call it.
 */
export const MobileNavContext = createContext<() => void>(() => {});

export function useMobileNav(): () => void {
  return useContext(MobileNavContext);
}
