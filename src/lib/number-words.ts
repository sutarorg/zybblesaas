/**
 * Counts written as words, for sentences that begin with one.
 *
 * Copy reads better as "Fifteen guides" than "15 guides", and a page that
 * derives the count from the registry must not fall back to a hardcoded
 * "ten" when the registry grows.
 */
const WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
  "Twenty",
];

/** `15` becomes `"Fifteen"`. Anything outside 0–20 stays a number. */
export function numberWord(value: number): string {
  return Number.isInteger(value) && value >= 0 && value < WORDS.length
    ? WORDS[value]
    : String(value);
}

/** The same word, lower-cased, for the middle of a sentence. */
export function numberWordLower(value: number): string {
  return numberWord(value).toLowerCase();
}
