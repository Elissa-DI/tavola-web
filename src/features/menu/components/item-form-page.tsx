import { Link } from '@tanstack/react-router'
import { ArrowLeft, FolderTree } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import { useCategories, useItems, useMenuItem, useStationOptions } from '../hooks/use-menu'
import { ItemForm } from './item-form'

/** Loads what the dish form needs. Without `itemId` it creates a new dish. */
export function ItemFormPage({ itemId }: { itemId?: string }) {
  const canManage = hasPermission(usePermissions(), 'menu.manage')
  const item = useMenuItem(itemId)
  const items = useItems()
  const categories = useCategories()
  const stations = useStationOptions()

  // Wait for a running refetch of the dish too: the form copies it once, and
  // saving replaces variants and options as a whole. Once shown, the form stays
  // up; a later refetch must not throw away what was typed.
  const settled =
    !(itemId && (item.isPending || item.isFetching)) &&
    items.data !== undefined &&
    categories.data !== undefined &&
    !stations.isLoading
  const [ready, setReady] = useState(settled)
  if (settled && !ready) setReady(true)

  if (!canManage) {
    return <Notice text="Only managers can change the menu." />
  }
  if (!ready || !items.data || !categories.data || (itemId && !item.data)) {
    const error = item.error ?? items.error ?? categories.error
    return error ? (
      <Notice text={getApiErrorMessage(error, 'Could not load the dish')} />
    ) : (
      <FormSkeleton />
    )
  }

  if (categories.data.length === 0) {
    return (
      <Notice
        icon={<FolderTree className="h-6 w-6" />}
        text="A dish needs a category. Create one on the Menu page first."
      />
    )
  }
  return (
    <ItemForm
      item={item.data}
      items={items.data}
      categories={categories.data}
      stations={stations.data ?? []}
    />
  )
}

function Notice({ text, icon }: { text: string; icon?: React.ReactNode }) {
  return (
    <Card className="mx-auto mt-10 flex max-w-md flex-col items-center gap-4 p-8 text-center text-muted-foreground">
      {icon}
      <p>{text}</p>
      <Button asChild variant="outline">
        <Link to="/menu">
          <ArrowLeft /> Back to the menu
        </Link>
      </Button>
    </Card>
  )
}

function FormSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-64" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  )
}
