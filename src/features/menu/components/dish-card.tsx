import { Link } from '@tanstack/react-router'
import { Info, Pencil, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { allergensOf } from '@/lib/menu-tags'
import { cn } from '@/lib/utils'
import type { MenuItem } from '../interfaces'
import { formatCents } from '../lib/money'
import { AllergenBadges, AvailabilityBadge, DietBadges, NoStationBadge, PrepTime } from './dish-badges'
import { DishPhoto } from './dish-photo'

const CARD =
  'group relative flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow] duration-200 hover:border-primary/40 hover:shadow-md focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none'
const PHOTO =
  'aspect-[16/10] w-full transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none'

/** The dish name as a link that makes the whole card clickable. */
function DishLink({ item }: { item: MenuItem }) {
  return (
    <Link
      to="/menu/$itemId"
      params={{ itemId: item.id }}
      className="line-clamp-2 font-display text-lg font-semibold leading-snug outline-none after:absolute after:inset-0"
    >
      {item.name}
    </Link>
  )
}

interface ManagerDishCardProps {
  item: MenuItem
  category: string
  busy: boolean
  onToggle: (item: MenuItem, available: boolean) => void
  onDelete: (item: MenuItem) => void
}

export function ManagerDishCard({ item, category, busy, onToggle, onDelete }: ManagerDishCardProps) {
  return (
    <article className={CARD}>
      <div className="relative overflow-hidden">
        <DishPhoto
          src={item.image_url}
          className={cn(PHOTO, !item.available && 'opacity-60 grayscale')}
        />
        <AvailabilityBadge available={item.available} className="absolute left-3 top-3 shadow-sm" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <DishLink item={item} />
          <span className="shrink-0 pt-0.5 font-semibold tabular-nums text-primary">
            {formatCents(item.price_cents, item.currency)}
          </span>
        </div>
        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
          {item.description || 'No description yet.'}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{category}</span>
          {item.station_name ? <span>{item.station_name}</span> : <NoStationBadge />}
          <PrepTime minutes={item.prep_minutes} />
        </div>
        <div className="flex flex-wrap gap-1">
          <DietBadges item={item} />
        </div>
        {/* Above the card-wide link. */}
        <div className="relative z-10 mt-auto flex items-center gap-1 border-t pt-3">
          <label className="mr-auto flex cursor-pointer items-center gap-2 text-sm">
            <Switch
              checked={item.available}
              disabled={busy}
              onCheckedChange={(on) => onToggle(item, on)}
              aria-label={`${item.name} available`}
            />
            On the menu
          </label>
          <Button asChild size="icon" variant="ghost">
            <Link
              to="/menu/$itemId/edit"
              params={{ itemId: item.id }}
              aria-label={`Edit ${item.name}`}
            >
              <Pencil />
            </Link>
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Delete ${item.name}`}
            onClick={() => onDelete(item)}
          >
            <Trash2 className="text-destructive" />
          </Button>
        </div>
      </div>
    </article>
  )
}

/** What a waiter needs at the table: can I sell it, what is in it, how long. */
export function WaiterDishCard({ item, category }: { item: MenuItem; category: string }) {
  const hasAllergens = allergensOf(item).length > 0
  return (
    <article className={CARD}>
      <div className="relative overflow-hidden">
        <DishPhoto
          src={item.image_url}
          className={cn(PHOTO, 'aspect-[2/1]', !item.available && 'opacity-50 grayscale')}
        />
        {!item.available && (
          <p className="absolute inset-x-0 bottom-0 bg-foreground/85 px-4 py-1.5 text-center text-sm font-semibold text-background">
            Not available now
          </p>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-start justify-between gap-3">
          <DishLink item={item} />
          <span className="shrink-0 pt-0.5 font-semibold tabular-nums text-primary">
            {formatCents(item.price_cents, item.currency)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>{category}</span>
          <PrepTime minutes={item.prep_minutes} />
        </div>
        <div className="mt-auto space-y-1.5">
          {hasAllergens ? (
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-xs font-medium">Contains</span>
              <AllergenBadges item={item} />
            </div>
          ) : (
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Info className="h-3.5 w-3.5" /> No allergens listed. Ask the kitchen if unsure.
            </p>
          )}
          <div className="flex flex-wrap gap-1">
            <DietBadges item={item} />
          </div>
        </div>
      </div>
    </article>
  )
}
