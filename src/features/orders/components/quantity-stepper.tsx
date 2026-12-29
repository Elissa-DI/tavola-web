import { Minus, Plus } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MAX_QUANTITY } from '../hooks/use-cart'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  /** Names the dish for screen readers. */
  label: string
  size?: 'md' | 'lg'
}

export function QuantityStepper({ value, onChange, label, size = 'md' }: QuantityStepperProps) {
  const button = cn(
    'flex items-center justify-center rounded-full transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40',
    size === 'lg' ? 'size-12' : 'size-10',
  )
  return (
    <div className="inline-flex shrink-0 items-center rounded-full border bg-card">
      <button
        type="button"
        className={button}
        disabled={value <= 1}
        aria-label={`One less ${label}`}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-4" />
      </button>
      <span
        key={value}
        aria-live="polite"
        className="w-7 text-center font-semibold tabular-nums motion-safe:animate-in motion-safe:zoom-in-75"
      >
        {value}
      </span>
      <button
        type="button"
        className={button}
        disabled={value >= MAX_QUANTITY}
        aria-label={`One more ${label}`}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}
