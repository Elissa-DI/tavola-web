import { ListPlus, Plus, Trash2 } from 'lucide-react'
import { useFieldArray, useFormContext } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import type { ItemFormValues } from '../schemas/menu.schema'
import { NumberInput } from './number-input'

// New rows start with an empty price box; the schema asks for a number on save.
const newOption = () => ({ name: '' }) as ItemFormValues['variants'][number]
const newGroup = (): ItemFormValues['modifier_groups'][number] => ({
  name: '',
  required: false,
  min_select: 0,
  max_select: 1,
  modifiers: [newOption()],
})

/** One "name, price, remove" line, used for variants and for group options. */
function OptionRow({
  path,
  namePlaceholder,
  pricePlaceholder,
  priceLabel,
  onRemove,
}: {
  path: `variants.${number}` | `modifier_groups.${number}.modifiers.${number}`
  namePlaceholder: string
  pricePlaceholder: string
  priceLabel: string
  onRemove: () => void
}) {
  const { control } = useFormContext<ItemFormValues>()
  return (
    <li className="flex items-start gap-2 duration-200 animate-in fade-in-0 motion-reduce:animate-none">
      <FormField
        control={control}
        name={`${path}.name`}
        render={({ field }) => (
          <FormItem className="min-w-0 flex-1">
            <FormLabel className="sr-only">Name</FormLabel>
            <FormControl>
              <Input placeholder={namePlaceholder} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`${path}.price`}
        render={({ field }) => (
          <FormItem className="w-28 shrink-0 sm:w-36">
            <FormLabel className="sr-only">{priceLabel}</FormLabel>
            <FormControl>
              <NumberInput
                step="0.01"
                inputMode="decimal"
                placeholder={pricePlaceholder}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Remove this line"
        onClick={onRemove}
        className="mt-0.5 shrink-0"
      >
        <Trash2 className="text-destructive" />
      </Button>
    </li>
  )
}

/** Sizes or versions of the dish, each with its own full price. */
export function VariantsEditor() {
  const { control } = useFormContext<ItemFormValues>()
  const { fields, append, remove } = useFieldArray({ control, name: 'variants' })
  return (
    <div className="space-y-3 border-t pt-4">
      <div className="space-y-0.5">
        <h3 className="text-sm font-medium">Variants (optional)</h3>
        <p className="text-sm text-muted-foreground">
          Sizes or versions with their full price, not a surcharge.
        </p>
      </div>
      {fields.length > 0 && (
        <ul className="space-y-2">
          {fields.map((row, i) => (
            <OptionRow
              key={row.id}
              path={`variants.${i}`}
              namePlaceholder="e.g. Large"
              pricePlaceholder="e.g. 15.00"
              priceLabel="Full price"
              onRemove={() => remove(i)}
            />
          ))}
        </ul>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={fields.length >= 20}
        onClick={() => append(newOption())}
      >
        <Plus /> Add variant
      </Button>
    </div>
  )
}

/** Groups of add-ons with rules on how many a guest picks. */
export function ModifierGroupsEditor() {
  const { control } = useFormContext<ItemFormValues>()
  const { fields, append, remove } = useFieldArray({ control, name: 'modifier_groups' })
  return (
    <div className="space-y-4">
      {fields.map((group, i) => (
        <GroupEditor key={group.id} index={i} onRemove={() => remove(i)} />
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={fields.length >= 20}
        onClick={() => append(newGroup())}
      >
        <ListPlus /> Add option group
      </Button>
    </div>
  )
}

function GroupEditor({ index, onRemove }: { index: number; onRemove: () => void }) {
  const { control, getValues, setValue, formState } = useFormContext<ItemFormValues>()
  const base = `modifier_groups.${index}` as const
  const { fields, append, remove } = useFieldArray({ control, name: `${base}.modifiers` })
  const listError = formState.errors.modifier_groups?.[index]?.modifiers
  const listMessage = listError?.root?.message ?? listError?.message

  return (
    <fieldset className="space-y-4 rounded-lg border bg-muted/30 p-3 sm:p-4">
      <legend className="sr-only">Option group {index + 1}</legend>
      <div className="flex items-start gap-2">
        <FormField
          control={control}
          name={`${base}.name`}
          render={({ field }) => (
            <FormItem className="min-w-0 flex-1">
              <FormLabel>Group name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Choose a sauce" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Remove this group"
          onClick={onRemove}
          className="mt-8 shrink-0"
        >
          <Trash2 className="text-destructive" />
        </Button>
      </div>

      <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3">
        <FormField
          control={control}
          name={`${base}.min_select`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pick at least</FormLabel>
              <FormControl>
                <NumberInput
                  inputMode="numeric"
                  placeholder="e.g. 1"
                  {...field}
                  onChange={(n) => {
                    field.onChange(n)
                    // "At least one" and "required" are the same rule.
                    setValue(`${base}.required`, (n ?? 0) > 0, { shouldDirty: true })
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={`${base}.max_select`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pick up to</FormLabel>
              <FormControl>
                <NumberInput inputMode="numeric" placeholder="0 for no limit" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={`${base}.required`}
          render={({ field }) => (
            <FormItem className="col-span-2 flex items-center justify-between gap-3 space-y-0 sm:col-span-1 sm:mt-8 sm:h-10">
              <FormLabel>Required</FormLabel>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={(on) => {
                    field.onChange(on)
                    const min = getValues(`${base}.min_select`) ?? 0
                    if (on && min === 0) setValue(`${base}.min_select`, 1, { shouldDirty: true })
                    if (!on) setValue(`${base}.min_select`, 0, { shouldDirty: true })
                  }}
                />
              </FormControl>
            </FormItem>
          )}
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Options and what each adds to the price</p>
        {fields.length > 0 && (
          <ul className="space-y-2">
            {fields.map((row, i) => (
              <OptionRow
                key={row.id}
                path={`${base}.modifiers.${i}`}
                namePlaceholder="e.g. Extra cheese"
                pricePlaceholder="e.g. 0.50"
                priceLabel="Added price"
                onRemove={() => remove(i)}
              />
            ))}
          </ul>
        )}
        {listMessage && (
          <p role="alert" className="text-sm text-destructive">
            {listMessage}
          </p>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={fields.length >= 50}
          onClick={() => append(newOption())}
        >
          <Plus /> Add option
        </Button>
      </div>
    </fieldset>
  )
}
