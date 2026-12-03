import { z } from "zod";
import { MAX_LENGTH, MIN_LENGTH } from "./password";

/**
 * Validation schemas for the authentication forms.
 *
 * Zod is used here — rather than a hand-rolled validator like the contact
 * form's — because these schemas are the shared contract with Phase 6: the
 * same objects will validate the Server Action payloads, so the client and
 * server cannot drift. React Hook Form was considered and deliberately not
 * added; the codebase already has one form pattern and a second one would be
 * the "second design system" the brief warns against. `useAuthForm` reuses
 * the existing validate-on-blur-after-touch behaviour.
 *
 * Error messages are written to be read by a person under stress. They say
 * what to do, not what is wrong.
 */

const email = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(254, "That email address is too long.")
  // Deliberately permissive. Over-strict email regexes reject valid
  // addresses; the real check is whether the verification email arrives.
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "That doesn't look like a complete email address.");

const password = z
  .string()
  .min(1, "Enter a password.")
  .min(MIN_LENGTH, `Use at least ${MIN_LENGTH} characters.`)
  .max(MAX_LENGTH, `Use ${MAX_LENGTH} characters or fewer.`);

const fullName = z
  .string()
  .trim()
  .min(1, "Enter your name.")
  .min(2, "That name looks too short.")
  .max(80, "Keep this under 80 characters.");

/* ------------------------------------------------------------------ login */

export const loginSchema = z.object({
  email,
  // Sign-in must not apply the signup policy: an existing account may have a
  // password created under older rules, and telling the user it is "too
  // short" at sign-in leaks the policy without helping them.
  password: z.string().min(1, "Enter your password."),
});

export type LoginValues = z.infer<typeof loginSchema>;

/* ----------------------------------------------------------------- signup */

export const signupSchema = z
  .object({
    fullName,
    email,
    password,
    confirmPassword: z.string().min(1, "Re-enter your password."),
    // A boolean with a refinement rather than z.literal(true): the input
    // type stays `boolean`, so an unchecked initial value typechecks.
    acceptTerms: z.boolean().refine((value) => value === true, {
      message: "You need to accept the Terms and Privacy Policy to continue.",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "The two passwords don't match.",
  });

export type SignupValues = z.infer<typeof signupSchema>;

/* -------------------------------------------------------- forgot password */

export const forgotPasswordSchema = z.object({ email });

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

/* --------------------------------------------------------- reset password */

export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string().min(1, "Re-enter your new password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "The two passwords don't match.",
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

/* ----------------------------------------------------- resend verification */

export const resendVerificationSchema = z.object({ email });

export type ResendVerificationValues = z.infer<typeof resendVerificationSchema>;
