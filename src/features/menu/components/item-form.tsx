import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useBlocker, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Save, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { type DefaultValues, useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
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
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { Station } from '@/features/stations/interfaces'
import { ImageUploadField } from '@/features/uploads'
import { getApiErrorMessage } from '@/lib/api-error'
import { allergenTag, dietTag } from '@/lib/menu-tags'
import { useCreateItem, useUpdateItem } from '../hooks/use-menu'
import type { ItemPayload, MenuCategory, MenuItem } from '../interfaces'
import { fromCents, toCents } from '../lib/money'
import { suggestStation } from '../lib/station'
import { itemSchema, type ItemFormValues } from '../schemas/menu.schema'
import { ModifierGroupsEditor, VariantsEditor } from './item-options-editor'
import { NumberInput } from './number-input'
import { TagInput } from './tag-input'

const NO_STATION = 'none'

const DIETS = ['Vegan', 'Vegetarian', 'Gluten-free', 'Dairy-free', 'Nut-free', 'Alcohol-free', 'Spicy']
const ALLERGENS = ['Gluten', 'Dairy', 'Eggs', 'Nuts', 'Peanuts', 'Soy', 'Fish', 'Shellfish', 'Sesame']

const KIND_LABEL: Record<Station['kind'], string> = {
  kitchen: 'Kitchen',
  bar: 'Bar',
  other: 'Other',
}

function initialValues(
  item: MenuItem | undefined,
  items: MenuItem[],
  categories: MenuCategory[],
  stations: Station[],
): DefaultValues<ItemFormValues> {
  if (!item) {
    const category = categories.length === 1 ? categories[0] : undefined
    return {
      name: '',
      description: '',
      category_id: category?.id ?? '',
      station_id: suggestStation(category, items, stations) ?? NO_STATION,
      currency: items[0]?.currency ?? 'USD',
      available: true,
      dietary_tags: [],
      allergens: [],
      sort_order: 0,
      image_url: '',
      variants: [],
      modifier_groups: [],
    }
  }
  return {
    name: item.name,
    description: item.description,
    category_id: item.category_id,
    station_id: item.station_id ?? NO_STATION,
    price: fromCents(item.price_cents),
    currency: item.currency,
    available: item.available,
    dietary_tags: item.dietary_tags ?? [],
    allergens: item.allergens ?? [],
    prep_minutes: item.prep_minutes,
    sort_order: item.sort_order,
    image_url: item.image_url,
    variants: (item.variants ?? []).map((v) => ({ name: v.name, price: fromCents(v.price_cents) })),
    modifier_groups: (item.modifier_groups ?? []).map((g) => ({
      name: g.name,
      required: g.required,
      min_select: g.min_select,
      max_select: g.max_select,
      modifiers: (g.modifiers ?? []).map((m) => ({ name: m.name, price: fromCents(m.price_cents) })),
    })),
  }
}

function toPayload(v: ItemFormValues): ItemPayload {
  return {
    category_id: v.category_id,
    station_id: v.station_id === NO_STATION ? undefined : v.station_id,
    name: v.name,
    description: v.description,
    price_cents: toCents(v.price),
    currency: v.currency.toUpperCase(),
    available: v.available,
    dietary_tags: v.dietary_tags,
    allergens: v.allergens,
    image_url: v.image_url,
    prep_minutes: v.prep_minutes,
    sort_order: v.sort_order,
    variants: v.variants.map((x, i) => ({
      name: x.name,
      price_cents: toCents(x.price),
      sort_order: i,
    })),
    modifier_groups: v.modifier_groups.map((g, i) => ({
      name: g.name,
      required: g.required,
      min_select: g.min_select,
      max_select: g.max_select,
      sort_order: i,
      modifiers: g.modifiers.map((m, j) => ({
        name: m.name,
        price_cents: toCents(m.price),
        sort_order: j,
      })),
    })),
  }
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Card className="space-y-4 p-4 sm:p-6">
      <div className="space-y-1">
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </Card>
  )
}

interface ItemFormProps {
  /** The dish being edited, with variants and groups. Omit to create one. */
  item?: MenuItem
  items: MenuItem[]
  categories: MenuCategory[]
  stations: Station[]
}

