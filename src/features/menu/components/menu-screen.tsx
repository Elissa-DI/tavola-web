import { useMemo, useState } from 'react'
import {
  CircleCheck,
  DollarSign,
  FolderTree,
  Plus,
  Utensils,
} from 'lucide-react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useStations } from '@/features/stations'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import {
  useCategories,
  useDeleteCategory,
  useDeleteItem,
  useItems,
} from '../hooks/use-menu'
import type { MenuCategory, MenuItem } from '../interfaces'
import { formatCents } from '../lib/money'
import { categoryColumns, itemColumns } from '../table/menu-columns'
import { CategoryFormDialog } from './category-form-dialog'
import { ItemFormDialog } from './item-form-dialog'

export function MenuScreen() {
  const perms = usePermissions()
  const canManage = hasPermission(perms, 'menu.manage')
  const confirm = useConfirm()

  const categoriesQuery = useCategories()
  const itemsQuery = useItems()
  const stationsQuery = useStations()
  const deleteCategory = useDeleteCategory()
  const deleteItem = useDeleteItem()

  const [catDialogOpen, setCatDialogOpen] = useState(false)
  const [editCategory, setEditCategory] = useState<MenuCategory | null>(null)
  const [itemDialogOpen, setItemDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<MenuItem | null>(null)

  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data])
  const items = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data])
  const stations = useMemo(() => stationsQuery.data ?? [], [stationsQuery.data])

  const categoryName = useMemo(() => {
    const map = new Map(categories.map((c) => [c.id, c.name]))
    return (id: string) => map.get(id) ?? '—'
  }, [categories])

  const stationName = useMemo(() => {
    const map = new Map(stations.map((s) => [s.id, s.name]))
    return (id?: string | null) => (id ? (map.get(id) ?? '—') : 'No station')
  }, [stations])

  const itemCount = useMemo(() => {
    const counts = new Map<string, number>()
    for (const i of items) counts.set(i.category_id, (counts.get(i.category_id) ?? 0) + 1)
    return (categoryId: string) => counts.get(categoryId) ?? 0
  }, [items])

  const availableCount = items.filter((i) => i.available).length
  const avgPrice =
    items.length > 0
      ? Math.round(items.reduce((sum, i) => sum + (i.price_cents ?? 0), 0) / items.length)
      : 0
  const currency = items[0]?.currency ?? 'USD'

  const removeItem = async (item: MenuItem) => {
    const ok = await confirm({
      title: `Delete ${item.name}?`,
      description: 'This removes the dish from the menu. This cannot be undone.',
      tone: 'destructive',
      confirmLabel: 'Delete dish',
    })
    if (!ok) return
    try {
      await deleteItem.mutateAsync(item.id)
      toast.success(`${item.name} deleted`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete the dish'))
    }
  }

  const removeCategory = async (category: MenuCategory) => {
    const ok = await confirm({
      title: `Delete ${category.name}?`,
      description: 'Items in this category must be reassigned or removed first.',
      tone: 'destructive',
      confirmLabel: 'Delete category',
    })
    if (!ok) return
    try {
      await deleteCategory.mutateAsync(category.id)
      toast.success(`${category.name} deleted`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete the category'))
    }
  }

  const itemCols = useMemo(
    () =>
      itemColumns({
        categoryName,
        stationName,
        canManage,
        onEdit: (item) => {
          setEditItem(item)
          setItemDialogOpen(true)
        },
        onDelete: removeItem,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categoryName, stationName, canManage],
  )

  const catCols = useMemo(
    () =>
      categoryColumns({
        itemCount,
        canManage,
        onEdit: (category) => {
          setEditCategory(category)
          setCatDialogOpen(true)
        },
        onDelete: removeCategory,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itemCount, canManage],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu"
        description="Dishes, categories, pricing, allergens and station routing."
        actions={
          canManage ? (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  setEditCategory(null)
                  setCatDialogOpen(true)
                }}
              >
                <FolderTree className="h-4 w-4" /> New category
              </Button>
              <Button
                onClick={() => {
                  setEditItem(null)
                  setItemDialogOpen(true)
                }}
                disabled={categories.length === 0}
              >
                <Plus className="h-4 w-4" /> New dish
              </Button>
            </>
          ) : undefined
        }
      />

      <StatGrid
        loading={itemsQuery.isLoading || categoriesQuery.isLoading}
        stats={[
          { label: 'Total dishes', value: items.length, icon: Utensils, accent: 'primary' },
          { label: 'Available', value: availableCount, icon: CircleCheck, accent: 'emerald' },
          { label: 'Categories', value: categories.length, icon: FolderTree, accent: 'champagne' },
          {
            label: 'Avg price',
            value: formatCents(avgPrice, currency),
            icon: DollarSign,
            accent: 'sky',
          },
        ]}
      />

      <Tabs defaultValue="items" className="space-y-4">
        <TabsList>
          <TabsTrigger value="items">Dishes</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          <DataTable
            columns={itemCols}
            data={items}
            loading={itemsQuery.isLoading}
            searchColumn="name"
            searchPlaceholder="Search dishes…"
            emptyState={
              <div className="flex h-40 flex-col items-center justify-center gap-1 text-sm text-muted-foreground">
                <Utensils className="h-6 w-6" />
                {itemsQuery.isError
                  ? getApiErrorMessage(itemsQuery.error, 'Could not load dishes')
                  : categories.length === 0
                    ? 'Create a category first, then add dishes.'
                    : 'No dishes yet.'}
              </div>
            }
          />
        </TabsContent>

        <TabsContent value="categories">
          <DataTable
            columns={catCols}
            data={categories}
            loading={categoriesQuery.isLoading}
            searchColumn="name"
            searchPlaceholder="Search categories…"
            emptyState={
              <div className="flex h-40 flex-col items-center justify-center gap-1 text-sm text-muted-foreground">
                <FolderTree className="h-6 w-6" />
                {categoriesQuery.isError
                  ? getApiErrorMessage(categoriesQuery.error, 'Could not load categories')
                  : 'No categories yet.'}
              </div>
            }
          />
        </TabsContent>
      </Tabs>

      <CategoryFormDialog
        open={catDialogOpen}
        onOpenChange={setCatDialogOpen}
        category={editCategory}
      />
      <ItemFormDialog
        open={itemDialogOpen}
        onOpenChange={setItemDialogOpen}
        item={editItem}
        categories={categories}
      />
    </div>
  )
}
