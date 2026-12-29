import { useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Search, SearchX, UtensilsCrossed, X } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { useCategories, useItems } from '@/features/menu'
import { menuService } from '@/features/menu/api/menu.service'
import { DishPhoto } from '@/features/menu/components/dish-photo'
import type { MenuItem } from '@/features/menu/interfaces'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { getApiErrorMessage } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { cn } from '@/lib/utils'
import { useCurrentUser } from '@/store/store.hooks'
import { useCart } from '../../hooks/use-cart'
import { useOrderDraft } from '../../hooks/use-order-draft'
import { useRemoveDish } from '../../hooks/use-remove-dish'
import { hasOptions, plainLine } from '../../lib/dish'
import type { CartLine } from '../../schemas/order.schema'
import { type DishDraft, DishOptions } from '../dish-options'
import { CartButton } from './cart-button'
import { CartSheet } from './cart-sheet'
import { DishCard } from './dish-card'

/** Takes an order: tap dishes, open the order, say where it goes. */
export function OrderNew({ tableId }: { tableId?: string }) {
  const queryClient = useQueryClient()
  const user = useCurrentUser()
  const cart = useCart(`tavola-cart:${user?.id ?? 'staff'}`)
  const draft = useOrderDraft(`tavola-order:${user?.id ?? 'staff'}`, tableId)
  const categoriesQuery = useCategories()
  const itemsQuery = useItems()

  const [search, setSearch] = useState('')
  const query = useDebouncedValue(search).trim().toLowerCase()
  const [categoryId, setCategoryId] = useState<string>()
  const [cartOpen, setCartOpen] = useState(false)
  // Kept while its sheet closes, so the content does not vanish mid-slide.
  const [dish, setDish] = useState<MenuItem | null>(null)
  const [dishOpen, setDishOpen] = useState(false)
  // The refused cart line whose choices are being made again.
  const [repairing, setRepairing] = useState<CartLine | null>(null)
  const [loadingId, setLoadingId] = useState<string>()
  const removeDish = useRemoveDish(cart)
  const drafts = useRef(new Map<string, DishDraft>())

  const items = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data])
  const categories = useMemo(
    () =>
      (categoriesQuery.data ?? []).filter(
        (c) => c.active && items.some((i) => i.category_id === c.id),
      ),
    [categoriesQuery.data, items],
  )
  const sections = useMemo(
    () =>
      categories
        // A search looks through the whole menu, whichever category is open.
        .filter((c) => query || !categoryId || c.id === categoryId)
        .map((c) => ({
          ...c,
          items: items
            .filter(
              (i) =>
                i.category_id === c.id &&
                `${i.name} ${i.description}`.toLowerCase().includes(query),
            )
            .sort((a, b) => Number(b.available) - Number(a.available)),
        }))
        .filter((c) => c.items.length > 0),
    [categories, items, query, categoryId],
  )
  const currency = items[0]?.currency ?? 'USD'
  const loading = itemsQuery.isLoading || categoriesQuery.isLoading
  const error = itemsQuery.error ?? categoriesQuery.error

  // The list has no sizes or extras. A dish without any goes in with one tap.
  const pick = async (itemId: string, repair: CartLine | null = null) => {
    setLoadingId(itemId)
    try {
      const full = await queryClient.fetchQuery({
        queryKey: queryKeys.menu.item(itemId),
        queryFn: () => menuService.getItem(itemId),
        // A refused line means the copy we hold is out of date.
        staleTime: repair ? 0 : 60_000,
      })
      if (hasOptions(full)) {
        setRepairing(repair)
        setDish(full)
        setDishOpen(true)
      } else if (repair) {
        const { quantity, notes } = repair
        cart.replace(repair.uid, { ...plainLine(full), quantity, notes })
      } else {
        cart.add(plainLine(full))
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not add this dish'))
    } finally {
      setLoadingId(undefined)
    }
  }

  const draftId = repairing?.uid ?? dish?.id ?? ''

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" asChild>
          <Link to="/orders" aria-label="Back to orders">
            <ArrowLeft />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">New order</h1>
          <p className="text-sm text-muted-foreground">Tap what the guest wants.</p>
        </div>
      </div>

      {/* Stays in view, so the order is one tap away from any dish. */}
      <div className="sticky top-14 z-20 -mx-4 space-y-3 bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xl">
          <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search a dish or drink"
            aria-label="Search a dish or drink"
            className="h-12 rounded-full bg-card pl-11"
          />
        </div>
        <CartButton cart={cart} currency={currency} onOpen={() => setCartOpen(true)} />
        </div>
        {categories.length > 1 && (
          <div
            role="group"
            aria-label="Category"
            className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {[{ id: undefined, name: 'Everything' }, ...categories].map((c) => {
              const on = !query && c.id === categoryId
              return (
                <button
                  key={c.id ?? 'all'}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setCategoryId(c.id)
                    setSearch('')
                  }}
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
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl sm:h-64" />
          ))}
        </div>
      ) : sections.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-4 py-16 text-center text-sm text-muted-foreground">
          {query ? <SearchX className="size-7" /> : <UtensilsCrossed className="size-7" />}
          {error
            ? getApiErrorMessage(error, 'Could not load the menu')
            : query
              ? `Nothing on the menu matches "${search.trim()}".`
              : 'There is nothing on the menu yet. A manager can add dishes.'}
          {error ? (
            <Button
              variant="outline"
              onClick={() => {
                void itemsQuery.refetch()
                void categoriesQuery.refetch()
              }}
            >
              Try again
            </Button>
          ) : (
            query && (
              <Button variant="outline" onClick={() => setSearch('')}>
                <X /> Clear search
              </Button>
            )
          )}
        </div>
      ) : (
        sections.map((section) => (
          <section
            key={section.id}
            className="space-y-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300"
          >
            <h2 className="text-lg font-semibold">{section.name}</h2>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {section.items.map((item) => (
                <DishCard
                  key={item.id}
                  item={item}
                  inCart={cart.quantityOf(item.id)}
                  busy={loadingId === item.id}
                  onPick={(i) => void pick(i.id)}
                  onRemove={(i) => removeDish(cart.lines.filter((l) => l.menu_item_id === i.id))}
                />
              ))}
            </div>
          </section>
        ))
      )}

      <Sheet open={dishOpen} onOpenChange={setDishOpen}>
        <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          {dish && (
            <DishOptions
              key={draftId}
              draft={drafts.current.get(draftId)}
              onDraft={(d) => drafts.current.set(draftId, d)}
              initial={repairing ?? undefined}
              dish={dish}
              allowStandard
              noteMax={500}
              notePlaceholder="No onions, nut allergy…"
              onAdd={(line) => {
                if (repairing) cart.replace(repairing.uid, line)
                else cart.add(line)
                setDishOpen(false)
                drafts.current.delete(draftId)
              }}
            >
              <DishPhoto src={dish.image_url} className="aspect-[16/8] w-full" />
              <div className="px-6 pt-5">
                <SheetTitle className="text-2xl font-semibold">{dish.name}</SheetTitle>
                <SheetDescription className="mt-1">
                  {dish.description || 'Choose how the guest wants it.'}
                </SheetDescription>
              </div>
            </DishOptions>
          )}
        </SheetContent>
      </Sheet>

      <CartSheet
        open={cartOpen}
        onOpenChange={setCartOpen}
        cart={cart}
        currency={currency}
        draft={draft}
        onChooseAgain={(line) => void pick(line.menu_item_id, line)}
      />
    </div>
  )
}