/** Create or edit a dish. Mount it once the data is there: it reads it only once. */
export function ItemForm({ item, items, categories, stations }: ItemFormProps) {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const createMut = useCreateItem()
  const updateMut = useUpdateItem()
  const [uploading, setUploading] = useState(false)
  // Once the station is picked by hand, changing the category leaves it alone.
  const [stationTouched, setStationTouched] = useState(Boolean(item))
  const saved = useRef(false)

  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemSchema),
    defaultValues: initialValues(item, items, categories, stations),
  })
  const { isDirty } = form.formState
  const { categoryId, stationId, variantCount } = {
    categoryId: form.watch('category_id'),
    stationId: form.watch('station_id'),
    variantCount: form.watch('variants').length,
  }

  useEffect(() => {
    if (stationTouched || !categoryId) return
    const category = categories.find((c) => c.id === categoryId)
    form.setValue('station_id', suggestStation(category, items, stations) ?? NO_STATION)
  }, [stationTouched, categoryId, categories, items, stations, form])

  useBlocker({
    shouldBlockFn: async () => {
      if (saved.current || !(isDirty || uploading)) return false
      return !(await confirm({
        title: 'Leave without saving?',
        description: 'The changes to this dish will be lost.',
        tone: 'destructive',
        confirmLabel: 'Leave',
        cancelLabel: 'Keep editing',
      }))
    },
    enableBeforeUnload: () => !saved.current && (isDirty || uploading),
  })

  const onSubmit = async (values: ItemFormValues) => {
    const body = toPayload(values)
    try {
      const result = item
        ? await updateMut.mutateAsync({ id: item.id, body })
        : await createMut.mutateAsync(body)
      saved.current = true
      toast.success(item ? `${result.name} saved` : `${result.name} added to the menu`)
      await navigate({ to: '/menu/$itemId', params: { itemId: result.id }, replace: true })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save the dish'))
    }
  }

  const pending = createMut.isPending || updateMut.isPending
  const back = item
    ? ({ to: '/menu/$itemId', params: { itemId: item.id } } as const)
    : ({ to: '/menu' } as const)

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="space-y-3">
          <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground">
            <Link {...back}>
              <ArrowLeft /> {item ? item.name : 'Menu'}
            </Link>
          </Button>
          <PageHeader
            title={item ? `Edit ${item.name}` : 'New dish'}
            description="Guests see the photo, description, price and allergens on the menu."
          />
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-6">
            <Section title="Details">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Margherita pizza" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="e.g. Tomato, mozzarella and fresh basil on a thin crust"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid items-start gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="category_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger ref={field.ref}>
                            <SelectValue placeholder="Choose a category, e.g. Mains" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="station_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Station</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={(value) => {
                          setStationTouched(true)
                          field.onChange(value)
                        }}
                      >
                        <FormControl>
                          <SelectTrigger ref={field.ref}>
                            <SelectValue placeholder="Choose where it is prepared" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={NO_STATION}>No station</SelectItem>
                          {stations.map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              {s.name} ({s.active ? KIND_LABEL[s.kind] : 'inactive'})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        {!item && !stationTouched && stationId !== NO_STATION
                          ? 'Suggested from the category. Change it if needed.'
                          : 'Where this dish is prepared.'}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {stationId === NO_STATION && (
                <div
                  role="status"
                  className="flex gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm"
                >
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <p>
                    Without a station, Tavola has to guess who prepares this dish, or ask a manager.{' '}
                    {stations.length === 0 && (
                      <Link to="/stations" className="font-medium underline underline-offset-4">
                        Create your stations first
                      </Link>
                    )}
                  </p>
                </div>
              )}
            </Section>

            <Section title="Price">
              <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price</FormLabel>
                      <FormControl>
                        <NumberInput
                          step="0.01"
                          inputMode="decimal"
                          placeholder="e.g. 12.50"
                          {...field}
                        />
                      </FormControl>
                      {variantCount > 0 && (
                        <FormDescription>
                          Shown when no variant is chosen. Each variant has its own price below.
                        </FormDescription>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Currency</FormLabel>
                      <FormControl>
                        <Input maxLength={3} placeholder="e.g. RWF" className="uppercase placeholder:normal-case" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <VariantsEditor />
            </Section>

            <Section
              title="Options"
              hint="Choices guests make with this dish, such as a sauce or extra toppings."
            >
              <ModifierGroupsEditor />
            </Section>

            <Section title="Dietary and allergens" hint="Press Enter after each one, or pick a common one.">
              <FormField
                control={form.control}
                name="dietary_tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dietary tags (optional)</FormLabel>
                    <FormControl>
                      <TagInput
                        placeholder="e.g. Halal"
                        suggestions={DIETS}
                        read={dietTag}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="allergens"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Allergens</FormLabel>
                    <FormControl>
                      <TagInput
                        placeholder="e.g. Mustard"
                        suggestions={ALLERGENS}
                        read={allergenTag}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Waiters and guests rely on this. List everything the dish contains.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </Section>
          </div>

          <div className="space-y-6 lg:sticky lg:top-20">
            <Section title="Photo">
              <FormField
                control={form.control}
                name="image_url"
                render={({ field }) => (
                  <FormItem>
                    <ImageUploadField
                      value={field.value}
                      onChange={field.onChange}
                      onBusyChange={setUploading}
                      hint="JPEG, PNG or WebP, up to 5 MB. A wide photo works best."
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </Section>
            <Section title="On the menu">
              <FormField
                control={form.control}
                name="available"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between gap-4 space-y-0">
                    <div className="space-y-0.5">
                      <FormLabel>Available</FormLabel>
                      <FormDescription>Switched off, it cannot be ordered.</FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 items-start gap-4">
                <FormField
                  control={form.control}
                  name="prep_minutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prep minutes</FormLabel>
                      <FormControl>
                        <NumberInput inputMode="numeric" placeholder="e.g. 15" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sort_order"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Menu order</FormLabel>
                      <FormControl>
                        <NumberInput inputMode="numeric" placeholder="e.g. 1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Lower menu order appears first in its category.
              </p>
            </Section>
          </div>
        </div>

        <div className="sticky bottom-0 z-20 -mx-4 flex justify-end gap-2 border-t bg-background/95 px-4 py-3 sm:mx-0 sm:rounded-t-xl sm:border-x">
          <Button asChild variant="outline">
            <Link {...back}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={pending || uploading}>
            <Save />
            {uploading ? 'Waiting for the photo' : pending ? 'Saving' : item ? 'Save changes' : 'Create dish'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
