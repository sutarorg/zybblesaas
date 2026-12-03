import type { ReactNode } from "react";
import type { Query } from "@/lib/dashboard/types";
import { ErrorState } from "./Primitives";

/**
 * Renders the correct branch for a `Query`, so no page can accidentally ship
 * without handling one of the five states.
 *
 * `unavailable` falls through to the empty renderer by default, because an
 * unreachable data source and an empty workspace look the same to the
 * component — the *reason* is explained once, by the shell notice at the top
 * of the application, rather than repeated thirteen times. Pass `unavailable`
 * explicitly where a surface needs to say something different.
 */
export function QueryView<T>({
  query,
  loading,
  empty,
  unavailable,
  children,
}: {
  query: Query<T>;
  loading: ReactNode;
  empty: ReactNode;
  unavailable?: ReactNode;
  children: (data: T) => ReactNode;
}) {
  switch (query.state) {
    case "loading":
      return <>{loading}</>;
    case "error":
      return <ErrorState message={query.message} />;
    case "unavailable":
      return <>{unavailable ?? empty}</>;
    case "empty":
      return <>{empty}</>;
    case "ready":
      return <>{children(query.data)}</>;
  }
}
