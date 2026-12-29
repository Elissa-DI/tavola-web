/**
 * Zod schemas for every auth form. Field names mirror the backend request
 * bodies (snake_case) so a validated value can be posted straight through
 * authService. The password policy here (12+ with lower/upper/number/special)
 * is intentionally stricter than the backend minimum — see frontend-prompt.md.
 */
import { z } from 'zod'

// ─── Password policy (shared) ───────────────────────────────────────────────
/** One checklist rule the live password-strength UI renders. */
export interface PasswordRule {
  id: string
  label: string
  test: (value: string) => boolean
}

export const PASSWORD_RULES: PasswordRule[] = [
  { id: 'length', label: 'At least 12 characters', test: (v) => v.length >= 12 },
  { id: 'lower', label: 'A lowercase letter', test: (v) => /[a-z]/.test(v) },
  { id: 'upper', label: 'An uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { id: 'number', label: 'A number', test: (v) => /[0-9]/.test(v) },
  {
    id: 'special',
    label: 'A special character',
    test: (v) => /[^A-Za-z0-9]/.test(v),
  },
]

/** Passes only when every PASSWORD_RULES rule is satisfied. */
export const strongPassword = z
  .string()
  .superRefine((value, ctx) => {
    for (const rule of PASSWORD_RULES) {
      if (!rule.test(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Password needs: ${rule.label.toLowerCase()}`,
        })
      }
    }
  })

// ─── Login ──────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  venue_slug: z
    .string()
    .trim()
    .min(1, 'Venue is required'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  captcha_token: z.string().optional(),
})
export type LoginFormValues = z.infer<typeof loginSchema>

// ─── MFA challenge (second login step) ──────────────────────────────────────
export const mfaChallengeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(6, 'Enter the 6-digit code or a recovery code'),
})
export type MfaChallengeValues = z.infer<typeof mfaChallengeSchema>

// ─── Forgot password ────────────────────────────────────────────────────────
export const forgotPasswordSchema = z.object({
  venue_slug: z.string().trim().min(1, 'Venue is required'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
})
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

// ─── Reset / set password ───────────────────────────────────────────────────
export const resetPasswordSchema = z
  .object({
    new_password: strongPassword,
    confirm_password: z.string().min(1, 'Please confirm your password'),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>

// ─── Change password (authenticated) ────────────────────────────────────────
export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Your current password is required'),
    new_password: strongPassword,
    confirm_password: z.string().min(1, 'Please confirm your password'),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })
  .refine((d) => d.new_password !== d.current_password, {
    message: 'Choose a password different from your current one',
    path: ['new_password'],
  })
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>

// ─── MFA enrollment / sensitive actions ─────────────────────────────────────
export const mfaCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit code from your authenticator app'),
})
export type MfaCodeValues = z.infer<typeof mfaCodeSchema>

/** Re-authentication for disabling MFA / regenerating recovery codes. */
export const passwordConfirmSchema = z.object({
  password: z.string().min(1, 'Your password is required'),
})
export type PasswordConfirmValues = z.infer<typeof passwordConfirmSchema>

// ─── Own account ────────────────────────────────────────────────────────────
export const profileSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(1, 'First name is required')
    .max(80, 'Use at most 80 characters'),
  last_name: z.string().trim().max(80, 'Use at most 80 characters'),
})
export type ProfileValues = z.infer<typeof profileSchema>

export const changeEmailSchema = z.object({
  new_email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address')
    .max(200, 'Use at most 200 characters'),
  password: z.string().min(1, 'Your password is required'),
})
export type ChangeEmailValues = z.infer<typeof changeEmailSchema>

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Your password is required'),
  code: z.string().trim().max(40, 'That code is too long'),
})
export type DeleteAccountValues = z.infer<typeof deleteAccountSchema>
