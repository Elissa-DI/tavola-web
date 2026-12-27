import axios from 'axios'

/**
 * Tavola error envelope: { success:false, message, error? }. Some flows carry
 * structured hints in `error` (e.g. captcha). getApiErrorMessage funnels any
 * thrown value into a friendly string so onError handlers never read a shape
 * that might not exist.
 */
interface TavolaErrorData {
  success?: boolean
  message?: string
  error?: unknown
}

/** The API writes Go-style lower-case messages; people read sentences. */
const sentence = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<TavolaErrorData>(error)) {
    const data = error.response?.data
    if (data?.message) return sentence(data.message)
    if (typeof data?.error === 'string') return sentence(data.error)
    return error.message || fallback
  }
  if (error instanceof Error) return error.message
  return fallback
}

/** True when a 400 login response signals that a captcha is now required. */
export function isCaptchaRequired(error: unknown): boolean {
  if (!axios.isAxiosError<TavolaErrorData>(error)) return false
  if (error.response?.status !== 400) return false
  const err = error.response?.data?.error
  return (
    !!err &&
    typeof err === 'object' &&
    (err as { captcha_required?: boolean }).captcha_required === true
  )
}

/** HTTP status of an axios error, or undefined. */
export function statusOf(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}
