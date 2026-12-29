import { isAxiosError } from 'axios'

import type { CartLine } from '../schemas/order.schema'

type Problem = NonNullable<CartLine['problem']>

/**
 * Which lines of an order the server refused, by position. Null when it failed
 * for another reason. Editing a dish gives its options new ids, so a cart that
 * was open meanwhile can hold old ones.
 */
export function refusedLines(error: unknown): Map<number, Problem> | null {
  if (!isAxiosError(error)) return null
  const detail = (error.response?.data as { error?: unknown } | undefined)?.error as
    | { code?: string; lines?: (Problem & { index: number })[] }
    | undefined
  if (detail?.code !== 'lines_refused' || !detail.lines?.length) return null
  return new Map(
    detail.lines.map(({ index, code, message }) => [
      index,
      { code, message: message.charAt(0).toUpperCase() + message.slice(1) },
    ]),
  )
}
