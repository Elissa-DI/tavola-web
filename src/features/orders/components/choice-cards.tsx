import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface ChoiceCardsProps<T extends string> {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string; hint?: string; icon: LucideIcon }[]
}

/** A small either/or decision as large tap targets. */
export function ChoiceCards<T extends string>({ label, value, onChange, options }: ChoiceCardsProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('grid gap-2', options.length === 2 ? 'grid-cols-2' : 'grid-cols-3')}
    >
      {options.map(({ value: option, label: text, hint, icon: Icon }) => {
        const on = option === value
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(option)}
            className={cn(
              'flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border px-2 py-3 text-center text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              on ? 'border-primary bg-primary/10 text-primary' : 'bg-card hover:border-primary/40',
            )}
          >
            <Icon className="size-5" />
            {text}
            {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
          </button>
        )
      })}
    </div>
  )
}
