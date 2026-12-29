import { useMemo, useState } from 'react'
import { DoorOpen, Search, Table2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { type Table, useTables } from '@/features/tables'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'

const STATE_HINT: Partial<Record<Table['state'], string>> = {
  available: 'Free',
  booked: 'Booked',
  seated: 'Seated',
  ordering: 'Has an order',
  bill_requested: 'Wants the bill',
}

/** Search is only worth the space in a venue with many tables. */
const SEARCH_FROM = 9

/** Tables as tiles: one tap instead of a long dropdown. */
export function TablePicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const tablesQuery = useTables()
  const [search, setSearch] = useState('')
  const query = useDebouncedValue(search).trim().toLowerCase()

  const usable = useMemo(
    () => (tablesQuery.data ?? []).filter((t) => t.active && t.state !== 'out_of_service'),
    [tablesQuery.data],
  )
  const shown = usable.filter((t) => `${t.label} ${t.zone}`.toLowerCase().includes(query))

  if (tablesQuery.isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    )
  }
  if (tablesQuery.isError || usable.length === 0) {
    return (
      <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
        {tablesQuery.isError
          ? getApiErrorMessage(tablesQuery.error, 'Could not load the tables')
          : 'There are no tables in service. Choose takeaway, or ask a manager to add tables.'}
        {tablesQuery.isError && (
          <Button type="button" size="sm" variant="outline" onClick={() => void tablesQuery.refetch()}>
            Try again
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {usable.length >= SEARCH_FROM && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search a table or zone"
            aria-label="Search a table or zone"
            className="pl-9"
          />
        </div>
      )}
      <div role="radiogroup" aria-label="Table" className="grid max-h-60 grid-cols-3 gap-2 overflow-y-auto">
        {shown.map((t) => {
          const on = t.id === value
          const Icon = t.kind === 'room' ? DoorOpen : Table2
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(t.id)}
              className={cn(
                'flex min-h-16 min-w-0 flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                on ? 'border-primary bg-primary/10 text-primary' : 'bg-card hover:border-primary/40',
              )}
            >
              <span className="flex max-w-full items-center gap-1 font-semibold">
                <Icon className="size-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </span>
              <span className="max-w-full truncate text-xs text-muted-foreground">
                {t.zone ? `${t.zone} · ` : ''}
                {STATE_HINT[t.state]}
              </span>
            </button>
          )
        })}
      </div>
      {shown.length === 0 && (
        <p className="py-3 text-center text-sm text-muted-foreground">No table matches.</p>
      )}
    </div>
  )
}
