import { useSyncExternalStore } from 'react'

import type { NotificationItem } from '@/features/notifications/interfaces'

/**
 * Alert sounds, made in the browser so there is no file to load. Each job has its
 * own, so people know what happened without looking at the screen.
 */
export type AlertSound =
  | 'kitchen'
  | 'bar'
  | 'deliver'
  | 'call'
  | 'cancelled'
  | 'attention'
  | 'update'

interface Note {
  /** Seconds after the sound starts. */
  at: number
  hz: number
  /** Seconds until it has faded out. */
  length: number
  /** Overtones as [multiple, loudness]: they make a bell, a glass or a horn. */
  tone: [number, number][]
  wave?: OscillatorType
}

const BELL: Note['tone'] = [[1, 0.5], [2, 0.3], [2.76, 0.25], [5.4, 0.12]]
const GLASS: Note['tone'] = [[1, 0.5], [2.32, 0.3], [4.25, 0.15]]
const WOOD: Note['tone'] = [[1, 0.8], [4, 0.2]]
const CHIME: Note['tone'] = [[1, 0.6], [2, 0.25], [3, 0.12]]
const HORN: Note['tone'] = [[1, 0.35], [2, 0.12]]

const notes = (
  tone: Note['tone'],
  length: number,
  steps: [at: number, hz: number][],
  wave?: OscillatorType,
): Note[] => steps.map(([at, hz]) => ({ at, hz, length, tone, wave }))

const SOUNDS: Record<AlertSound, Note[]> = {
  // A counter bell struck three times.
  kitchen: notes(BELL, 0.9, [[0, 1175], [0.17, 1175], [0.34, 1175], [0.95, 1175]]),
  // Two glasses clinking, twice.
  bar: notes(GLASS, 0.45, [[0, 2093], [0.09, 2637], [0.5, 2093], [0.59, 2637]]),
  // Three rising wooden notes, twice.
  deliver: notes(WOOD, 0.4, [[0, 784], [0.13, 1047], [0.26, 1319], [0.7, 784], [0.83, 1047], [0.96, 1319]]),
  // A doorbell, twice.
  call: notes(CHIME, 0.9, [[0, 1319], [0.35, 1047], [1.1, 1319], [1.45, 1047]]),
  // Three falling low notes.
  cancelled: notes(HORN, 0.35, [[0, 523], [0.22, 415], [0.44, 311]], 'sawtooth'),
  // Two notes swapping quickly.
  attention: notes(HORN, 0.2, [[0, 880], [0.18, 659], [0.36, 880], [0.54, 659], [0.72, 880], [0.9, 659]], 'square'),
  // One soft note.
  update: [{ at: 0, hz: 880, length: 0.4, tone: [[1, 0.25]] }],
}

/** Shown with a play button, so staff can learn them. */
export const SOUND_LIST: { sound: AlertSound; name: string; hint: string }[] = [
  { sound: 'kitchen', name: 'Kitchen order', hint: 'Counter bell' },
  { sound: 'bar', name: 'Bar order', hint: 'Clinking glasses' },
  { sound: 'deliver', name: 'Ready to deliver', hint: 'Three rising notes' },
  { sound: 'call', name: 'Table is calling', hint: 'Doorbell' },
  { sound: 'cancelled', name: 'Cancelled', hint: 'Three falling notes' },
  { sound: 'attention', name: 'Needs attention', hint: 'Fast alarm' },
]

/** Kinds come from the backend, see docs/ORDERS.md. null stays silent. */
const BY_KIND: Record<string, AlertSound | null> = {
  ticket_new: 'kitchen',
  ticket_new_bar: 'bar',
  ticket_assigned: 'deliver',
  waiter_call: 'call',
  ticket_cancelled: 'cancelled',
  ticket_unstaffed: 'attention',
  ticket_waiting: 'attention',
  waiter_call_waiting: 'attention',
  payment_due: 'attention',
  ticket_preparing: null,
}

// ─── State ──────────────────────────────────────────────────────────────────
const STORAGE_KEY = 'tavola.alert-sounds'

interface State {
  enabled: boolean
  /** Browsers stay silent until the page is clicked once after loading. */
  blocked: boolean
}

function readEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

let state: State = { enabled: readEnabled(), blocked: false }
const listeners = new Set<() => void>()

function update(patch: Partial<State>) {
  state = { ...state, ...patch }
  listeners.forEach((listen) => listen())
}

export function useAlertSounds(): State {
  return useSyncExternalStore(
    (listen) => {
      listeners.add(listen)
      return () => listeners.delete(listen)
    },
    () => state,
  )
}

/** Kept per device: a kitchen screen and a phone can differ. */
export function setAlertsEnabled(enabled: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
  } catch {
    // Private mode: it still applies until the page closes.
  }
  update({ enabled })
}

// ─── Playing ────────────────────────────────────────────────────────────────
let context: AudioContext | null = null
let output: AudioNode | null = null
/** When the last scheduled sound ends, so two never talk over each other. */
let busyUntil = 0
const GAP = 0.25
const MOST_QUEUED = 5

async function unlock(): Promise<void> {
  if (!context) {
    context = new AudioContext()
    // Loud enough for a kitchen without clipping.
    const limiter = context.createDynamicsCompressor()
    const volume = context.createGain()
    volume.gain.value = 0.9
    volume.connect(limiter).connect(context.destination)
    output = volume
    context.onstatechange = () => update({ blocked: context?.state !== 'running' })
  }
  if (context.state !== 'running') await context.resume()
}

function play(sound: AlertSound) {
  if (!context || !output || context.state !== 'running') return
  const start = Math.max(context.currentTime + 0.02, busyUntil)
  if (start - context.currentTime > MOST_QUEUED) return
  let end = start
  for (const note of SOUNDS[sound]) {
    const at = start + note.at
    for (const [multiple, loudness] of note.tone) {
      const oscillator = context.createOscillator()
      const fade = context.createGain()
      oscillator.type = note.wave ?? 'sine'
      oscillator.frequency.value = note.hz * multiple
      fade.gain.setValueAtTime(0.0001, at)
      fade.gain.exponentialRampToValueAtTime(loudness, at + 0.006)
      // Overtones die first, as they do on a real bell.
      fade.gain.exponentialRampToValueAtTime(0.0001, at + note.length / Math.sqrt(multiple))
      oscillator.connect(fade).connect(output)
      oscillator.start(at)
      oscillator.stop(at + note.length)
    }
    end = Math.max(end, at + note.length)
  }
  busyUntil = end + GAP
}

/** Plays a sound the person asked to hear, even when alerts are off. */
export async function previewSound(sound: AlertSound) {
  await unlock()
  busyUntil = 0
  play(sound)
}

/** Sounds a notification once, however many tabs are open. */
export function alertFor(item: NotificationItem) {
  const sound = item.kind && item.kind in BY_KIND ? BY_KIND[item.kind] : 'update'
  if (!sound || !state.enabled || context?.state !== 'running') return
  const ring = () => {
    play(sound)
    if (sound !== 'update') navigator.vibrate?.([200, 100, 200])
  }
  // Only on https and localhost; elsewhere every open tab rings.
  if (!navigator.locks) return ring()
  void navigator.locks.request(`tavola-alert-${item.id}`, { ifAvailable: true }, async (lock) => {
    if (!lock) return
    ring()
    await new Promise((done) => setTimeout(done, 5000)) // other tabs hear of it a moment later
  })
}

/** Gets sound ready while somebody is signed in. Returns the clean-up. */
export function startAlerts(): () => void {
  const onUse = () => {
    if (context?.state !== 'running') void unlock().catch(() => undefined)
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) update({ enabled: readEnabled() })
  }
  window.addEventListener('click', onUse, true)
  window.addEventListener('keydown', onUse, true)
  window.addEventListener('storage', onStorage)
  onUse() // allowed at once after signing in, or on a screen set to allow it
  // Give an allowed start a moment before saying that sound is blocked.
  const check = setTimeout(() => update({ blocked: context?.state !== 'running' }), 600)
  return () => {
    clearTimeout(check)
    window.removeEventListener('click', onUse, true)
    window.removeEventListener('keydown', onUse, true)
    window.removeEventListener('storage', onStorage)
  }
}
