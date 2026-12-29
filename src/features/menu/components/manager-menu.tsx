import { Link, useNavigate } from '@tanstack/react-router'
import { CircleCheck, DollarSign, FolderTree, Plus, Utensils } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { DataTable } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StarterButton } from '@/features/starter'
import { getApiErrorMessage } from '@/lib/api-error'
import { useItemActions } from '../hooks/use-item-actions'
import { useCategories, useDeleteCategory, useItems } from '../hooks/use-menu'
import type { MenuCategory } from '../interfaces'
import { formatCents } from '../lib/money'
import { categoryColumns, managerColumns } from '../table/menu-columns'
import { categoryFilters, categorySorts, itemFilters, MANAGER_SORTS } from '../table/menu-filters'
import { CategoryFormDialog } from './category-form-dialog'
import { ManagerDishCard } from './dish-card'

function Empty({ icon: Icon, children }: { icon: typeof Utensils; children: React.ReactNode }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-4 py-6 text-center text-sm text-muted-foreground">
      <Icon className="h-6 w-6" />
      {children}
    </div>
  )
}

export function ManagerMenu() {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const categoriesQuery = useCategories()
  const itemsQuery = useItems()
  const deleteCategory = useDeleteCategory()
  const { toggle, deleteItem, busyId } = useItemActions()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editCategory, setEditCategory] = useState<MenuCategory | null>(null)

  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data])
  const items = useMemo(() => itemsQuery.data ?? [], [itemsQuery.data])

  const categoryName = useMemo(() => {
    const names = new Map(categories.map((c) => [c.id, c.name]))
    return (id: string) => names.get(id) ?? 'No category'
  }, [categories])
  const itemCount = useMemo(() => {
    const counts = new Map<string, number>()
    for (const i of items) counts.set(i.category_id, (counts.get(i.category_id) ?? 0) + 1)
    return (id: string) => counts.get(id) ?? 0
  }, [items])

  const openCategory = (category: MenuCategory | null) => {
    setEditCategory(category)
    setDialogOpen(true)
  }

  const removeCategory = async (category: MenuCategory) => {
    const dishes = itemCount(category.id)
    if (dishes > 0) {
      toast.error(
        `${category.name} still has ${dishes} ${dishes === 1 ? 'dish' : 'dishes'}. Move or delete them first.`,
      )
      return
    }
    const ok = await confirm({
      title: `Delete ${category.name}?`,
      description: 'The category is empty, so no dish is affected.',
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
    () => managerColumns({ categoryName, busyId, onToggle: toggle, onDelete: (i) => void deleteItem(i) }),
    [categoryName, busyId, toggle, deleteItem],
  )
  const catCols = useMemo(
    () =>
      categoryColumns({
        itemCount,
        canManage: true,
        onEdit: openCategory,
        onDelete: (c) => void removeCategory(c),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itemCount],
  )
  const dishFilters = useMemo(
    () => itemFilters({ items, categories, manager: true }),
    [items, categories],
  )
  const catFilters = useMemo(() => categoryFilters(itemCount), [itemCount])
  const catSorts = useMemo(() => categorySorts(itemCount), [itemCount])

  const available = items.filter((i) => i.available).length
  const withoutStation = items.filter((i) => !i.station_id).length
  const average = items.length
    ? Math.round(items.reduce((sum, i) => sum + i.price_cents, 0) / items.length)
    : 0
  const starterCount = categoriesQuery.data?.length
  const noCategories = starterCount === 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu"
        description="Dishes, categories, prices, allergens and where each dish is prepared."
        actions={
          <div className="flex flex-wrap gap-2">
            <StarterButton kind="menu_categories" count={starterCount} />
            <Button variant="outline" onClick={() => openCategory(null)}>
              <FolderTree /> New category
            </Button>
            {categories.length > 0 && (
              <Button asChild>
                <Link to="/menu/new">
                  <Plus /> New dish
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <StatGrid
        loading={itemsQuery.isLoading || categoriesQuery.isLoading}
        stats={[
          {
            label: 'Total dishes',
            value: items.length,
            icon: Utensils,
            accent: 'primary',
            hint: withoutStation > 0 ? `${withoutStation} without a station` : undefined,
          },
          { label: 'Available', value: available, icon: CircleCheck, accent: 'emerald' },
          { label: 'Categories', value: categories.length, icon: FolderTree, accent: 'champagne' },
          {
            label: 'Average price',
            value: formatCents(average, items[0]?.currency),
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
            searchPlaceholder="Search dishes, e.g. pizza"
            filters={dishFilters}
            sorts={MANAGER_SORTS}
            pageSize={12}
            renderCard={(item) => (
              <ManagerDishCard
                item={item}
                category={categoryName(item.category_id)}
                busy={busyId === item.id}
                onToggle={toggle}
                onDelete={(i) => void deleteItem(i)}
              />
            )}
            defaultView="cards"
            viewKey="menu"
            onRowClick={(item) =>
              void navigate({ to: '/menu/$itemId', params: { itemId: item.id } })
            }
            emptyState={
              <Empty icon={Utensils}>
                {itemsQuery.isError ? (
                  getApiErrorMessage(itemsQuery.error, 'Could not load dishes')
                ) : noCategories ? (
                  <>
                    <p>Dishes live in categories. Create one, or start from suggestions.</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <StarterButton kind="menu_categories" count={starterCount} />
                      <Button onClick={() => openCategory(null)}>
                        <FolderTree /> New category
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <p>No dishes yet. Add the first one with a photo and a price.</p>
                    <Button asChild>
                      <Link to="/menu/new">
                        <Plus /> New dish
                      </Link>
                    </Button>
                  </>
                )}
              </Empty>
            }
          />
        </TabsContent>

        <TabsContent value="categories">
          <DataTable
            columns={catCols}
            data={categories}
            loading={categoriesQuery.isLoading}
            searchColumn="name"
            searchPlaceholder="Search categories, e.g. desserts"
            filters={catFilters}
            sorts={catSorts}
            emptyState={
              <Empty icon={FolderTree}>
                {categoriesQuery.isError ? (
                  getApiErrorMessage(categoriesQuery.error, 'Could not load categories')
                ) : (
                  <>
                    <p>No categories yet. Suggestions give you a full set in one step.</p>
                    <StarterButton kind="menu_categories" count={starterCount} />
                  </>
                )}
              </Empty>
            }
          />
        </TabsContent>
      </Tabs>

      <CategoryFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={editCategory}
        nextOrder={categories.reduce((max, c) => Math.max(max, c.sort_order + 1), 0)}
      />
    </div>
  )
}
