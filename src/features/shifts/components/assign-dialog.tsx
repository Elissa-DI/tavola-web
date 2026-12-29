import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarPlus, Check, Search } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DayPicker } from '@/features/shifts/components/day-picker'
import { useAssign } from '@/features/shifts/hooks/use-shifts'
import type { RosterView, ShiftPerson } from '@/features/shifts/interfaces'
import {
  addDays,
  COLOR_CLASS,
  dayLabel,
  hoursLabel,
  personName,
  weekdayOf,
  WEEKDAYS,
} from '@/features/shifts/lib/time'
import { assignSchema, type AssignValues } from '@/features/shifts/schemas/shift.schema'

export interface AssignPreset {
  userId?: string
  date?: string
  templateId?: string
}

export function AssignDialog({
  preset,
  onClose,
  roster,
}: {
  /** What the manager clicked; null keeps the dialog closed. */
  preset: AssignPreset | null
  onClose: () => void
  roster: RosterView
}) {
  const assign = useAssign()
  const { templates, today, week_start: week } = roster
  const people = useMemo(
    () => roster.people.filter((p) => p.status !== 'disabled'),
    [roster.people],
  )
  const form = useForm<AssignValues>({ resolver: zodResolver(assignSchema) })
  const { reset } = form

  useEffect(() => {
    if (!preset) return
    const template =
      templates.find((t) => t.id === preset.templateId) ??
      templates.find((t) => preset.date && t.days.includes(weekdayOf(preset.date))) ??
      templates[0]
    reset({
      user_ids: preset.userId ? [preset.userId] : [],
      template_id: template?.id ?? '',
      mode: 'dates',
      dates: preset.date ? [preset.date] : [],
      days: template?.days ?? [],
      start_date: week > today ? week : today,
      end_date: '',
    })
    // Only when opened: live roster refreshes must not wipe what is being typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, reset])

  const mode = form.watch('mode')

  const onSubmit = (v: AssignValues) =>
    assign.mutate(
      {
        user_ids: v.user_ids,
        template_id: v.template_id,
        ...(v.mode === 'dates'
          ? { dates: v.dates }
          : { days: v.days, start_date: v.start_date, end_date: v.end_date || undefined }),
      },
      {
        onSuccess: () => {
          toast.success(
            v.user_ids.length === 1 ? 'Added to the roster' : `${v.user_ids.length} people added`,
          )
          onClose()
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not save the roster')),
      },
    )

  const dateOptions = (from: string) =>
    Array.from({ length: 7 }, (_, i) => {
      const date = addDays(from, i)
      return {
        value: date,
        top: dayLabel(date, { day: undefined, month: undefined }),
        bottom: String(Number(date.slice(8))),
        title: dayLabel(date, { weekday: 'long', month: 'long' }),
        disabled: date < today,
      }
    })

  return (
    <Dialog open={preset !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add to the roster</DialogTitle>
          <DialogDescription>
            Pick people, a shift and the days. Everyone added gets one notification.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="user_ids"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>People</FormLabel>
                  <PeoplePicker
                    people={people}
                    value={field.value ?? []}
                    onChange={field.onChange}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="template_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Shift</FormLabel>
                  <Select
                    value={field.value ?? ''}
                    onValueChange={(id) => {
                      field.onChange(id)
                      const days = templates.find((t) => t.id === id)?.days
                      if (days) form.setValue('days', days)
                    }}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a shift, e.g. Morning" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {templates.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          <span className="flex items-center gap-2">
                            <span className={cn('h-2.5 w-2.5 rounded-full', COLOR_CLASS[t.color].dot)} />
                            {t.name}
                            <span className="text-muted-foreground">{hoursLabel(t)}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Tabs
              value={mode ?? 'dates'}
              onValueChange={(v) => form.setValue('mode', v as AssignValues['mode'])}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="dates">Certain days</TabsTrigger>
                <TabsTrigger value="weekly">Every week</TabsTrigger>
              </TabsList>
            </Tabs>
            {mode === 'weekly' ? (
              <>
                <FormField
                  control={form.control}
                  name="days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Days of the week</FormLabel>
                      <DayPicker
                        label="Days of the week"
                        options={WEEKDAYS.map((name, i) => ({
                          value: i + 1,
                          top: name.slice(0, 3),
                          title: name,
                        }))}
                        value={field.value}
                        onChange={field.onChange}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="start_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First day</FormLabel>
                        <FormControl>
                          <Input type="date" min={today} placeholder="Choose a date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="end_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last day (optional)</FormLabel>
                        <FormControl>
                          <Input type="date" min={today} placeholder="Keeps repeating" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            ) : (
              <FormField
                control={form.control}
                name="dates"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Days</FormLabel>
                    <div className="space-y-1.5">
                      <DayPicker
                        label="This roster week"
                        options={dateOptions(week)}
                        value={field.value ?? []}
                        onChange={field.onChange}
                      />
                      <DayPicker
                        label="The week after"
                        options={dateOptions(addDays(week, 7))}
                        value={field.value ?? []}
                        onChange={field.onChange}
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={assign.isPending}>
                <CalendarPlus className="h-4 w-4" />
                {assign.isPending ? 'Saving…' : 'Add to roster'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

function PeoplePicker({
  people,
  value,
  onChange,
}: {
  people: ShiftPerson[]
  value: string[]
  onChange: (next: string[]) => void
}) {
  const [search, setSearch] = useState('')
  const term = useDebouncedValue(search).trim().toLowerCase()
  const shown = people.filter(
    (p) =>
      !term ||
      value.includes(p.id) ||
      `${personName(p)} ${p.email} ${p.roles.join(' ')}`.toLowerCase().includes(term),
  )
  return (
    <div className="space-y-2">
      {people.length > 6 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search people"
            placeholder="Search by name or role, e.g. waiter"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}
      <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border p-1.5">
        {shown.length === 0 && (
          <p className="px-2 py-3 text-sm text-muted-foreground">Nobody matches.</p>
        )}
        {shown.map((p) => {
          const on = value.includes(p.id)
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((id) => id !== p.id) : [...value, p.id])}
              className={cn(
                'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                on ? 'bg-primary/10' : 'hover:bg-accent',
              )}
            >
              <span
                className={cn(
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                  on && 'border-primary bg-primary text-primary-foreground',
                )}
              >
                {on && <Check className="h-3 w-3" />}
              </span>
              <span className="truncate font-medium">{personName(p)}</span>
              <span className="ml-auto truncate text-xs text-muted-foreground">
                {p.roles.join(', ') || 'No role'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
