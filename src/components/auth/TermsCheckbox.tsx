import type { ReactNode } from "react";
import { Check } from "@/components/ui/Icons";

/**
 * The "I agree to the Terms and Privacy Policy" control.
 *
 * A native checkbox so it behaves like one — keyboard, form autofill, screen
 * readers — drawn as a white rounded square that fills violet when ticked. The
 * label wraps the legal links: the HTML activation rules mean clicking a link
 * inside a label follows the link and does not toggle the box.
 */
export function TermsCheckbox({
  id,
  checked,
  onChange,
  onBlur,
  error,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  error?: string;
  children: ReactNode;
}) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div>
      <div className="flex items-start gap-3">
        <span className="relative mt-0.5 flex size-5 shrink-0">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={onChange}
            onBlur={onBlur}
            aria-invalid={error ? true : undefined}
            aria-describedby={errorId}
            className="peer size-5 cursor-pointer appearance-none rounded-[0.375rem] bg-white shadow-xs ring-1 ring-line-strong transition-colors duration-150 checked:bg-violet checked:ring-violet"
          />
          <Check
            className="pointer-events-none absolute inset-0 m-auto size-3.5 text-white opacity-0 transition-opacity duration-150 peer-checked:opacity-100"
            strokeWidth={2.5}
          />
        </span>
        <label
          htmlFor={id}
          className="cursor-pointer text-base leading-relaxed text-body"
        >
          {children}
        </label>
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-base text-error-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}
