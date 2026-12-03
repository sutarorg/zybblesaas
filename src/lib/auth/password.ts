/**
 * Password policy and strength scoring.
 *
 * Follows NIST SP 800-63B's direction: favour length over composition rules,
 * accept every character including spaces, and advise rather than block once
 * the minimum is met. The only hard requirements are the minimum length and
 * the bcrypt ceiling.
 *
 * **Phase 6 must mirror MIN_LENGTH in the Supabase dashboard** (Authentication
 * → Providers → Email → Minimum password length). A client-side rule the
 * server does not enforce is decoration.
 */

/** NIST's recommended floor for user-chosen secrets. */
export const MIN_LENGTH = 8;

/**
 * bcrypt — which Supabase Auth uses — silently truncates at 72 bytes.
 * Rejecting longer input is better than accepting a password whose tail is
 * ignored.
 */
export const MAX_LENGTH = 72;

export const PASSWORD_RULES = [
  { id: "length", label: `At least ${MIN_LENGTH} characters` },
  { id: "case", label: "Upper and lower case letters" },
  { id: "number", label: "At least one number" },
] as const;

export type RuleId = (typeof PASSWORD_RULES)[number]["id"];

/**
 * A short list of passwords that are trivially guessable. Not a substitute
 * for a breach-corpus check — Supabase can be configured to check HaveIBeenPwned,
 * and Phase 6 should enable it. This catches the worst offenders before the
 * user submits.
 */
const OBVIOUS = new Set([
  "password",
  "password1",
  "password123",
  "12345678",
  "123456789",
  "qwertyui",
  "qwerty123",
  "letmein1",
  "iloveyou",
  "welcome1",
  "admin123",
  "zybble123",
]);

const SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "01234567890", "qwertyuiop"];

export type StrengthLevel = 0 | 1 | 2 | 3 | 4;

export type PasswordAssessment = {
  /** 0 = unusable, 4 = strong. Drives the meter. */
  score: StrengthLevel;
  label: string;
  /** Which of PASSWORD_RULES are satisfied. */
  rules: Record<RuleId, boolean>;
  /** Concrete, actionable advice. Empty when the password is strong. */
  suggestions: string[];
  /** True when the password may be submitted. */
  meetsMinimum: boolean;
};

const LABELS: Record<StrengthLevel, string> = {
  0: "Too short",
  1: "Weak",
  2: "Fair",
  3: "Good",
  4: "Strong",
};

function hasSequence(value: string): boolean {
  const lower = value.toLowerCase();
  for (const sequence of SEQUENCES) {
    for (let i = 0; i + 4 <= sequence.length; i += 1) {
      const run = sequence.slice(i, i + 4);
      if (lower.includes(run)) return true;
      if (lower.includes([...run].reverse().join(""))) return true;
    }
  }
  return false;
}

function hasLongRepeat(value: string): boolean {
  return /(.)\1{3,}/.test(value);
}

/**
 * Scores a password and explains the score.
 *
 * `email` is optional and used only to catch the common case of a password
 * built from the address. It is never transmitted anywhere.
 */
export function assessPassword(
  password: string,
  email?: string,
): PasswordAssessment {
  const rules: Record<RuleId, boolean> = {
    length: password.length >= MIN_LENGTH,
    case: /[a-z]/.test(password) && /[A-Z]/.test(password),
    number: /\d/.test(password),
  };

  const suggestions: string[] = [];

  if (password.length === 0) {
    return {
      score: 0,
      label: LABELS[0],
      rules,
      suggestions: [],
      meetsMinimum: false,
    };
  }

  if (password.length > MAX_LENGTH) {
    return {
      score: 0,
      label: "Too long",
      rules,
      suggestions: [`Use ${MAX_LENGTH} characters or fewer.`],
      meetsMinimum: false,
    };
  }

  let points = 0;

  // Length does the most work, as it should.
  if (password.length >= MIN_LENGTH) points += 1;
  if (password.length >= 12) points += 1;
  if (password.length >= 16) points += 1;

  // Character variety is a secondary signal.
  const classes = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  if (classes >= 3) points += 1;
  if (classes === 4) points += 1;

  // Penalties for patterns that make a long password weak anyway.
  const normalised = password.toLowerCase();
  const localPart = email?.split("@")[0]?.toLowerCase() ?? "";

  if (OBVIOUS.has(normalised)) {
    points = 0;
    suggestions.push("This is one of the most commonly used passwords.");
  }
  if (hasLongRepeat(password)) {
    points -= 1;
    suggestions.push("Avoid repeating the same character four or more times.");
  }
  if (hasSequence(password)) {
    points -= 1;
    suggestions.push("Avoid keyboard runs and alphabetical sequences.");
  }
  if (localPart.length >= 4 && normalised.includes(localPart)) {
    points -= 2;
    suggestions.push("Don't build the password out of your email address.");
  }
  if (/^\d+$/.test(password)) {
    points -= 1;
    suggestions.push("Digits alone are easy to guess — mix in letters.");
  }

  if (password.length < MIN_LENGTH) {
    suggestions.unshift(
      `Use at least ${MIN_LENGTH} characters — length matters more than symbols.`,
    );
  } else if (password.length < 12) {
    suggestions.push("A few more characters would make this much stronger.");
  }

  if (classes < 3 && password.length < 16) {
    suggestions.push("Mix upper case, lower case and numbers.");
  }

  const score = Math.max(0, Math.min(4, points)) as StrengthLevel;
  const meetsMinimum =
    password.length >= MIN_LENGTH && password.length <= MAX_LENGTH;

  return {
    score: meetsMinimum ? (Math.max(1, score) as StrengthLevel) : 0,
    label: meetsMinimum ? LABELS[Math.max(1, score) as StrengthLevel] : LABELS[0],
    rules,
    suggestions: suggestions.slice(0, 2),
    meetsMinimum,
  };
}
