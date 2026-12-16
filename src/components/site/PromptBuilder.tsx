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

const GROUPS = [
  {
    number: 1,
    legend: "What should it look for?",
    hint: "Pick as many as apply.",
    options: LOOK_FOR,
    multiple: true,
  },
  {
    number: 2,
    legend: "What tone suits the speaker?",
    hint: "Pick one.",
    options: TONE,
    multiple: false,
  },
  {
    number: 3,
    legend: "What should it leave out?",
    hint: "Pick as many as apply.",
    options: AVOID,
    multiple: true,
  },
] as const;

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

  const selectedFor = (index: number) =>
    index === 0 ? lookFor : index === 1 ? (tone ? [tone] : []) : avoid;

  const toggleFor = (index: number, option: string) => {
    if (index === 0) toggle(lookFor, option, setLookFor);
    else if (index === 1) setTone(option);
    else toggle(avoid, option, setAvoid);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-14">
      <div className="border-t border-line">
        {GROUPS.map((group, index) => (
          <fieldset key={group.legend} className="border-b border-line py-6">
            <legend className="text-lg font-medium text-ink">
              <span className="mr-3 text-sm font-semibold tabular-nums text-violet">
                {group.number}
              </span>
              {group.legend}
            </legend>
            <p className="mt-1 text-sm text-muted">{group.hint}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {group.options.map((option) => {
                const selected = selectedFor(index).includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleFor(index, option)}
                    className={cn(
                      "min-h-11 rounded-pill px-4 text-left text-sm font-medium transition-colors duration-150",
                      selected
                        ? "bg-violet text-white"
                        : "bg-surface text-body hover:bg-surface-2 hover:text-ink",
                    )}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="rounded-tile bg-surface p-6 sm:p-8 lg:sticky lg:top-28">
        <p className="text-sm font-semibold text-ink">Your prompt</p>
        <div className="mt-3 rounded-card bg-white p-5 ring-1 ring-line">
          {prompt ? (
            <p className="text-base leading-relaxed text-ink">{prompt}</p>
          ) : (
            <p className="text-base leading-relaxed text-muted">
              Choose at least one option and the prompt will appear here.
            </p>
          )}
        </div>

        <div className="mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-pill bg-surface-2">
            <div
              className={cn(
                "h-full rounded-pill transition-[width] duration-200",
                over ? "bg-error" : "bg-violet",
              )}
              style={{ width: `${Math.min(100, (prompt.length / LIMIT) * 100)}%` }}
            />
          </div>
          <p
            className={cn(
              "mt-2 text-sm tabular-nums",
              over ? "text-error-ink" : "text-muted",
            )}
          >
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
          <p className="mt-3 text-sm leading-relaxed text-muted">
            A prompt guides which moments are chosen. It does not rewrite the
            words, add footage or write anything that was not said.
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
