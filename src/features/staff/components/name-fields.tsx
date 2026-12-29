import type { Control, FieldValues, Path } from 'react-hook-form'

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

const FIELDS = [
  { name: 'first_name', label: 'First name (optional)', placeholder: 'e.g. Amina' },
  { name: 'last_name', label: 'Last name (optional)', placeholder: 'e.g. Uwase' },
] as const

export function NameFields<T extends FieldValues & { first_name: string; last_name: string }>({
  control,
}: {
  control: Control<T>
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {FIELDS.map((f) => (
        <FormField
          key={f.name}
          control={control}
          name={f.name as Path<T>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{f.label}</FormLabel>
              <FormControl>
                <Input placeholder={f.placeholder} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
    </div>
  )
}
