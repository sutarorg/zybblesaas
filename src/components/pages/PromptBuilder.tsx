"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Check } from "@/components/ui/Icons";

/**
 * A prompt builder for the clip generator.
 *
 * The prompt field accepts up to 500 characters. Most people do not know what
 * to put in it, so this composes one from three choices and shows the result
 * exactly as it will be pasted.
 */

const LOOK_FOR = [
  "a story with a clear ending",
  "a strong opinion and the reason for it",
  "a practical how-to someone could follow",
  "a specific number or result",
  "a mistake and what it taught",
  "a funny or unexpected moment",
  "an answer to a question beginners ask",
];

const TONE = ["plain and direct", "warm and conversational", "serious", "lighthearted"];

const AVOID = [
  "introductions and housekeeping",
  "sponsor reads",
  "small talk",
  "anything that needs the previous clip to make sense",
];

const LIMIT = 500;

export function PromptBuilder() {
  const [lookFor, setLookFor] = useState<string[]>([LOOK_FOR[0], LOOK_FOR[3]]);
  const [tone, setTone] = useState<string>(TONE[0]);
  const [avoid, setAvoid] = useState<string[]>([AVOID[0], AVOID[1]]);

  const prompt = useMemo(() => {
    const parts: string[] = [];
    if (lookFor.length > 0) parts.push(`Find ${list(lookFor)}.`);
    if (tone) parts.push(`Prefer moments that are ${tone}.`);
    if (avoid.length > 0) parts.push(`Skip ${list(avoid)}.`);
    return parts.join(" ");
  }, [lookFor, tone, avoid]);

  const over = prompt.length > LIMIT;

  function toggle(list: string[], value: string, set: (next: string[]) => void) {
    set(list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-5">
      <div className="flex flex-col gap-5 rounded-tile bg-surface p-6 sm:p-8">
        <fieldset>
          <legend className="text-lg font-medium text-ink">What should it look for?</legend>
          <p className="mt-1 text-sm text-muted">Pick as many as apply.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {LOOK_FOR.map((option) => {
              const selected = lookFor.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggle(lookFor, option, setLookFor)}
                  className={cn(
                    "rounded-control px-3.5 py-2 text-left text-sm font-medium transition-colors duration-150",
                    selected
                      ? "bg-violet text-white"
                      : "bg-white text-body hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-medium text-ink">What tone suits the speaker?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {TONE.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={tone === option}
                onClick={() => setTone(option)}
                className={cn(
                  "rounded-control px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                  tone === option
                    ? "bg-violet text-white"
                    : "bg-white text-body hover:bg-surface-2 hover:text-ink",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-medium text-ink">What should it leave out?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {AVOID.map((option) => {
              const selected = avoid.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggle(avoid, option, setAvoid)}
                  className={cn(
                    "rounded-control px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                    selected
                      ? "bg-violet text-white"
                      : "bg-white text-body hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="flex flex-col justify-between rounded-tile bg-surface p-6 sm:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.06em] text-violet">
            Your prompt
          </p>
          <div className="mt-4 rounded-card bg-white p-5">
            {prompt ? (
              <p className="text-base leading-relaxed text-ink">{prompt}</p>
            ) : (
              <p className="text-base leading-relaxed text-muted">
                Choose at least one option and the prompt will appear here.
              </p>
            )}
          </div>
          <p className={cn("mt-3 text-sm tabular-nums", over ? "text-error-ink" : "text-muted")}>
            {prompt.length} / {LIMIT} characters
          </p>
          {over ? (
            <p className="mt-1 text-sm text-error-ink">
              This is over the limit. Remove one of the “look for” options.
            </p>
          ) : null}
        </div>

        <div className="mt-6">
          <CopyPrompt text={prompt} disabled={!prompt || over} />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            A prompt is optional. Without one, Zybble looks for moments that
            stand on their own. With one, it knows what you would have picked
            yourself.
          </p>
        </div>
      </div>
    </div>
  );
}

function list(items: string[]): string {
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function CopyPrompt({ text, disabled }: { text: string; disabled: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="secondary"
      disabled={disabled}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? (
        <>
          <Check className="size-4 text-violet" />
          Copied
        </>
      ) : (
        "Copy the prompt"
      )}
    </Button>
  );
}
