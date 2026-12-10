/**
 * The quiet line between "Continue with Google" and the email form.
 *
 * A hairline either side of a small word, in the muted text colour, so it
 * separates the two ways in without competing with either. It is a real
 * separator for assistive technology, which is what makes the two groups
 * distinguishable without seeing the line.
 */
export function AuthDivider({ label = "or" }: { label?: string }) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className="flex items-center gap-3"
    >
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      <span className="text-sm font-medium tracking-[0.08em] text-muted uppercase">
        {label}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  );
}
