import { FormControl } from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useVenueTypes } from '@/features/platform/hooks/use-console'

interface VenueTypeSelectProps {
  value: string
  onChange: (key: string) => void
  /** The venue's own type, offered even when it is no longer active. */
  current?: string
}

/** Active venue types. Must sit inside a FormItem. */
export function VenueTypeSelect({ value, onChange, current }: VenueTypeSelectProps) {
  const query = useVenueTypes()
  const options = query.data?.filter((type) => type.active || type.key === current)
  const placeholder = query.isError
    ? 'Could not load the types'
    : options?.length === 0
      ? 'No active type'
      : 'Choose a type'

  return (
    // Radix keeps a value it has no item for blank, so wait for the options.
    <Select value={options ? value : ''} onValueChange={onChange} disabled={!options?.length}>
      <FormControl>
        <SelectTrigger>
          <SelectValue placeholder={query.isPending ? 'Loading types…' : placeholder} />
        </SelectTrigger>
      </FormControl>
      <SelectContent>
        {options?.map((type) => (
          <SelectItem key={type.key} value={type.key}>
            {type.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
