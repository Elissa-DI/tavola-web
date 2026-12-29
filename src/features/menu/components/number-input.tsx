import { forwardRef } from 'react'

import { Input } from '@/components/ui/input'

interface NumberInputProps
  extends Omit<React.ComponentProps<typeof Input>, 'type' | 'value' | 'onChange'> {
  value: number | undefined
  /** Undefined while the box is empty, so the placeholder can show. */
  onChange: (value: number | undefined) => void
}

/** A number box for react-hook-form fields that can be cleared. */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  ({ value, onChange, min = 0, ...props }, ref) => (
    <Input
      ref={ref}
      type="number"
      min={min}
      value={value ?? ''}
      onChange={(e) =>
        onChange(Number.isNaN(e.target.valueAsNumber) ? undefined : e.target.valueAsNumber)
      }
      {...props}
    />
  ),
)
NumberInput.displayName = 'NumberInput'
