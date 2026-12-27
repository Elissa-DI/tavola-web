import type { ReactNode } from 'react'

/** Name, dotted leader, price: the oldest device in menu typesetting. */
export function PriceLine({ name, price }: { name: ReactNode; price: ReactNode }) {
  return (
    <div className="flex items-baseline gap-2">
      <div className="min-w-0 break-words">{name}</div>
      <span
        aria-hidden="true"
        className="min-w-6 flex-1 border-b-2 border-dotted border-muted-foreground/40"
      />
      <div className="shrink-0 tabular-nums">{price}</div>
    </div>
  )
}
