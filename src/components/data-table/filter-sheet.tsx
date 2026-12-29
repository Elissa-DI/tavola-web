import { ArrowDownAZ, ArrowUpAZ, Check, RotateCcw, SlidersHorizontal, X } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import {
  EMPTY_FILTERS,
  isFilterSet,
  type FilterState,
  type FilterValue,
  type RangeValue,
  type SortOption,
  type TableFilter,
} from './filters'

const NO_SORT = 'default'

interface FilterSheetProps<T> {
  filters: TableFilter<T>[]
  sorts: SortOption<T>[]
  value: FilterState
  onApply: (next: FilterState) => void
}

/** The table's filter button and its right-side sheet. Nothing applies until Apply. */
export function FilterSheet<T>({ filters, sorts, value, onApply }: FilterSheetProps<T>) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<FilterState>(value)
  const count = filters.filter((f) => isFilterSet(value.values[f.id])).length

  const setValue = (id: string, next: FilterValue) =>
    setDraft((d) => ({ ...d, values: { ...d.values, [id]: next } }))

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(value)
        setOpen(next)
      }}
    >
      <SheetTrigger asChild>
        <Button variant="outline" className="h-10">
          <SlidersHorizontal className="h-4 w-4" /> Filters
          {count > 0 && (
            <Badge className="ml-0.5 h-5 min-w-5 justify-center px-1.5 tabular-nums">{count}</Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-6 py-5 text-left">
          <SheetTitle className="flex items-center gap-2 font-display">
            <SlidersHorizontal className="h-5 w-5 text-primary" /> Filters
          </SheetTitle>
          <SheetDescription>Narrow the list, then choose how it is sorted.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {sorts.length > 0 && (
            <section className="space-y-2">
              <Label htmlFor="table-sort">Sort by</Label>
              <div className="flex gap-2">
                <Select
                  value={draft.sort?.id ?? NO_SORT}
                  onValueChange={(id) =>
                    setDraft((d) => ({
                      ...d,
                      sort: id === NO_SORT ? undefined : { id, desc: d.sort?.desc ?? false },
                    }))
                  }
                >
                  <SelectTrigger id="table-sort" className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_SORT}>Default order</SelectItem>
                    {sorts.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10"
                  disabled={!draft.sort}
                  onClick={() =>
                    setDraft((d) =>
                      d.sort ? { ...d, sort: { ...d.sort, desc: !d.sort.desc } } : d,
                    )
                  }
                >
                  {draft.sort?.desc ? (
                    <ArrowUpAZ className="h-4 w-4" />
                  ) : (
                    <ArrowDownAZ className="h-4 w-4" />
                  )}
                  {draft.sort?.desc ? 'Descending' : 'Ascending'}
                </Button>
              </div>
            </section>
          )}

          {filters.map((filter) => {
            const Icon = filter.icon
            return (
              <section key={filter.id} className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                  {filter.label}
                </Label>
                {filter.type === 'select' ? (
                  <OptionChips
                    options={filter.options}
                    value={(draft.values[filter.id] as string[] | undefined) ?? []}
                    onChange={(next) => setValue(filter.id, next)}
                  />
                ) : (
                  <RangeInputs
                    label={filter.label}
                    kind={filter.type}
                    value={(draft.values[filter.id] as RangeValue | undefined) ?? {}}
                    onChange={(next) => setValue(filter.id, next)}
                  />
                )}
              </section>
            )
          })}
        </div>

        <SheetFooter className="flex-row items-center gap-2 border-t px-6 py-4 sm:justify-start">
          <Button variant="ghost" className="mr-auto" onClick={() => setDraft(EMPTY_FILTERS)}>
            <RotateCcw className="h-4 w-4" /> Reset
          </Button>
          <Button variant="outline" onClick={() => setOpen(false)}>
            <X className="h-4 w-4" /> Cancel
          </Button>
          <Button
            onClick={() => {
              onApply(draft)
              setOpen(false)
            }}
          >
            <Check className="h-4 w-4" /> Apply
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function OptionChips({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string; icon?: React.ComponentType<{ className?: string }> }[]
  value: string[]
  onChange: (next: string[]) => void
}) {
  if (options.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing to choose from yet.</p>
  }
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const on = value.includes(option.value)
        const Icon = option.icon
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() =>
              onChange(on ? value.filter((v) => v !== option.value) : [...value, option.value])
            }
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              on
                ? 'border-primary bg-primary text-primary-foreground'
                : 'bg-card hover:border-primary/40 hover:bg-muted',
            )}
          >
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

function RangeInputs({
  label,
  kind,
  value,
  onChange,
}: {
  label: string
  kind: 'number' | 'money' | 'date' | 'time'
  value: RangeValue
  onChange: (next: RangeValue) => void
}) {
  const numeric = kind === 'number' || kind === 'money'
  const shared = {
    type: numeric ? 'number' : kind,
    ...(numeric && { min: 0, step: kind === 'money' ? '0.01' : '1', inputMode: 'decimal' as const }),
  }
  return (
    <div className="flex items-center gap-2">
      <Input
        {...shared}
        aria-label={`${label}, from`}
        placeholder={numeric ? 'Min' : 'From'}
        value={value.from ?? ''}
        onChange={(e) => onChange({ ...value, from: e.target.value || undefined })}
      />
      <span className="text-sm text-muted-foreground">to</span>
      <Input
        {...shared}
        aria-label={`${label}, to`}
        placeholder={numeric ? 'Max' : 'To'}
        value={value.to ?? ''}
        onChange={(e) => onChange({ ...value, to: e.target.value || undefined })}
      />
    </div>
  )
}
