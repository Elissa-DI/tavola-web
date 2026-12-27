import { forwardRef } from 'react'

import { Input } from '@/components/ui/input'

/** Amount in currency units; the form converts it to cents. */
export const PriceInput = forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  (props, ref) => (
    <div className="relative">
      <span
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
      >
        $
      </span>
      <Input ref={ref} inputMode="decimal" placeholder="0.00" {...props} className="pl-7" />
    </div>
  ),
)
PriceInput.displayName = 'PriceInput'
