import { Check, ChefHat, CircleDot, DoorOpen, Plus, Square, Users, Wine } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useFillStarter, useStarterSuggestions } from '../hooks/use-starter'
import type { StarterKind, StarterRow } from '../interfaces'
import { STARTER_COPY } from '../lib/copy'
import { starterSchema, type StarterDraft } from '../schemas/starter.schema'

interface DraftDish {
  key: string
  on: boolean
  name: string
  price: string
}
interface DraftRow {
  key: string
  on: boolean
  name: string
  source: StarterRow
  items: DraftDish[]
}

const toDraft = (rows: StarterRow[]): DraftRow[] =>
  rows.map((row) => ({
    key: row.key,
    on: true,
    name: row.name,
    source: row,
    items: (row.items ?? []).map((d) => ({
      key: d.key,
      on: true,
      name: d.name,
      price: (d.price_cents / 100).toFixed(2),
    })),
  }))

interface StarterDialogProps {
  kind: StarterKind
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Shows what will be created, lets the manager trim and rename, then adds it. */
export function StarterDialog({ kind, open, onOpenChange }: StarterDialogProps) {
  const copy = STARTER_COPY[kind]
  const query = useStarterSuggestions(kind, open)
  const fill = useFillStarter(kind)
  const [rows, setRows] = useState<DraftRow[]>([])
  const [withDishes, setWithDishes] = useState(false)

  const suggested = query.data?.rows

  useEffect(() => {
    if (!open) return
    setRows(toDraft(suggested ?? []))
    setWithDishes(false)
  }, [open, suggested])

  const selected = useMemo<StarterDraft>(
    () =>
      rows
        .filter((row) => row.on)
        .map((row) => ({
          key: row.key,
          name: row.name,
          items: withDishes
            ? row.items.filter((d) => d.on).map(({ key, name, price }) => ({ key, name, price }))
            : [],
        })),
    [rows, withDishes],
  )
  const checked = useMemo(() => starterSchema.safeParse(selected), [selected])
  const errors = useMemo(() => {
    const byField = new Map<string, string>()
    for (const issue of checked.error?.issues ?? []) {
      const [row, field, dish, dishField] = issue.path
      const rowKey = selected[Number(row)]?.key
      const id =
        field === 'items'
          ? `${rowKey}/${selected[Number(row)]?.items[Number(dish)]?.key}/${dishField}`
          : `${rowKey}/name`
      if (!byField.has(id)) byField.set(id, issue.message)
    }
    return byField
  }, [checked, selected])

  const patch = (key: string, change: Partial<DraftRow>) =>
    setRows((all) => all.map((row) => (row.key === key ? { ...row, ...change } : row)))
  const patchDish = (rowKey: string, key: string, change: Partial<DraftDish>) =>
    setRows((all) =>
      all.map((row) =>
        row.key === rowKey
          ? { ...row, items: row.items.map((d) => (d.key === key ? { ...d, ...change } : d)) }
          : row,
      ),
    )

  const offersDishes = rows.some((row) => row.items.length > 0)
  const dishCount = selected.reduce((sum, row) => sum + row.items.length, 0)
  const countLabel = `${selected.length} ${selected.length === 1 ? copy.one : copy.many}`

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!checked.success || selected.length === 0) return
    try {
      const result = await fill.mutateAsync({
        rows: checked.data.map((row) => ({
          key: row.key,
          name: row.name,
          items: row.items.map((d) => ({
            key: d.key,
            name: d.name,
            price_cents: Math.round(Number(d.price.replace(',', '.')) * 100),
          })),
        })),
      })
      toast.success(
        `${result.created} ${result.created === 1 ? copy.one : copy.many} added` +
          (result.dishes ? ` with ${result.dishes} hidden sample dishes` : ''),
      )
      onOpenChange(false)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not add the suggestions'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 p-0 sm:max-w-xl">
        <DialogHeader className="px-6 pb-4 pt-6">
          <DialogTitle>Start with suggested {copy.many}</DialogTitle>
          <DialogDescription>
            Untick what you do not need and rename the rest. Nothing is added until you confirm.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void submit(e)} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto border-y px-6 py-4">
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              {copy.effects.map((line) => (
                <li key={line} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {line}
                </li>
              ))}
            </ul>

            {offersDishes && (
              <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/40 p-3">
                <div className="space-y-0.5">
                  <Label htmlFor="starter-dishes">Add sample dishes too</Label>
                  <p className="text-xs text-muted-foreground">
                    They start hidden from guests. Check the prices, then make them available.
                  </p>
                </div>
                <Switch id="starter-dishes" checked={withDishes} onCheckedChange={setWithDishes} />
              </div>
            )}

