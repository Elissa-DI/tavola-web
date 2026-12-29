import {
  Ban,
  Check,
  ChefHat,
  Hourglass,
  Inbox,
  type LucideIcon,
  PackageCheck,
  UserRoundCheck,
  Utensils,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import type { Ticket } from '../interfaces'
import { formatClock } from '../lib/format'
import { isHeld } from '../lib/status'

interface Step {
  label: string
  icon: LucideIcon
  at?: string | null
  done: boolean
  hint?: string
}

function stepsOf(t: Ticket): Step[] {
  const steps: Step[] = [
    { label: 'Received', icon: Inbox, at: t.queued_at, done: true },
    { label: 'Preparing', icon: ChefHat, at: t.preparing_at, done: !!t.preparing_at || !!t.ready_at },
    { label: 'Ready', icon: PackageCheck, at: t.ready_at, done: !!t.ready_at },
  ]
  if (t.status === 'cancelled') {
    return [
      ...steps.filter((s) => s.done),
      { label: 'Cancelled', icon: Ban, at: t.cancelled_at, done: true },
    ]
  }
  steps.push({
    label: t.assigned_waiter_name ? `With ${t.assigned_waiter_name}` : 'Waiter',
    icon: UserRoundCheck,
    at: t.assigned_waiter_id ? t.assigned_at : null,
    done: !!t.assigned_waiter_id,
    hint: isHeld(t)
      ? 'Goes out with the rest of the order'
      : t.status === 'ready' && !t.assigned_waiter_id
        ? 'Waiting for somebody to come on shift'
        : undefined,
  })
  steps.push({
    label: 'Served',
    icon: Utensils,
    at: t.served_at,
    done: t.status === 'served',
    hint: t.auto_served ? 'Closed automatically' : undefined,
  })
  return steps
}

/** A ticket's way from the station to the table, with real times and names. */
export function TicketProgress({ ticket }: { ticket: Ticket }) {
  const steps = stepsOf(ticket)
  const current = steps.map((s) => s.done).lastIndexOf(true)
  return (
    <ol>
      {steps.map((step, i) => {
        const Icon = step.done && i < current ? Check : step.hint && !step.done ? Hourglass : step.icon
        const cancelled = step.label === 'Cancelled'
        return (
          <li key={step.label} className="relative flex gap-3 pb-4 last:pb-0">
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute left-[0.9375rem] top-8 h-[calc(100%-2rem)] w-0.5',
                  i < current ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
            <span
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-500',
                cancelled
                  ? 'bg-destructive text-destructive-foreground'
                  : step.done
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground',
              )}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className={cn('break-words text-sm', step.done ? 'font-medium' : 'text-muted-foreground')}>
                {step.label}
              </p>
              {step.hint && <p className="text-sm text-muted-foreground">{step.hint}</p>}
            </div>
            {step.done && step.at && (
              <time dateTime={step.at} className="pt-1 text-sm tabular-nums text-muted-foreground">
                {formatClock(step.at)}
              </time>
            )}
          </li>
        )
      })}
    </ol>
  )
}
