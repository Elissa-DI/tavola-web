import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  ChefHat,
  Clock,
  FolderTree,
  Info,
  Pencil,
  Trash2,
  TriangleAlert,
  UtensilsCrossed,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { getApiErrorMessage, statusOf } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { allergensOf, dietsOf } from '@/lib/menu-tags'
import { cn } from '@/lib/utils'
import { usePermissions } from '@/store/store.hooks'
import { useItemActions } from '../hooks/use-item-actions'
import { useCategories, useMenuItem } from '../hooks/use-menu'
import type { MenuModifierGroup } from '../interfaces'
import { formatCents } from '../lib/money'
import { AllergenBadges, AvailabilityBadge, DietBadges } from './dish-badges'
import { DishPhoto } from './dish-photo'

/** "Pick 1", "Pick 1 to 3", "Pick up to 2", "Pick any". */
function pickRule({ min_select: min, max_select: max }: MenuModifierGroup): string {
  if (min > 0 && max === min) return `Pick ${min}`
  if (min > 0) return max > 0 ? `Pick ${min} to ${max}` : `Pick at least ${min}`
  return max > 0 ? `Pick up to ${max}` : 'Pick any'
}

function BackLink() {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground">
      <Link to="/menu">
        <ArrowLeft /> Menu
      </Link>
    </Button>
  )
}

export function ItemDetail({ itemId }: { itemId: string }) {
  const canManage = hasPermission(usePermissions(), 'menu.manage')
  const navigate = useNavigate()
  const query = useMenuItem(itemId)
  const categories = useCategories()
  const { toggle, deleteItem, busyId } = useItemActions()
  const item = query.data

  if (query.isPending) return <DetailSkeleton />
  if (!item) {
    const status = statusOf(query.error)
    return (
      <div className="space-y-4">
        <BackLink />
        <Card className="flex flex-col items-center gap-3 p-10 text-center text-muted-foreground">
          <UtensilsCrossed className="h-8 w-8" />
          <p>
            {status === 404 || status === 400
              ? 'This dish is no longer on the menu.'
              : getApiErrorMessage(query.error, 'Could not load the dish')}
          </p>
        </Card>
      </div>
    )
  }

  const category = categories.data?.find((c) => c.id === item.category_id)
  const variants = item.variants ?? []
  const groups = item.modifier_groups ?? []
  const facts = [
    { icon: FolderTree, label: 'Category', value: category?.name ?? 'No category' },
    { icon: ChefHat, label: 'Prepared at', value: item.station_name ?? 'No station' },
    {
      icon: Clock,
      label: 'Prep time',
      value: item.prep_minutes > 0 ? `${item.prep_minutes} minutes` : 'Not set',
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BackLink />
        {canManage && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() =>
                void deleteItem(item).then((gone) => {
                  if (gone) void navigate({ to: '/menu', replace: true })
                })
              }
            >
              <Trash2 /> Delete
            </Button>
            <Button asChild>
              <Link to="/menu/$itemId/edit" params={{ itemId: item.id }}>
                <Pencil /> Edit dish
              </Link>
            </Button>
          </div>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <DishPhoto
          src={item.image_url}
          alt={item.name}
          className={cn(
            'aspect-[4/3] w-full rounded-2xl border duration-300 animate-in fade-in-0 motion-reduce:animate-none lg:sticky lg:top-20',
            !item.available && 'opacity-70 grayscale',
          )}
          iconClassName="h-16 w-16"
        />

        <div className="space-y-6">
          <div className="space-y-3">
            <AvailabilityBadge available={item.available} />
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h1 className="font-display text-3xl font-semibold tracking-tight">{item.name}</h1>
              <p className="font-display text-2xl font-semibold tabular-nums text-primary">
                {formatCents(item.price_cents, item.currency)}
              </p>
            </div>
            {item.description ? (
              <p className="whitespace-pre-line text-muted-foreground">{item.description}</p>
            ) : (
              canManage && (
                <p className="text-sm text-muted-foreground">
                  No description yet. One helps guests choose.
                </p>
              )
            )}
          </div>

          <section
            aria-labelledby="allergens"
            className="space-y-2 rounded-xl border bg-card p-4"
          >
            <h2 id="allergens" className="text-sm font-semibold">
              Allergens
            </h2>
            {allergensOf(item).length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                <AllergenBadges item={item} />
              </div>
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Info className="h-4 w-4 shrink-0" /> None listed. Ask the kitchen if a guest has an
                allergy.
              </p>
            )}
            {dietsOf(item).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                <DietBadges item={item} />
              </div>
            )}
          </section>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl border bg-card p-3">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Icon className="h-3.5 w-3.5" /> {label}
                </dt>
                <dd className="mt-1 text-sm font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          {canManage && !item.station_id && (
            <p className="flex gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              No station prepares this dish, so Tavola has to guess where its orders go. Edit it and
              choose a station.
            </p>
          )}

          {canManage && (
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border bg-card p-4">
              <span className="space-y-0.5">
                <span className="block text-sm font-medium">Available to order</span>
                <span className="block text-xs text-muted-foreground">
                  Switch it off when an ingredient runs out.
                </span>
              </span>
              <Switch
                checked={item.available}
                disabled={busyId === item.id}
                onCheckedChange={(on) => toggle(item, on)}
                aria-label="Available to order"
              />
            </label>
          )}

          {variants.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold">Variants</h2>
              <PriceList
                rows={variants.map((v) => ({
                  id: v.id,
                  name: v.name,
                  price: formatCents(v.price_cents, item.currency),
                }))}
              />
            </section>
          )}

          {groups.map((group) => (
            <section key={group.id} className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-semibold">{group.name}</h2>
                <Badge variant={group.required ? 'default' : 'secondary'}>
                  {group.required ? 'Required' : 'Optional'}
                </Badge>
                <span className="text-sm text-muted-foreground">{pickRule(group)}</span>
              </div>
              <PriceList
                rows={(group.modifiers ?? []).map((m) => ({
                  id: m.id,
                  name: m.name,
                  price:
                    m.price_cents > 0
                      ? `+ ${formatCents(m.price_cents, item.currency)}`
                      : 'Included',
                }))}
              />
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

function PriceList({ rows }: { rows: { id: string; name: string; price: string }[] }) {
  return (
    <ul className="divide-y rounded-xl border bg-card">
      {rows.map((row) => (
        <li key={row.id} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
          <span>{row.name}</span>
          <span className="shrink-0 font-medium tabular-nums">{row.price}</span>
        </li>
      ))}
    </ul>
  )
}

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-24" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      </div>
    </div>
  )
}
