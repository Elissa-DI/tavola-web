import { cn } from '@/lib/utils'

/** A row of toggles for picking several days at once. */
export function DayPicker<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; top: string; bottom?: string; title: string; disabled?: boolean }[]
  value: T[]
  onChange: (next: T[]) => void
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-7 gap-1.5">
      {options.map((o) => {
        const on = value.includes(o.value)
        return (
          <button
            key={o.value}
            type="button"
            title={o.title}
            aria-label={o.title}
            aria-pressed={on}
            disabled={o.disabled}
            onClick={() =>
              onChange(
                on ? value.filter((v) => v !== o.value) : [...value, o.value].sort(compare),
              )
            }
            className={cn(
              'flex min-h-10 flex-col items-center justify-center rounded-lg border px-1 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40',
              on
                ? 'border-primary bg-primary text-primary-foreground'
                : 'bg-card hover:border-primary/40 hover:bg-accent',
            )}
          >
            <span>{o.top}</span>
            {o.bottom && <span className="tabular-nums opacity-80">{o.bottom}</span>}
          </button>
        )
      })}
    </div>
  )
}

const compare = (a: string | number, b: string | number) => (a < b ? -1 : a > b ? 1 : 0)
