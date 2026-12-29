/**
 * TanStack Query wrappers over authService. Mutations stay thin (components own
 * their toasts/onError via getApiErrorMessage); queries use the shared
 * queryKeys factory. `useFinalizeAuth` is the one piece of orchestration shared
 * by login, MFA verify and OAuth: it persists tokens, hydrates the session +
 * principal, and routes to the dashboard (or change-password when flagged).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useCallback } from 'react'

import { syncTokens } from '@/config/axios.config'
import { authService } from '@/features/auth/api/auth.service'
import type {
  AccountProfile,
  AuthResult,
  ChangeEmailRequest,
  ChangePasswordRequest,
  DeleteAccountRequest,
  ForgotPasswordRequest,
  LinkIdentityRequest,
  LoginRequest,
  MFAVerifyRequest,
  OAuthProvider,
  OAuthSignInRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
} from '@/features/auth/interfaces'
import {
  setPrincipal,
  setSession,
} from '@/features/auth/store/slices/auth.slice'
import { queryKeys } from '@/lib/query-keys'
import { useAppDispatch, useCurrentVenue } from '@/store/store.hooks'

/**
 * Turn a successful AuthResult (with real tokens) into a live session:
 * cookies + redux tokens → session profile → authoritative principal from
 * /auth/me → navigate. Throws if the result has no access token (caller should
 * only pass a non-MFA, non-captcha result here).
 */
export function useFinalizeAuth() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useCallback(
    async (result: AuthResult) => {
      if (!result.access_token) {
        throw new Error('Sign-in did not return an access token')
      }
      syncTokens(result.access_token, result.refresh_token)
      dispatch(
        setSession({ user: result.user ?? null, venue: result.venue ?? null }),
      )

      const principal = await authService.me()
      dispatch(
        setPrincipal({
          permissions: principal.permissions ?? [],
          roles: principal.roles ?? [],
          mustChangePassword: principal.must_change_password,
        }),
      )
      queryClient.setQueryData(queryKeys.me, principal)

      const mustChange =
        result.must_change_password ?? principal.must_change_password
      await navigate({ to: mustChange ? '/change-password' : '/dashboard' })
    },
    [dispatch, navigate, queryClient],
  )
}

// ─── Login & token exchange ─────────────────────────────────────────────────
export function useLogin() {
  return useMutation({
    mutationFn: (body: LoginRequest) => authService.login(body),
  })
}

export function useMfaVerify() {
  return useMutation({
    mutationFn: (body: MFAVerifyRequest) => authService.mfaVerify(body),
  })
}

export function useOAuthSignIn() {
  return useMutation({
    mutationFn: (body: OAuthSignInRequest) => authService.oauthSignIn(body),
  })
}

export function useLinkedIdentities(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.oauthIdentities,
    queryFn: () => authService.listIdentities(),
    enabled,
  })
}

export function useLinkIdentity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: LinkIdentityRequest) => authService.linkIdentity(body),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.oauthIdentities }),
  })
}

export function useUnlinkIdentity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (provider: OAuthProvider) => authService.unlinkIdentity(provider),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.oauthIdentities }),
  })
}

// ─── Own account ────────────────────────────────────────────────────────────
export function useAccountProfile() {
  return useQuery({
    queryKey: queryKeys.accountProfile,
    queryFn: () => authService.getProfile(),
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()
  const venue = useCurrentVenue()
  return useMutation({
    mutationFn: (body: UpdateProfileRequest) => authService.updateProfile(body),
    onSuccess: (profile: AccountProfile) => {
      queryClient.setQueryData(queryKeys.accountProfile, profile)
      // The header shows the signed-in user's name from the store.
      dispatch(setSession({ user: profile.user, venue }))
    },
  })
}

export function useRequestEmailChange() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ChangeEmailRequest) => authService.requestEmailChange(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.accountProfile }),
  })
}

export function useCancelEmailChange() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => authService.cancelEmailChange(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.accountProfile }),
  })
}

export function useSendPasswordSetup() {
  return useMutation({ mutationFn: () => authService.sendPasswordSetup() })
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: (body: DeleteAccountRequest) => authService.deleteAccount(body),
  })
}

// ─── Password lifecycle ─────────────────────────────────────────────────────
export function useForgotPassword() {
  return useMutation({
    mutationFn: (body: ForgotPasswordRequest) =>
      authService.forgotPassword(body),
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (body: ResetPasswordRequest) => authService.resetPassword(body),
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: ChangePasswordRequest) =>
      authService.changePassword(body),
  })
}

// ─── Email verification ─────────────────────────────────────────────────────
export function useConfirmVerifyEmail() {
  return useMutation({
    mutationFn: (token: string) => authService.confirmVerifyEmail(token),
  })
}

export function useSendVerifyEmail() {
  return useMutation({
    mutationFn: () => authService.sendVerifyEmail(),
  })
}

// ─── MFA enrollment ─────────────────────────────────────────────────────────
export function useMfaStatus(enabled = true) {
  return useQuery({
    queryKey: queryKeys.mfa,
    queryFn: () => authService.mfaStatus(),
    enabled,
  })
}

export function useMfaSetup() {
  return useMutation({
    mutationFn: () => authService.mfaSetup(),
  })
}

export function useMfaConfirm() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (code: string) => authService.mfaConfirm(code),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.mfa })
    },
  })
}

export function useMfaDisable() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (password: string) => authService.mfaDisable(password),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.mfa })
    },
  })
}

export function useRegenerateRecoveryCodes() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (password: string) =>
      authService.mfaRegenerateRecoveryCodes(password),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.mfa })
    },
  })
}

// ─── Sessions ───────────────────────────────────────────────────────────────
export function useSessions() {
  return useQuery({
    queryKey: queryKeys.sessions,
    queryFn: () => authService.listSessions(),
  })
}

export function useRevokeSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => authService.revokeSession(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.sessions })
    },
  })
}

export function useRevokeOtherSessions() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => authService.revokeOtherSessions(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.sessions })
    },
  })
}
