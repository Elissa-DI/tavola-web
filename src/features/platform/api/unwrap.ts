import type { ApiEnvelope } from '@/features/auth/interfaces'

/** Take `data` out of the envelope; a success without data is a server fault. */
export function unwrap<T>(envelope: ApiEnvelope<T>): T {
  if (envelope?.data === undefined) throw new Error('The server sent an empty response')
  return envelope.data
}
