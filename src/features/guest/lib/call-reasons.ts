import { CircleHelp, type LucideIcon, NotebookPen, ReceiptText } from 'lucide-react'

/** The backend's limit on the note. */
export const NOTE_MAX = 280

export const CALL_REASONS: { text: string; icon: LucideIcon }[] = [
  { text: 'Ready to order', icon: NotebookPen },
  { text: 'The bill, please', icon: ReceiptText },
  { text: 'Need help', icon: CircleHelp },
]

/** The quick reason a note currently opens with, if any. */
export function activeReason(note: string): string | undefined {
  return CALL_REASONS.find(({ text }) => note === text || note.startsWith(`${text}. `))?.text
}

/** Put a quick reason at the front of the note, keeping whatever the guest typed. */
export function toggleReason(note: string, reason: string): string {
  const current = activeReason(note)
  const typed = (current ? note.slice(current.length).replace(/^\.\s*/, '') : note).trim()
  if (current === reason) return typed
  return (typed ? `${reason}. ${typed}` : reason).slice(0, NOTE_MAX)
}
