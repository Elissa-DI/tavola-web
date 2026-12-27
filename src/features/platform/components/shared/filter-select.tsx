import { ListFilter } from 'lucide-react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const ALL = 'all'

interface FilterSelectProps<T extends string> {
  /** Accessible name, e.g. "Filter by status". */
  label: string
  allLabel: string
  value: T | undefined
  options: { value: T; label: string }[]
  onChange: (value: T | undefined) => void
}

/** Single-choice toolbar filter for a DataTable, with an "all" entry. */
export function FilterSelect<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
}: FilterSelectProps<T>) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) =>
        onChange(options.find((option) => option.value === next)?.value)
      }
    >
      <SelectTrigger aria-label={label} className="w-full gap-2 sm:w-44">
        <ListFilter className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="mr-auto">
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
