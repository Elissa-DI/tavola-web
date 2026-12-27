import type { ReactNode } from 'react'
import { BellOff, type LucideIcon, RefreshCw, SearchX, UtensilsCrossed, WifiOff } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { GUTTER, PAGE_WIDTH } from '../lib/layout'
import { CoverFrame } from './menu-cover'

const ACTION = 'h-12 rounded-full px-6 text-base focus-visible:ring-2 focus-visible:ring-offset-2'

interface MessageProps {
  icon: LucideIcon
  title: string
  children: ReactNode
  action?: ReactNode
  role?: 'alert' | 'status'
}

function Message({ icon: Icon, title, children, action, role }: MessageProps) {
  return (
    <div className={cn(GUTTER, 'py-20 text-center')}>
      <div role={role}>
        <Icon className="mx-auto size-8 text-primary" aria-hidden="true" />
        <h2 className="mt-4 text-balance break-words text-2xl font-medium">{title}</h2>
        <p className="mx-auto mt-2 max-w-sm text-balance leading-relaxed text-muted-foreground">
          {children}
        </p>
      </div>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/** 404: unknown venue, or one that is suspended or closed. A closed cover. */
export function MenuUnavailable() {
  return (
    <main>
      <CoverFrame full>
        <UtensilsCrossed className="size-8" aria-hidden="true" />
        <h1 className="mt-6 max-w-md text-balance text-4xl font-medium leading-tight">
          This menu isn’t available
        </h1>
        <p className="mt-4 max-w-sm text-balance leading-relaxed text-primary-foreground dark:text-foreground">
          The link may be out of date, or the venue isn’t showing its menu online right now.
          Please ask a member of staff for a menu.
        </p>
      </CoverFrame>
    </main>
  )
}

export function MenuLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Message
      icon={WifiOff}
      title="The menu didn’t load"
      role="alert"
      action={
        <Button type="button" onClick={onRetry} className={ACTION}>
          <RefreshCw aria-hidden="true" /> Try again
        </Button>
      }
    >
      Check your phone’s connection and try again, or ask a member of staff for a menu.
    </Message>
  )
}

export function MenuEmpty() {
  return (
    <Message icon={UtensilsCrossed} title="Nothing on the menu yet">
      This venue hasn’t listed any dishes. Ask a member of staff what’s on today.
    </Message>
  )
}

export function NoMatches({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <Message
      icon={SearchX}
      title={query ? `Nothing matches “${query}”` : 'No dishes match these filters'}
      action={
        <Button type="button" variant="outline" onClick={onClear} className={ACTION}>
          Show the whole menu
        </Button>
      }
    >
      Try fewer words or filters, or ask your waiter what they’d suggest.
    </Message>
  )
}

interface TableNoticeProps {
  /** The code itself is unknown or switched off, so retrying cannot help. */
  unknownCode: boolean
  retrying: boolean
  onRetry: () => void
}

/** Why the call button is missing although the guest scanned a table. */
export function TableNotice({ unknownCode, retrying, onRetry }: TableNoticeProps) {
  return (
    <div className={cn(PAGE_WIDTH, GUTTER, 'pt-6')}>
      <div className="flex flex-col gap-3 rounded-xl bg-champagne px-5 py-4 text-champagne-foreground sm:flex-row sm:items-center sm:justify-between">
        <p role="status" className="flex items-start gap-3">
          <BellOff className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {unknownCode
            ? 'This table’s code isn’t active, so you can’t call a waiter from here. Please ask a member of staff.'
            : 'We couldn’t check which table you’re at, so calling a waiter is off for now.'}
        </p>
        {!unknownCode && (
          <button
            type="button"
            disabled={retrying}
            onClick={onRetry}
            className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-champagne-foreground/40 px-5 font-medium outline-none focus-visible:ring-2 focus-visible:ring-champagne-foreground disabled:opacity-60"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            {retrying ? 'Checking…' : 'Try again'}
          </button>
        )}
      </div>
    </div>
  )
}