            {query.isPending ? (
              <div className="space-y-2" aria-label="Loading suggestions">
                {Array.from({ length: 5 }, (_, i) => (
                  <Skeleton key={i} className="h-14 rounded-lg" />
                ))}
              </div>
            ) : query.isError ? (
              <div className="space-y-3 py-6 text-center text-sm text-muted-foreground">
                <p>{getApiErrorMessage(query.error, 'Could not load the suggestions')}</p>
                <Button type="button" variant="outline" size="sm" onClick={() => void query.refetch()}>
                  Try again
                </Button>
              </div>
            ) : (
              <ul className="space-y-2">
                {rows.map((row) => (
                  <li
                    key={row.key}
                    className={cn(
                      'rounded-lg border p-3 transition-colors',
                      row.on ? 'bg-card' : 'bg-muted/40',
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={row.on}
                        onCheckedChange={(on) => patch(row.key, { on: on === true })}
                        aria-label={`Add ${row.source.name}`}
                      />
                      <NameInput
                        value={row.name}
                        disabled={!row.on}
                        label={`Name for ${row.source.name}`}
                        placeholder={copy.placeholder}
                        error={errors.get(`${row.key}/name`)}
                        onChange={(name) => patch(row.key, { name })}
                      />
                      <RowFacts row={row.source} />
                    </div>
                    {row.source.description && (
                      <p className="mt-1 pl-7 text-xs text-muted-foreground">
                        {row.source.description}
                      </p>
                    )}
                    {withDishes && row.on && row.items.length > 0 && (
                      <ul className="mt-3 space-y-2 border-l pl-4 duration-200 animate-in fade-in-0 motion-reduce:animate-none sm:ml-2">
                        {row.items.map((d) => (
                          <li key={d.key} className="flex items-start gap-3">
                            <Checkbox
                              className="mt-2.5"
                              checked={d.on}
                              onCheckedChange={(on) => patchDish(row.key, d.key, { on: on === true })}
                              aria-label={`Add ${d.name || 'dish'}`}
                            />
                            <NameInput
                              value={d.name}
                              disabled={!d.on}
                              label="Dish name"
                              placeholder="e.g. Grilled tilapia"
                              error={errors.get(`${row.key}/${d.key}/name`)}
                              onChange={(name) => patchDish(row.key, d.key, { name })}
                            />
                            <div className="w-24 shrink-0">
                              <NameInput
                                value={d.price}
                                disabled={!d.on}
                                label={`Price of ${d.name}`}
                                placeholder="e.g. 4.50"
                                inputMode="decimal"
                                error={errors.get(`${row.key}/${d.key}/price`)}
                                onChange={(price) => patchDish(row.key, d.key, { price })}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <DialogFooter className="gap-2 px-6 py-4 sm:items-center">
            <p className="text-sm text-muted-foreground sm:mr-auto" aria-live="polite">
              {countLabel}
              {dishCount > 0 && ` and ${dishCount} dishes`} selected
            </p>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={fill.isPending || selected.length === 0 || !checked.success}
            >
              <Plus /> {fill.isPending ? 'Adding' : `Add ${countLabel}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function NameInput({
  label,
  error,
  onChange,
  ...input
}: {
  value: string
  label: string
  placeholder: string
  error?: string
  disabled: boolean
  inputMode?: 'decimal'
  onChange: (value: string) => void
}) {
  return (
    <div className="min-w-0 flex-1">
      <Input
        {...input}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        title={error}
        onChange={(e) => onChange(e.target.value)}
        className="h-9"
      />
      {error && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

const STATION_FACT = {
  kitchen: { icon: ChefHat, label: 'Kitchen' },
  bar: { icon: Wine, label: 'Bar' },
  other: { icon: CircleDot, label: 'Other' },
}

/** What the row will be set to, next to its name. */
function RowFacts({ row }: { row: StarterRow }) {
  if (row.table_kind) {
    const Icon = row.table_kind === 'room' ? DoorOpen : Square
    return (
      <span className="flex shrink-0 flex-col items-end text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Icon className="h-3.5 w-3.5" /> {row.zone}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5" /> {row.seats} seats
        </span>
      </span>
    )
  }
  if (!row.station_kind) return null
  const { icon: Icon, label } = STATION_FACT[row.station_kind]
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
      <Icon className="h-3.5 w-3.5" /> {label}
    </span>
  )
}
