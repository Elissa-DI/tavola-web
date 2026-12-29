import { authorizedAPI, publicAPI } from '@/config/axios.config'
import { getDeviceFingerprint } from '@/lib/device-fingerprint'
import type {
  AccountProfile,
  ApiEnvelope,
  AuthResult,
  ChangeEmailRequest,
  ChangePasswordRequest,
  DeleteAccountRequest,
  ForgotPasswordRequest,
  LinkedIdentity,
  LinkIdentityRequest,
  LoginRequest,
  MFAConfirmResult,
  MFASetupResult,
  MFAStatus,
  MFAVerifyRequest,
  OAuthProvider,
  OAuthSignInRequest,
  Principal,
  ResetPasswordRequest,
  SessionInfo,
  UpdateProfileRequest,
  VerifyEmailResult,
} from '@/features/auth/interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

/**
 * Every venue-auth HTTP call. UI (pages, forms, hooks) composes these — nothing
 * calls axios directly. publicAPI for unauthenticated flows, authorizedAPI for
 * everything that needs a bearer token.
 */
export const authService = {
  // ── Login & token exchange ──────────────────────────────────────────────
  async login(body: LoginRequest): Promise<AuthResult> {
    const fp = await getDeviceFingerprint()
    const res = await publicAPI.post<ApiEnvelope<AuthResult>>('/auth/login', body, {
      headers: { 'X-Device-Fingerprint': fp },
    })
    return unwrap(res.data)
  },

  async mfaVerify(body: MFAVerifyRequest): Promise<AuthResult> {
    const res = await publicAPI.post<ApiEnvelope<AuthResult>>('/auth/mfa/verify', body)
    return unwrap(res.data)
  },

  async logout(): Promise<void> {
    await authorizedAPI.post('/auth/logout')
  },

  // ── Current principal ─────────────────────────────────────────────────────
  async me(): Promise<Principal> {
    const res = await authorizedAPI.get<ApiEnvelope<Principal>>('/auth/me')
    return unwrap(res.data)
  },

  // ── Password lifecycle ──────────────────────────────────────────────────
  async forgotPassword(body: ForgotPasswordRequest): Promise<void> {
    await publicAPI.post('/auth/forgot-password', body)
  },

  async resetPassword(body: ResetPasswordRequest): Promise<void> {
    await publicAPI.post('/auth/reset-password', body)
  },

  async changePassword(body: ChangePasswordRequest): Promise<void> {
    await authorizedAPI.post('/auth/change-password', body)
  },

  // ── Third-party sign-in ───────────────────────────────────────────────────
  async oauthSignIn(body: OAuthSignInRequest): Promise<AuthResult> {
    const fp = await getDeviceFingerprint()
    const res = await publicAPI.post<ApiEnvelope<AuthResult>>('/auth/oauth/signin', body, {
      headers: { 'X-Device-Fingerprint': fp },
    })
    return unwrap(res.data)
  },

  async listIdentities(): Promise<LinkedIdentity[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ identities: LinkedIdentity[] | null }>>(
      '/auth/oauth/identities',
    )
    return unwrap(res.data).identities ?? []
  },

  async linkIdentity(body: LinkIdentityRequest): Promise<void> {
    await authorizedAPI.post('/auth/oauth/identities', body)
  },

  async unlinkIdentity(provider: OAuthProvider): Promise<void> {
    await authorizedAPI.delete(`/auth/oauth/identities/${provider}`)
  },

  // ── Email verification ────────────────────────────────────────────────────
  async sendVerifyEmail(): Promise<void> {
    await authorizedAPI.post('/auth/verify-email/send')
  },

  async confirmVerifyEmail(token: string): Promise<VerifyEmailResult> {
    const res = await publicAPI.post<ApiEnvelope<VerifyEmailResult>>('/auth/verify-email', {
      token,
    })
    return unwrap(res.data)
  },

  // ── MFA enrollment ────────────────────────────────────────────────────────
  async mfaStatus(): Promise<MFAStatus> {
    const res = await authorizedAPI.get<ApiEnvelope<MFAStatus>>('/auth/mfa')
    return unwrap(res.data)
  },

  async mfaSetup(): Promise<MFASetupResult> {
    const res = await authorizedAPI.post<ApiEnvelope<MFASetupResult>>('/auth/mfa/setup')
    return unwrap(res.data)
  },

  async mfaConfirm(code: string): Promise<MFAConfirmResult> {
    const res = await authorizedAPI.post<ApiEnvelope<MFAConfirmResult>>(
      '/auth/mfa/confirm',
      { code },
    )
    return unwrap(res.data)
  },

  async mfaDisable(password: string): Promise<void> {
    await authorizedAPI.delete('/auth/mfa', { data: { password } })
  },

  async mfaRegenerateRecoveryCodes(password: string): Promise<MFAConfirmResult> {
    const res = await authorizedAPI.post<ApiEnvelope<MFAConfirmResult>>(
      '/auth/mfa/recovery-codes',
      { password },
    )
    return unwrap(res.data)
  },

  // ── Sessions ──────────────────────────────────────────────────────────────
  async listSessions(): Promise<SessionInfo[]> {
    const res = await authorizedAPI.get<ApiEnvelope<SessionInfo[]>>('/account/sessions')
    return unwrap(res.data) ?? []
  },

  async revokeSession(id: string): Promise<void> {
    await authorizedAPI.delete(`/account/sessions/${id}`)
  },

  async revokeOtherSessions(): Promise<void> {
    await authorizedAPI.delete('/account/sessions')
  },

  // ── Own account ───────────────────────────────────────────────────────────
  async getProfile(): Promise<AccountProfile> {
    const res = await authorizedAPI.get<ApiEnvelope<AccountProfile>>('/account/profile')
    return unwrap(res.data)
  },

  async updateProfile(body: UpdateProfileRequest): Promise<AccountProfile> {
    const res = await authorizedAPI.patch<ApiEnvelope<AccountProfile>>('/account/profile', body)
    return unwrap(res.data)
  },

  async requestEmailChange(body: ChangeEmailRequest): Promise<void> {
    await authorizedAPI.post('/account/email', body)
  },

  async cancelEmailChange(): Promise<void> {
    await authorizedAPI.delete('/account/email')
  },

  /** Emails a link that lets a Google or Apple user choose a password. */
  async sendPasswordSetup(): Promise<void> {
    await authorizedAPI.post('/account/password-setup')
  },

  async deleteAccount(body: DeleteAccountRequest): Promise<void> {
    await authorizedAPI.delete('/account', { data: body })
  },
}
