import { Seo } from '@/components/seo'
import { statusOf } from '@/lib/api-error'
import { cn } from '@/lib/utils'
import { useGuestMenu, useGuestTable } from '../hooks/use-guest'
import type { GuestMenu as GuestMenuData } from '../interfaces'
import { CallWaiter } from './call-waiter'
import { GuestMenu } from './guest-menu'
import { MenuCover } from './menu-cover'
import { CallBarSkeleton, MenuSkeleton } from './menu-skeleton'
import { MenuLoadError, MenuUnavailable, TableNotice } from './menu-states'

function describeMenu(menu: GuestMenuData): string {
  const names = menu.categories.slice(0, 4).map((c) => c.name)
  const listed = names.length > 0 ? `: ${names.join(', ')}` : ''
  return `See the menu at ${menu.venue_name}${listed}, with prices, dietary tags and allergens.`
}

interface GuestMenuPageProps {
  slug: string
  /** Present when the guest scanned a table's QR code. */
  code?: string
}

/** Everything a guest sees: the venue's menu and, at a table, the call button. */
export function GuestMenuPage({ slug, code }: GuestMenuPageProps) {
  const menuQuery = useGuestMenu(slug)
  const tableQuery = useGuestTable(slug, code)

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
        {menu ? (
          <GuestMenu menu={menu} />
        ) : menuFailed ? (
          <MenuLoadError onRetry={() => void menuQuery.refetch()} />
        ) : (
          <MenuSkeleton />
        )}
      </main>
      {code && table && (
        <CallWaiter key={`${slug}/${code}`} slug={slug} code={code} table={table} />
      )}
      {tableLoading && <CallBarSkeleton />}
    </div>
  )
}
