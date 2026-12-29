/**
 * Public surface of the auth feature. Routes compose these; internal pieces
 * (forms used only by a sibling, the api service, the store slice, interfaces)
 * are imported by path where needed, not re-exported here.
 */
export { AuthLayout } from '@/features/auth/components/auth-layout'
export { LoginForm } from '@/features/auth/components/login-form'
export { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form'
export { ResetPasswordForm } from '@/features/auth/components/reset-password-form'
export { ChangePasswordForm } from '@/features/auth/components/change-password-form'
export { VerifyEmailView } from '@/features/auth/components/verify-email-view'
export { ProfileView } from '@/features/auth/components/profile-view'
export { SecurityView } from '@/features/auth/components/security-view'
export { SessionsView } from '@/features/auth/components/sessions-view'
export { PasswordChecklist } from '@/features/auth/components/password-checklist'

export * from '@/features/auth/hooks/use-auth'
export * from '@/features/auth/schemas/auth.schema'
