import axios from 'axios'

/**
 * Codes the API puts in `error.code` when it refuses a sensitive account
 * change. They come with 422, not 401, so the client never mistakes a wrong
 * password for an expired session.
 */
export type AccountErrorCode =
  | 'wrong_password'
  | 'mfa_required'
  | 'mfa_invalid'
  | 'password_not_set'
  | 'last_owner'

export function accountErrorCode(error: unknown): AccountErrorCode | undefined {
  if (!axios.isAxiosError<{ error?: { code?: AccountErrorCode } }>(error)) return undefined
  return error.response?.data?.error?.code
}
