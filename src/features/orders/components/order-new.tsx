import { useMemo, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  ArrowLeft,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Utensils,
} from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useCategories, useItems } from '@/features/menu'
import { useTables } from '@/features/tables'
import { cn } from '@/lib/utils'
import { getApiErrorMessage } from '@/lib/api-error'
import { useCreateOrder } from '../hooks/use-orders'
import type { CreateOrderPayload, OrderType } from '../interfaces'
import { formatCents } from '../lib/format'
import {
  type CartLine,
  lineEstimateCents,
  orderMetaDefaults,
  orderMetaSchema,
  type OrderMetaValues,
} from '../schemas/order.schema'
import { AddLineDialog } from './add-line-dialog'

const TYPE_LABEL: Record<OrderType, string> = {
  dine_in: 'Dine-in',
  takeaway: 'Takeaway',
  remote: 'Remote',
}

export function OrderNew() {
  const navigate = useNavigate()
  const createOrder = useCreateOrder()

  const categoriesQuery = useCategories()
  const itemsQuery = useItems()
  const tablesQuery = useTables()

  const items = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data])
  const categories = categoriesQuery.data ?? []
  const tables = tablesQuery.data ?? []
  const currency = items[0]?.currency ?? 'USD'

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [cart, setCart] = useState<CartLine[]>([])
  const [addItemId, setAddItemId] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  const form = useForm<OrderMetaValues>({
    resolver: zodResolver(orderMetaSchema),
    defaultValues: orderMetaDefaults,
  })
  const orderType = form.watch('type')

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((i) => {
      if (categoryFilter !== 'all' && i.category_id !== categoryFilter) return false
      if (q && !i.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [items, search, categoryFilter])

  const total = cart.reduce((sum, l) => sum + lineEstimateCents(l), 0)

  const openAdd = (itemId: string) => {
    setAddItemId(itemId)
    setAddOpen(true)
  }

  const setQty = (uid: string, delta: number) =>
    setCart((prev) =>
      prev.map((l) =>
        l.uid === uid ? { ...l, quantity: Math.max(1, Math.min(99, l.quantity + delta)) } : l,
      ),
    )

  const removeLine = (uid: string) => setCart((prev) => prev.filter((l) => l.uid !== uid))

  const submit = form.handleSubmit(async (meta) => {
    if (cart.length === 0) {
      toast.error('Add at least one dish to the order')
      return
    }
    const payload: CreateOrderPayload = {
      type: meta.type,
      lines: cart.map((l) => ({
        menu_item_id: l.menu_item_id,
        variant_id: l.variant_id,
        quantity: l.quantity,
        notes: l.notes || undefined,
        modifier_ids: l.modifiers.length > 0 ? l.modifiers.map((m) => m.id) : undefined,
      })),
    }
    if (meta.type === 'dine_in' && meta.table_id) payload.table_id = meta.table_id
    if (meta.guest_name.trim()) payload.guest_name = meta.guest_name.trim()
    if (meta.guest_phone.trim()) payload.guest_phone = meta.guest_phone.trim()
    if (meta.notes.trim()) payload.notes = meta.notes.trim()

    try {
      const order = await createOrder.mutateAsync(payload)
      toast.success('Order placed')
      navigate({ to: '/orders/$orderId', params: { orderId: order.id } })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not place the order'))
    }
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="New order"
        description="Build an order from the live menu, then send it to the stations."
        actions={
          <Button variant="outline" asChild>
            <Link to="/orders">
              <ArrowLeft className="h-4 w-4" /> Orders
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Dish picker */}
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes…"
                className="pl-9"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="sm:w-[180px]">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {itemsQuery.isLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : itemsQuery.isError ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 py-12 text-center text-sm text-muted-foreground">
                {getApiErrorMessage(itemsQuery.error, 'Could not load the menu')}
                <Button variant="outline" size="sm" onClick={() => void itemsQuery.refetch()}>
                  Try again
                </Button>
              </CardContent>
            </Card>
          ) : filteredItems.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-sm text-muted-foreground">
                <Utensils className="h-6 w-6" />
                No dishes match.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!item.available}
                  onClick={() => openAdd(item.id)}
                  className={cn(
                    'flex items-start gap-3 rounded-xl border border-border bg-card p-3 text-left transition-colors',
                    item.available
                      ? 'hover:border-primary/50 hover:bg-accent'
                      : 'cursor-not-allowed opacity-50',
                  )}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Utensils className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 font-medium leading-snug">
                      {item.name}
                    </span>
                    {!item.available && (
                      <Badge variant="secondary" className="mt-1">
                        Unavailable
                      </Badge>
                    )}
                    {item.description && (
                      <span className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {item.description}
                      </span>
                    )}
                    <span className="mt-1.5 block text-sm tabular-nums">
                      {formatCents(item.price_cents, item.currency)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky cart */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <Card>
            <CardContent className="space-y-4 p-4">
              <h2 className="flex items-center gap-2 font-semibold">
                <ShoppingCart className="h-5 w-5 text-muted-foreground" /> Order
                <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
                  {cart.length}
                </span>
              </h2>

              <Form {...form}>
                <form onSubmit={submit} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(type) => {
                            field.onChange(type)
                            // Only dine-in orders have a table; don't keep an old choice.
                            if (type !== 'dine_in') form.setValue('table_id', '')
                          }}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {(Object.keys(TYPE_LABEL) as OrderType[]).map((t) => (
                              <SelectItem key={t} value={t}>
                                {TYPE_LABEL[t]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {orderType === 'dine_in' && (
                    <FormField
                      control={form.control}
                      name="table_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Table</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Choose a table" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {tables.map((t) => (
                                <SelectItem key={t.id} value={t.id}>
                                  {t.label}
                                  {t.zone ? ` · ${t.zone}` : ''}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="guest_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Guest name</FormLabel>
                          <FormControl>
                            <Input placeholder="Optional" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="guest_phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Guest phone</FormLabel>
                          <FormControl>
                            <Input placeholder="Optional" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Order notes</FormLabel>
                        <FormControl>
                          <Textarea rows={2} placeholder="Optional" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Lines */}
                  <div className="space-y-2">
                    {cart.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
                        No dishes yet. Pick from the menu.
                      </p>
                    ) : (
                      cart.map((line) => (
                        <div
                          key={line.uid}
                          className="space-y-1 rounded-lg border border-border p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">
                                {line.name}
                                {line.variant_name ? ` · ${line.variant_name}` : ''}
                              </p>
                              {line.modifiers.length > 0 && (
                                <p className="text-xs text-muted-foreground">
                                  {line.modifiers.map((m) => m.name).join(', ')}
                                </p>
                              )}
                              {line.notes && (
                                <p className="text-xs italic text-muted-foreground">
                                  {line.notes}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm tabular-nums">
                                {formatCents(lineEstimateCents(line), currency)}
                              </span>
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                aria-label="Remove line"
                                onClick={() => removeLine(line.uid)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              className="h-7 w-7"
                              aria-label="Decrease quantity"
                              onClick={() => setQty(line.uid, -1)}
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </Button>
                            <span className="w-6 text-center text-sm tabular-nums">
                              {line.quantity}
                            </span>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              className="h-7 w-7"
                              aria-label="Increase quantity"
                              onClick={() => setQty(line.uid, 1)}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <span className="text-sm text-muted-foreground">Estimated total</span>
                    <span className="font-display text-xl font-semibold tabular-nums">
                      {formatCents(total, currency)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    An estimate — the server confirms final pricing when the order is placed.
                  </p>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={cart.length === 0 || createOrder.isPending}
                  >
                    {createOrder.isPending ? 'Placing…' : 'Place order'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>

      <AddLineDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        itemId={addItemId}
        currency={currency}
        onAdd={(line) => setCart((prev) => [...prev, line])}
      />
    </div>
  )
}
