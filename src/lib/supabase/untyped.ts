/**
 * A minimal view of the Supabase query builder for the queries whose table
 * or columns are chosen at run time.
 *
 * The generated types describe one builder per table, which is the right
 * thing for application code and the wrong thing for a generic reader that
 * takes a table name as an argument. Results are cast by the caller, which
 * names the row shape it expects.
 */

export interface UntypedResult {
  data: unknown;
  error: unknown;
  count: number | null;
}

export interface UntypedQuery {
  select(columns: string, options?: { count?: "exact"; head?: boolean }): UntypedQuery;
  eq(column: string, value: unknown): UntypedQuery;
  in(column: string, values: readonly string[]): UntypedQuery;
  gte(column: string, value: string): UntypedQuery;
  lte(column: string, value: string): UntypedQuery;
  is(column: string, value: null | boolean): UntypedQuery;
  not(column: string, operator: string, value: unknown): UntypedQuery;
  order(column: string, options?: { ascending?: boolean }): UntypedQuery;
  limit(n: number): UntypedQuery;
  update(patch: Record<string, unknown>): UntypedQuery;
  insert(row: Record<string, unknown>): UntypedQuery;
  upsert(
    row: Record<string, unknown>,
    options?: { onConflict?: string },
  ): UntypedQuery;
  maybeSingle(): UntypedQuery;
  then<TResult1 = UntypedResult, TResult2 = never>(
    onfulfilled?: ((value: UntypedResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2>;
}

export function untyped(db: unknown): { from(table: string): UntypedQuery } {
  return db as { from(table: string): UntypedQuery };
}
