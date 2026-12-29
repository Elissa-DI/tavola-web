import { useNavigate } from '@tanstack/react-router'
import { UtensilsCrossed } from 'lucide-react'
import { useMemo, useState } from 'react'

import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { getApiErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useCategories, useItems } from '../hooks/use-menu'
import { waiterColumns } from '../table/menu-columns'
import { itemFilters, WAITER_SORTS } from '../table/menu-filters'
import { WaiterDishCard } from './dish-card'

/** The menu as a lookup tool for the floor: no totals, no averages, no editing. */
export function WaiterMenu() {
  const navigate = useNavigate()
  const categoriesQuery = useCategories()
  const itemsQuery = useItems()
  const [categoryId, setCategoryId] = useState<string>()

  const items = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data])
  // Hidden categories are not on the guest menu, so they cannot be sold.
  const categories = useMemo(
    () =>
      (categoriesQuery.data ?? []).filter(
        (c) => c.active && items.some((i) => i.category_id === c.id),
      ),
    [categoriesQuery.data, items],
  )
  const names = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories])
  const sellable = useMemo(() => items.filter((i) => names.has(i.category_id)), [items, names])
  const visible = useMemo(
    () =>
      sellable
        .filter((i) => !categoryId || i.category_id === categoryId)
        // What can be sold comes first.
        .sort((a, b) => Number(b.available) - Number(a.available)),
    [sellable, categoryId],
  )

  const columns = useMemo(() => waiterColumns((id) => names.get(id) ?? ''), [names])
  const filters = useMemo(
    () => itemFilters({ items: sellable, categories, manager: false }),
    [sellable, categories],
  )
  const unavailable = sellable.filter((i) => !i.available).length
  const error = itemsQuery.error ?? categoriesQuery.error

  return (
    <div className="space-y-5">
      <PageHeader
        title="Menu"
        description={
          unavailable > 0
            ? `${unavailable} ${unavailable === 1 ? 'dish is' : 'dishes are'} not available right now.`
            : 'What you can sell, what it contains and how long it takes.'
        }
      />

      {categories.length > 1 && (
        <div
          role="group"
          aria-label="Category"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {[{ id: undefined, name: 'All' }, ...categories].map((c) => {
            const on = c.id === categoryId
            return (
              <button
                key={c.id ?? 'all'}
                type="button"
                aria-pressed={on}
                onClick={() => setCategoryId(c.id)}
                className={cn(
                  'h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  on
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-card hover:border-primary/40 hover:bg-muted',
                )}
              >
                {c.name}
              </button>
            )
          })}
        </div>
      )}

      <DataTable
        columns={columns}
        data={visible}
        loading={itemsQuery.isLoading || categoriesQuery.isLoading}
        searchColumn="name"
        searchPlaceholder="Search a dish or ingredient, e.g. nuts"
        filters={filters}
        sorts={WAITER_SORTS}
        pageSize={24}
        renderCard={(item) => (
          <WaiterDishCard item={item} category={names.get(item.category_id) ?? ''} />
        )}
        defaultView="cards"
        viewKey="menu-floor"
        onRowClick={(item) =>
          void navigate({ to: '/menu/$itemId', params: { itemId: item.id } })
        }
        emptyState={
          <div className="flex h-40 flex-col items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground">
            <UtensilsCrossed className="h-6 w-6" />
            {error
              ? getApiErrorMessage(error, 'Could not load the menu')
              : 'The menu is empty. A manager can add dishes.'}
          </div>
        }
      />
    </div>
  )
}
