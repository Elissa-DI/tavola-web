import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight, ListChecks } from 'lucide-react'

import { Seo } from '@/components/seo'
import { useCart } from '@/features/orders/hooks/use-cart'
import { hasOptions, plainLine } from '@/features/orders/lib/dish'
import { useRetryKey } from '@/features/orders/lib/ids'
import type { CartLine } from '@/features/orders/schemas/order.schema'
import { statusOf } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useGuestMenu, useGuestTable } from '../hooks/use-guest'
import type { GuestMenu as GuestMenuData, GuestMenuItem } from '../interfaces'
import { GUTTER, PAGE_WIDTH } from '../lib/layout'
import { tableName } from '../lib/menu'
import { readMyOrders } from '../lib/my-orders'
import { CallWaiter } from './call-waiter'
import { DishSheet } from './dish-sheet'
import { CartButton, EmptyGuestCart, GuestCart } from './guest-cart'
import { GuestMenu } from './guest-menu'
import { GuestSheet } from './guest-sheet'
import { MenuCover } from './menu-cover'
import { CallBarSkeleton, MenuSkeleton } from './menu-skeleton'
import { MenuLoadError, MenuUnavailable, TableNotice } from './menu-states'

function describeMenu(menu: GuestMenuData): string {
  const names = menu.categories.slice(0, 4).map((c) => c.name)
  const listed = names.length > 0 ? `: ${names.join(', ')}` : ''
  return `See the menu at ${menu.venue_name}${listed}, with prices, dietary tags and allergens.`
}

/** The way back to an order that is being prepared. */
function MyOrderLink({ slug }: { slug: string }) {
  const [latest] = readMyOrders(slug)
  if (!latest) return null
  return (
    <div className={cn(PAGE_WIDTH, GUTTER, 'pt-6')}>
      <Link
        to="/v/$slug/o/$token"
        params={{ slug, token: latest.token }}
        className="flex min-h-14 items-center gap-3 rounded-xl bg-champagne px-5 py-3 font-medium text-champagne-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ListChecks className="size-5 shrink-0" aria-hidden="true" />
        <span className="flex-1">Follow your order {latest.code}</span>
        <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  )
}

interface GuestMenuPageProps {
  slug: string
  /** Present when the guest scanned a table's QR code. */
  code?: string
}

/** Everything a guest sees: the menu and, at a table, ordering and the call button. */
export function GuestMenuPage({ slug, code }: GuestMenuPageProps) {
  const menuQuery = useGuestMenu(slug)
  const tableQuery = useGuestTable(slug, code)

  const cart = useCart(`tavola-guest-cart:${slug}:${code ?? ''}`)
  const keyFor = useRetryKey()
  const [cartOpen, setCartOpen] = useState(false)
  // Kept while the sheet closes, so its content does not vanish mid-slide.
  const [dish, setDish] = useState<GuestMenuItem | null>(null)
  const [dishOpen, setDishOpen] = useState(false)
  const [repairing, setRepairing] = useState<CartLine | null>(null)

  const menu = menuQuery.data
  const table = code ? tableQuery.data : undefined
  const tableLoading = !!code && tableQuery.isPending
  const menuFailed = menuQuery.isError && !menuQuery.isFetching

  if (statusOf(menuQuery.error) === 404) {
    return (
      <>
        <Seo title="Menu not available" noindex />
        <MenuUnavailable />
      </>
    )
  }

  const ordering = !!menu && !!table && table.state !== 'out_of_service'
  const items = menu?.categories.flatMap((c) => c.items ?? []) ?? []
  const currency = items[0]?.currency ?? 'USD'

  const openDish = (item: GuestMenuItem, repair: CartLine | null = null) => {
    setRepairing(repair)
    setDish(item)
    setDishOpen(true)
  }

  // A refused line: offer the choices the menu has now.
  const chooseAgain = (line: CartLine) => {
    const item = items.find((i) => i.id === line.menu_item_id)
    if (!item?.available) {
      cart.setQuantity(line.uid, 0)
      return
    }
    if (hasOptions(item)) openDish(item, line)
    else cart.replace(line.uid, { ...plainLine(item), quantity: line.quantity, notes: line.notes })
  }

  const venueName = menu?.venue_name || table?.venue_name

  return (
    <div
      className={cn(
        'min-h-screen bg-background',
        // Room for the call bar, so it never covers the last dish.
        (table || tableLoading) && 'pb-28',
      )}
    >
      <Seo
        title={venueName ? `${venueName} menu` : 'Menu'}
        description={menu && describeMenu(menu)}
        // A table's address is private to whoever sits there.
        noindex={!!code || !menu}
        canonical={`/v/${encodeURIComponent(slug)}`}
      />
      <MenuCover
        venueName={venueName}
        loading={!menu && !menuFailed}
        table={table}
        tableLoading={tableLoading}
      />
      <main>
        {code && !table && tableQuery.isError && (
          <TableNotice
            unknownCode={statusOf(tableQuery.error) === 404}
            retrying={tableQuery.isFetching}
            onRetry={() => void tableQuery.refetch()}
          />
        )}
        {table && <MyOrderLink slug={slug} />}
        {menu ? (
          <GuestMenu
            menu={menu}
            ordering={ordering ? cart : undefined}
            onOpenDish={(item) => openDish(item)}
          />
        ) : menuFailed ? (
          <MenuLoadError onRetry={() => void menuQuery.refetch()} />
        ) : (
          <MenuSkeleton />
        )}
      </main>
      {code && table && (
        <CallWaiter slug={slug} code={code} table={table}>
          {ordering && cart.count > 0 && (
            <CartButton cart={cart} currency={currency} onOpen={() => setCartOpen(true)} />
          )}
        </CallWaiter>
      )}
      {tableLoading && <CallBarSkeleton />}
      {ordering && code && (
        <GuestSheet open={cartOpen} onOpenChange={setCartOpen}>
          {cart.count === 0 ? (
            <EmptyGuestCart />
          ) : (
            <GuestCart
              slug={slug}
              code={code}
              place={tableName(table)}
              payTiming={menu?.pay_timing ?? 'first'}
              cart={cart}
              currency={currency}
              onChooseAgain={chooseAgain}
              keyFor={keyFor}
            />
          )}
        </GuestSheet>
      )}
      <DishSheet
        item={dish}
        open={dishOpen}
        onClose={() => setDishOpen(false)}
        repairing={repairing}
        onAdd={
          ordering
            ? (line) => {
                if (repairing) cart.replace(repairing.uid, line)
                else cart.add(line)
                setDishOpen(false)
              }
            : undefined
        }
      />
    </div>
  )
}
