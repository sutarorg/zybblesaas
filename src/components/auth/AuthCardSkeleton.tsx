/**
 * Shell shown while a client panel that reads the query string hydrates.
 *
 * Matches the real card's footprint so there is no layout shift when the
 * content arrives.
 */
export function AuthCardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <section
      className="rounded-tile bg-surface p-6 sm:p-8"
      aria-hidden="true"
    >
      <div className="h-7 w-3/5 rounded-control bg-surface-2" />
      <div className="mt-3 h-4 w-4/5 rounded-control bg-surface-2" />
      <div className="mt-7 flex flex-col gap-5">
        {Array.from({ length: lines }).map((_, index) => (
          <div key={index}>
            <div className="h-4 w-24 rounded-control bg-surface-2" />
            <div className="mt-2 h-12 w-full rounded-control bg-white" />
          </div>
        ))}
        <div className="h-12 w-full rounded-control bg-surface-2" />
      </div>
    </section>
  );
}
