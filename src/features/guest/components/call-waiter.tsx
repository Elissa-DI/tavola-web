import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { BellRing, Check, ClipboardCheck } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { useCallWaiter } from '../hooks/use-call-waiter'
import type { GuestTable } from '../interfaces'
import { activeReason, CALL_REASONS, NOTE_MAX, toggleReason } from '../lib/call-reasons'
import { GUTTER, SAFE_BOTTOM } from '../lib/layout'
import { tableName } from '../lib/menu'
import { GuestSheet } from './guest-sheet'

type WaiterCall = ReturnType<typeof useCallWaiter>

interface CallFormProps {
  call: WaiterCall
  place: string
  note: string
  onNote: (note: string) => void
  onSent: () => void
}

function CallForm({ call, place, note, onNote, onSent }: CallFormProps) {
  const noteId = useId()
  const countId = useId()
  const reason = activeReason(note)

  return (
    <form
      className={cn('overflow-y-auto overscroll-contain px-6 pt-6', SAFE_BOTTOM)}
      onSubmit={(event) => {
        event.preventDefault()
        call.call(note, onSent)
      }}
    >
      <SheetTitle className="pr-12 text-2xl font-medium">Call a waiter</SheetTitle>
      <SheetDescription className="mt-1 text-base">
        Someone will come to {place}. Say why if it helps.
      </SheetDescription>

      <div role="group" aria-label="Quick reasons" className="mt-6 grid grid-cols-3 gap-2">
        {CALL_REASONS.map(({ text, icon: Icon }) => {
          const on = reason === text
          return (
            <button
              key={text}
              type="button"
              aria-pressed={on}
              onClick={() => onNote(toggleReason(note, text))}
              className={cn(
                'flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-center text-sm font-medium leading-tight outline-none transition-colors',
                'ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                on
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-card hover:border-primary/50',
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
              {text}
            </button>
          )
        })}
      </div>

      <div className="mt-6 flex items-baseline justify-between gap-4">
        <label htmlFor={noteId} className="text-sm font-medium">
          Note for the waiter (optional)
        </label>
        <span id={countId} className="text-sm tabular-nums text-muted-foreground">
          {note.length}/{NOTE_MAX}
          <span className="sr-only"> characters used</span>
        </span>
      </div>
      <Textarea
        id={noteId}
        aria-describedby={countId}
        rows={3}
        maxLength={NOTE_MAX}
        placeholder="We need two more chairs"
        value={note}
        onChange={(event) => onNote(event.target.value)}
        className="mt-2 resize-none bg-card focus-visible:ring-2 md:text-base"
      />

      <div role="alert" className="mt-4 empty:hidden">
        {call.rateLimited ? (
          <p>
            There have been a lot of calls from here in the last minute. Give it a moment
            before trying again, or catch a waiter’s eye.
          </p>
        ) : (
          call.failure && <p className="text-destructive dark:text-foreground">{call.failure}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={call.calling || call.cooling}
        aria-busy={call.calling}
        className="mt-6 h-14 w-full rounded-full text-base tabular-nums focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-75 [&_svg]:size-5"
      >
        <BellRing aria-hidden="true" />
        {call.calling
          ? 'Calling…'
          : call.cooling
            ? `Try again in ${call.secondsLeft}s`
            : 'Call a waiter'}
      </Button>
    </form>
  )
}

interface CallSentProps {
  call: WaiterCall
  /** The form just turned into this view, so focus has to follow it. */
  takeFocus: boolean
  onAgain: () => void
}

function CallSent({ call, takeFocus, onAgain }: CallSentProps) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (takeFocus) title.current?.focus()
  }, [takeFocus])

  if (!call.outcome) return null
  const { waiter_notified: notified, message } = call.outcome
  const Icon = notified ? BellRing : ClipboardCheck

  return (
    <div className={cn('overflow-y-auto px-6 pt-10 text-center', SAFE_BOTTOM)}>
      <span
        className={cn(
          'mx-auto flex size-16 items-center justify-center rounded-full',
          notified
            ? 'bg-primary text-primary-foreground'
            : 'bg-champagne text-champagne-foreground',
        )}
      >
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <SheetTitle
        ref={title}
        tabIndex={-1}
        className="mt-5 text-2xl font-medium outline-none"
      >
        {notified ? 'Waiter notified' : 'Request received'}
      </SheetTitle>
      <SheetDescription className="mx-auto mt-2 max-w-sm text-balance text-base text-foreground">
        {message}
      </SheetDescription>
      {!notified && (
        <p className="mx-auto mt-2 max-w-sm text-balance text-muted-foreground">
          No waiter could be alerted directly, so this may take longer. If you’re in a
          hurry, speak to anyone on the team.
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={call.cooling}
        onClick={onAgain}
        className="mt-8 h-12 w-full rounded-full text-base tabular-nums focus-visible:ring-2 disabled:text-muted-foreground disabled:opacity-100 [&_svg]:size-5"
      >
        <BellRing aria-hidden="true" />
        {call.cooling ? `You can call again in ${call.secondsLeft}s` : 'Call again'}
      </Button>
    </div>
  )
}

interface CallWaiterProps {
  slug: string
  code: string
  table: GuestTable
  /** The order button. When there is one, calling shrinks to its icon. */
  children?: ReactNode
}

/** The bar pinned to the bottom of the table page, and the sheet it opens. */
export function CallWaiter({ slug, code, table, children }: CallWaiterProps) {
  const call = useCallWaiter(slug, code)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<'form' | 'sent'>('form')
  const [justSent, setJustSent] = useState(false)
  const [note, setNote] = useState('')

  const recentlyCalled = call.cooling && call.outcome !== null

  const openSheet = () => {
    setJustSent(false)
    setView(recentlyCalled ? 'sent' : 'form')
    setOpen(true)
  }

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    // A failure the guest has read can go; one that arrives later must show.
    if (!next && !call.calling) call.clearFailure()
  }

  const barLabel = () => {
    if (call.calling) return 'Calling…'
    if (call.failure) return 'Call didn’t go through'
    if (recentlyCalled) {
      return call.outcome?.waiter_notified ? 'Waiter notified' : 'Request received'
    }
    return 'Call a waiter'
  }

  const handleSent = () => {
    setNote('')
    setJustSent(true)
    setView('sent')
  }

  return (
    <>
      <div
        role="region"
        aria-label="Order and call a waiter"
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pt-3',
          GUTTER,
          SAFE_BOTTOM,
        )}
      >
        <div className="mx-auto flex w-full max-w-md gap-3">
          {children}
          <Button
            type="button"
            variant={recentlyCalled || children ? 'outline' : 'default'}
            aria-haspopup="dialog"
            aria-label={children ? barLabel() : undefined}
            title={children ? barLabel() : undefined}
            onClick={openSheet}
            className={cn(
              'h-14 rounded-full text-base focus-visible:ring-2 focus-visible:ring-offset-2 [&_svg]:size-5',
              children ? 'w-14 shrink-0 p-0' : 'w-full',
            )}
          >
            {recentlyCalled ? <Check aria-hidden="true" /> : <BellRing aria-hidden="true" />}
            {!children && barLabel()}
          </Button>
        </div>
        <p role="status" className="sr-only">
          {!open && call.failure}
        </p>
      </div>
      <GuestSheet open={open} onOpenChange={handleOpenChange}>
        {view === 'sent' ? (
          <CallSent call={call} takeFocus={justSent} onAgain={() => setView('form')} />
        ) : (
          <CallForm
            call={call}
            place={tableName(table)}
            note={note}
            onNote={setNote}
            onSent={handleSent}
          />
        )}
      </GuestSheet>
    </>
  )
}
