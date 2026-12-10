/**
 * Search, filter, sort and pagination for the administration tables.
 *
 * Kept as plain functions with no React in them so the behaviour can be
 * tested directly, and so every list applies exactly the same rules:
 *
 *  - search is a case-insensitive substring of the text a list says a row
 *    can be found by;
 *  - a filter whose value is `all` (or empty) is not applied;
 *  - sorting is stable, so rows the comparator calls equal keep the order
 *    the server sent them in — newest first;
 *  - the page is clamped to the last page that has rows, so narrowing a
 *    filter can never leave an operator staring at an empty page 7.
 *
 * The reads behind these lists are bounded (see `data.ts`). A search runs
 * over the records that were read, and the surface says so when there are
 * more in the database than were loaded.
 */

export type SortDirection = "asc" | "desc";

/** What a list declares about how its rows can be narrowed and ordered. */
export type ListSpec<T> = {
  /** Everything a search should look at, lower-cased by the caller. */
  searchText: (row: T) => string;
  /** True when the row passes every filter that is not `all`. */
  matches: (row: T, filters: Record<string, string>) => boolean;
  /** Ascending comparison for a sort key; 0 leaves the server's order. */
  compare: (a: T, b: T, sortKey: string) => number;
};

export type ListState = {
  search: string;
  filters: Record<string, string>;
  sortKey: string;
  direction: SortDirection;
  page: number;
  pageSize: number;
};

export type ListResult<T> = {
  rows: T[];
  /** Rows that matched, across every page. */
  total: number;
  page: number;
  pageCount: number;
};

export function applyListQuery<T>(
  rows: T[],
  state: ListState,
  spec: ListSpec<T>,
): ListResult<T> {
  const needle = state.search.trim().toLowerCase();
  const active = Object.entries(state.filters).filter(
    ([, value]) => value !== "" && value !== "all",
  );

  const matched = rows.filter((row) => {
    if (needle && !spec.searchText(row).toLowerCase().includes(needle)) {
      return false;
    }
    return active.length === 0 || spec.matches(row, Object.fromEntries(active));
  });

  const sorted = state.sortKey
    ? [...matched].sort((a, b) => {
        const order = spec.compare(a, b, state.sortKey);
        if (order !== 0) return state.direction === "asc" ? order : -order;
        return 0;
      })
    : matched;

  const pageSize = Math.max(1, state.pageSize);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page = Math.min(Math.max(1, state.page), pageCount);
  const from = (page - 1) * pageSize;

  return {
    rows: sorted.slice(from, from + pageSize),
    total: sorted.length,
    page,
    pageCount,
  };
}

/* ------------------------------------------------------------- comparators */

/** Newest last. A missing date sorts before every date that exists. */
export function byDate<T>(get: (row: T) => string | null | undefined) {
  return (a: T, b: T) => (get(a) ?? "").localeCompare(get(b) ?? "");
}

/** Smallest first. A missing number sorts before every number that exists. */
export function byNumber<T>(get: (row: T) => number | null | undefined) {
  return (a: T, b: T) => (get(a) ?? -Infinity) - (get(b) ?? -Infinity);
}

/** A–Z, in the reader's locale. */
export function byText<T>(get: (row: T) => string | null | undefined) {
  return (a: T, b: T) => (get(a) ?? "").localeCompare(get(b) ?? "");
}

/**
 * Turns a map of sort key → comparator into the `compare` a list passes.
 * An unknown key compares equal, which leaves the server's order alone.
 */
export function comparators<T>(
  map: Record<string, (a: T, b: T) => number>,
) {
  return (a: T, b: T, sortKey: string) => map[sortKey]?.(a, b) ?? 0;
}

/* ----------------------------------------------------------------- windows */

/** The windows the date filters offer, in days. */
export const WINDOW_DAYS: Record<string, number> = {
  "24h": 1,
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "365d": 365,
};

/** True when `iso` falls inside the named window. An unknown window passes. */
export function withinWindow(
  iso: string | null | undefined,
  window: string,
  now = Date.now(),
): boolean {
  const days = WINDOW_DAYS[window];
  if (!days || !iso) return !days;
  const at = new Date(iso).getTime();
  if (Number.isNaN(at)) return false;
  return at >= now - days * 24 * 60 * 60 * 1000;
}
