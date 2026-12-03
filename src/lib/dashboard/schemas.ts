import { z } from "zod";
import { MAX_LENGTH, MIN_LENGTH } from "@/lib/auth/password";

/**
 * Validation for the settings forms.
 *
 * Same convention as `lib/auth/schemas.ts`: Zod objects that will also
 * validate the Phase 6 Server Action payloads, so the client and the server
 * cannot disagree about what is acceptable.
 */

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .min(2, "That name looks too short.")
    .max(80, "Keep this under 80 characters."),
});

export type ProfileValues = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z
      .string()
      .min(1, "Enter a new password.")
      .min(MIN_LENGTH, `Use at least ${MIN_LENGTH} characters.`)
      .max(MAX_LENGTH, `Use ${MAX_LENGTH} characters or fewer.`),
    confirmPassword: z.string().min(1, "Re-enter your new password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "The two passwords don't match.",
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password you haven't used on this account.",
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
