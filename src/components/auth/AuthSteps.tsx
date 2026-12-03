import { Download, Sparkle, Upload } from "@/components/ui/Icons";
import { Eyebrow } from "@/components/ui/Section";

const STEPS = [
  {
    number: "Step 1",
    title: "Upload",
    body: "Upload your podcast, interview or long-form video.",
    Icon: Upload,
  },
  {
    number: "Step 2",
    title: "Generate",
    body: "Let AI identify the most interesting moments and turn them into short clips.",
    Icon: Sparkle,
  },
  {
    number: "Step 3",
    title: "Download",
    body: "Preview and download your ready-to-share videos.",
    Icon: Download,
  },
] as const;

/**
 * What happens after the account exists, in the site's own three steps.
 *
 * It sits under the signup form, so it never competes with the form: someone
 * who came to sign up has already finished, and someone who was sent here
 * from a shared link finds out what the account is for before they scroll
 * back up. The wording is the homepage's, so the product is described the
 * same way everywhere.
 */
export function AuthSteps() {
  return (
    <section
      aria-labelledby="auth-steps-heading"
      className="mx-auto mt-14 w-full max-w-[58rem]"
    >
      <div className="flex flex-col items-center text-center">
        <Eyebrow className="justify-center">How it works</Eyebrow>
        <h2 id="auth-steps-heading" className="text-subsection mt-4 text-ink">
          Three steps.{" "}
          <span className="font-normal text-body">
            Then your clips are ready.
          </span>
        </h2>
      </div>

      <ol className="mt-7 grid gap-4 sm:grid-cols-3">
        {STEPS.map(({ number, title, body, Icon }) => (
          <li key={number} className="rounded-tile bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.875rem] font-bold uppercase leading-none tracking-[0.157em] text-body">
                {number}
              </p>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-white text-violet">
                <Icon className="size-5" />
              </span>
            </div>
            <h3 className="mt-4 text-xl text-ink">{title}</h3>
            <p className="mt-2 text-base leading-relaxed text-body">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
