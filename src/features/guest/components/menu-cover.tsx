import type { ReactNode } from 'react'
import { Armchair, DoorOpen } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { GuestTable } from '../interfaces'
import { tableName } from '../lib/menu'

/** Quarter circles that bite the keyline's corners, like an engraved menu card. */
const CORNERS = [
  '-left-px -top-px rounded-br-full border-b border-r',
  '-right-px -top-px rounded-bl-full border-b border-l',
  '-bottom-px -left-px rounded-tr-full border-r border-t',
  '-bottom-px -right-px rounded-tl-full border-l border-t',
]

interface CoverFrameProps {
  children: ReactNode
  /** Fill the screen: used when there is no menu to open. */
  full?: boolean
}

/** The menu's cover: emerald board with a champagne keyline. */
export function CoverFrame({ children, full }: CoverFrameProps) {
  return (
    <div
      className={cn(
        'bg-primary p-3 text-champagne dark:bg-card sm:p-4',
        full && 'flex min-h-screen flex-col supports-[height:1dvh]:min-h-dvh',
      )}
    >
      <div
        className={cn(
          'relative flex flex-col items-center border border-champagne/50 px-6 text-center',
          full ? 'flex-1 justify-center py-16' : 'py-10 sm:py-16',
        )}
      >
        {CORNERS.map((corner) => (
          <span
            key={corner}
            aria-hidden="true"
            className={cn('absolute size-6 border-champagne/50 bg-primary dark:bg-card', corner)}
          />
        ))}
        {children}
      </div>
    </div>
  )
}

function TableChip({ table }: { table: GuestTable }) {
  const Icon = table.kind === 'room' ? DoorOpen : Armchair
  const zone = table.zone.trim()
  return (
    <p className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full bg-champagne px-4 py-2 text-sm font-medium text-champagne-foreground">
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">You are at </span>
      <span className="truncate">
        {tableName(table)}
        {zone && `, ${zone}`}
      </span>
    </p>
  )
}

interface MenuCoverProps {
  venueName: string | undefined
  /** The name is still on its way; otherwise a missing name reads "Menu". */
  loading: boolean
  table: GuestTable | undefined
  tableLoading: boolean
}

export function MenuCover({ venueName, loading, table, tableLoading }: MenuCoverProps) {
  return (
    <header>
      <CoverFrame>
        {!venueName && loading ? (
          <Skeleton className="h-10 w-56 max-w-full bg-champagne/20 motion-reduce:animate-none sm:h-14 sm:w-80" />
        ) : (
          <h1 className="max-w-3xl text-balance break-words text-[clamp(2.25rem,9vw,4rem)] font-medium leading-[1.05]">
            {venueName ?? 'Menu'}
          </h1>
        )}
        {table && <TableChip table={table} />}
        {!table && tableLoading && (
          <Skeleton className="mt-6 h-9 w-32 rounded-full bg-champagne/20 motion-reduce:animate-none" />
        )}
      </CoverFrame>
    </header>
  )
}
