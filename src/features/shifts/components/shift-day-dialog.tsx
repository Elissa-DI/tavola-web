import { useEffect, useState } from 'react'
import { ArrowLeftRight, CalendarOff, CalendarX2, Undo2, UserMinus } from 'lucide-react'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { RosterEntry } from '@/features/shifts/components/roster-week'
import { useClearException, useSetException, useUnassign } from '@/features/shifts/hooks/use-shifts'
import type { RosterView } from '@/features/shifts/interfaces'
import { dayLabel, daysLabel, personName, venueTime } from '@/features/shifts/lib/time'

const NOTHING = 'nothing'

/** Everything a manager can do with one person's shift on one day. */
export function ShiftDayDialog({
  entry,
  onClose,
  roster,
}: {
  entry: RosterEntry | null
  onClose: () => void
  roster: RosterView
}) {
  // Keep the last entry while the dialog animates out.
  const [shown, setShown] = useState(entry)
  useEffect(() => {
    if (entry) setShown(entry)
  }, [entry])
  return (
    <Dialog open={entry !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        {shown && <Body key={keyOf(shown)} entry={shown} roster={roster} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

const refOf = (e: RosterEntry) => {
  const { assignment_id, date } = e.kind === 'work' ? e.shift : e.off
  return { assignment_id, date }
}
const keyOf = (e: RosterEntry) => `${e.kind}|${refOf(e).assignment_id}|${refOf(e).date}`

function Body({
  entry,
  roster,
  onClose,
}: {
  entry: RosterEntry
  roster: RosterView
  onClose: () => void
}) {
  const confirm = useConfirm()
  const setException = useSetException()
  const clearException = useClearException()
  const unassign = useUnassign()
  const [taker, setTaker] = useState('')
  const [inReturn, setInReturn] = useState(NOTHING)
  const [note, setNote] = useState('')

  const ref = refOf(entry)
  const userId = entry.kind === 'work' ? entry.shift.user_id : entry.off.user_id
  const person = roster.people.find((p) => p.id === userId)
  const name = personName(person)
  const assignment = roster.assignments.find((a) => a.id === ref.assignment_id)
  const shiftName =
    entry.kind === 'work'
      ? entry.shift.shift_name
      : (roster.templates.find((t) => t.id === entry.off.template_id)?.name ?? 'Shift')
  const now = new Date(roster.now).getTime()
  const over =
    entry.kind === 'work' ? new Date(entry.shift.end_at).getTime() <= now : ref.date < roster.today
  const changed = entry.kind === 'off' || Boolean(entry.shift.original_user_id)
  const repeats = assignment ? assignment.end_date !== assignment.start_date : false
  const busy = setException.isPending || clearException.isPending || unassign.isPending

  const others = roster.people.filter((p) => p.id !== userId && p.status !== 'disabled')
  const theirShifts = roster.occurrences.filter(
    (o) =>
      o.user_id === taker &&
      new Date(o.end_at).getTime() > now &&
      !(o.assignment_id === ref.assignment_id && o.date === ref.date),
  )

  const done = (message: string) => ({
    onSuccess: () => {
      toast.success(message)
      onClose()
    },
    onError: (err: unknown) => toast.error(getApiErrorMessage(err, 'Could not save the roster')),
  })

  const giveAway = () => {
    const [assignment_id, date] = inReturn.split('|')
    setException.mutate(
      {
        ...ref,
        kind: 'swap',
        user_id: taker,
        note,
        in_return: inReturn === NOTHING ? undefined : { assignment_id, date },
      },
      done(inReturn === NOTHING ? 'Shift handed over' : 'Shifts swapped'),
    )
  }

  const remove = async () => {
    const ok = await confirm({
      title: repeats ? `Take ${personName(roster.people.find((p) => p.id === assignment?.user_id))} off ${shiftName}?` : 'Remove this shift?',
      description: repeats
        ? `They no longer work it from ${dayLabel(ref.date)} on. Earlier days stay as they are.`
        : 'It disappears from the roster.',
      tone: 'destructive',
      confirmLabel: 'Remove',
    })
    if (ok) unassign.mutate(ref, done('Removed from the roster'))
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {name}: {entry.kind === 'off' ? 'day off' : shiftName}
        </DialogTitle>
        <DialogDescription>
          {dayLabel(ref.date, { weekday: 'long', month: 'long' })}
          {entry.kind === 'work' &&
            `, ${venueTime(entry.shift.start_at, roster.timezone)} to ${venueTime(entry.shift.end_at, roster.timezone)}`}
          {entry.kind === 'off' && `, instead of ${shiftName}`}
          {assignment && repeats && `. Repeats: ${daysLabel(assignment.days).toLowerCase()}`}
        </DialogDescription>
      </DialogHeader>

      {entry.kind === 'work' && entry.shift.original_user_id && (
        <p className="rounded-lg bg-muted px-3 py-2 text-sm">
          Covering for{' '}
          {personName(roster.people.find((p) => p.id === entry.shift.original_user_id))}.
        </p>
      )}
      {entry.kind === 'off' && entry.off.note && (
        <p className="rounded-lg bg-muted px-3 py-2 text-sm">{entry.off.note}</p>
      )}

      {over ? (
        <p className="text-sm text-muted-foreground">
          This day is over, so it can no longer be changed.
        </p>
      ) : (
        <div className="space-y-5">
          <section className="space-y-3">
            <h3 className="text-sm font-medium">Give it to someone else</h3>
            <Select
              value={taker}
              onValueChange={(id) => {
                setTaker(id)
                setInReturn(NOTHING)
              }}
            >
              <SelectTrigger aria-label="Who takes this shift">
                <SelectValue placeholder="Choose who takes it" />
              </SelectTrigger>
              <SelectContent>
                {others.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {personName(p)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {entry.kind === 'work' && theirShifts.length > 0 && (
              <div className="space-y-1.5">
                <Label htmlFor="in-return">In return, {name} works</Label>
                <Select value={inReturn} onValueChange={setInReturn}>
                  <SelectTrigger id="in-return">
                    <SelectValue placeholder="Nothing in return" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NOTHING}>Nothing in return</SelectItem>
                    {theirShifts.map((o) => (
                      <SelectItem key={`${o.assignment_id}|${o.date}`} value={`${o.assignment_id}|${o.date}`}>
                        {o.shift_name}, {dayLabel(o.date)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="shift-note">Note (optional)</Label>
              <Input
                id="shift-note"
                maxLength={200}
                placeholder="e.g. Doctor's appointment"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <Button className="w-full" disabled={!taker || busy} onClick={giveAway}>
              <ArrowLeftRight className="h-4 w-4" />
              {inReturn === NOTHING ? 'Hand over this shift' : 'Swap shifts'}
            </Button>
          </section>

          <section className="grid gap-2 border-t pt-4 sm:grid-cols-2">
            {entry.kind === 'work' && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  setException.mutate({ ...ref, kind: 'off', note }, done('Day off saved'))
                }
              >
                <CalendarOff className="h-4 w-4" /> Give a day off
              </Button>
            )}
            {changed && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => clearException.mutate(ref, done('Back to normal'))}
              >
                <Undo2 className="h-4 w-4" /> Undo this change
              </Button>
            )}
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive"
              disabled={busy}
              onClick={remove}
            >
              {repeats ? <UserMinus className="h-4 w-4" /> : <CalendarX2 className="h-4 w-4" />}
              {repeats ? 'Remove from this day on' : 'Remove shift'}
            </Button>
          </section>
        </div>
      )}
    </>
  )
}
