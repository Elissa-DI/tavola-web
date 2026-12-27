import { useEffect, useReducer, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { guestService } from '../api/guest.service'
import type { CallWaiterResult } from '../interfaces'

/** Pause between two calls from the same phone. */
const COOLDOWN_SECONDS = 45
/** The backend's rate-limit window, which every extra attempt restarts. */
const RATE_LIMIT_SECONDS = 60

type CallOutcome = Pick<CallWaiterResult, 'waiter_notified' | 'message'>

interface CallRecord {
  /** Epoch ms until which another call is held back. */
  until: number
  /** The server's answer, or null when it asked us to slow down. */
  outcome: CallOutcome | null
}

const storageKey = (slug: string, code: string) => `tavola-guest-call:${slug}:${code}`

function parseOutcome(value: unknown): CallOutcome | null {
  if (typeof value !== 'object' || value === null) return null
  const { waiter_notified, message } = value as Record<string, unknown>
  if (typeof waiter_notified !== 'boolean' || typeof message !== 'string') return null
  return { waiter_notified, message }
}

/** Kept in sessionStorage so reloading the page does not reset the pause. */
function readRecord(key: string): CallRecord | null {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (typeof parsed !== 'object' || parsed === null) return null
    const { until, outcome } = parsed as Record<string, unknown>
    const longest = Math.max(COOLDOWN_SECONDS, RATE_LIMIT_SECONDS) * 1000
    if (typeof until !== 'number' || until <= Date.now() || until > Date.now() + longest) {
      return null
    }
    return { until, outcome: parseOutcome(outcome) }
  } catch {
    return null
  }
}

function writeRecord(key: string, record: CallRecord) {
  try {
    sessionStorage.setItem(key, JSON.stringify(record))
  } catch {
    // Private browsing can refuse storage; the in-memory pause still applies.
  }
}

/** Whole seconds left until `until`, re-rendering while it runs. */
function useSecondsLeft(until: number): number {
  const [, tick] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    if (until <= Date.now()) return
    const timer = window.setInterval(() => {
      tick()
      if (Date.now() >= until) window.clearInterval(timer)
    }, 500)
    return () => window.clearInterval(timer)
  }, [until])
  return Math.max(0, Math.ceil((until - Date.now()) / 1000))
}

/** What to tell the guest when a call fails for a reason other than a 429. */
function describeFailure(error: unknown): string {
  const status = statusOf(error)
  if (status === 404) {
    return 'This table’s code is no longer active, so nobody was called. Please ask a member of staff.'
  }
  if (status === undefined && isAxiosError(error)) {
    return 'We couldn’t confirm your call went through. Check your connection and try again.'
  }
  if (status !== undefined && status < 500) {
    return getApiErrorMessage(error, 'Your call didn’t go through. Please try again.')
  }
  return 'Your call didn’t go through. Try again, or ask a member of staff.'
}

export function useCallWaiter(slug: string, code: string) {
  const key = storageKey(slug, code)
  const [record, setRecord] = useState<CallRecord | null>(() => readRecord(key))
  const secondsLeft = useSecondsLeft(record?.until ?? 0)
  const inFlight = useRef(false)

  const hold = (seconds: number, outcome: CallOutcome | null) => {
    const next = { until: Date.now() + seconds * 1000, outcome }
    setRecord(next)
    writeRecord(key, next)
  }

  const mutation = useMutation({
    mutationFn: (note: string) => guestService.callWaiter(slug, code, note),
    // Never queue a call made offline: it would fire long after the guest left.
    networkMode: 'always',
    onSuccess: ({ waiter_notified, message }) =>
      hold(COOLDOWN_SECONDS, { waiter_notified, message }),
    onError: (error) => {
      if (statusOf(error) === 429) hold(RATE_LIMIT_SECONDS, null)
    },
    onSettled: () => {
      inFlight.current = false
    },
  })

  const call = (note: string, onSent: () => void) => {
    // The ref closes the gap between a double tap and the disabled button.
    if (inFlight.current || (record && record.until > Date.now())) return
    inFlight.current = true
    mutation.mutate(note.trim(), { onSuccess: onSent })
  }

  const cooling = secondsLeft > 0
  return {
    call,
    calling: mutation.isPending,
    secondsLeft,
    cooling,
    outcome: record?.outcome ?? null,
    rateLimited: cooling && record?.outcome === null,
    failure:
      mutation.isError && statusOf(mutation.error) !== 429
        ? describeFailure(mutation.error)
        : null,
    clearFailure: mutation.reset,
  }
}
