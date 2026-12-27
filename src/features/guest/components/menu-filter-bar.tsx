import { forwardRef, useId } from 'react'
import { Ban, Search, X } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { GUTTER, PAGE_WIDTH } from '../lib/layout'
import type { MenuFilters } from '../lib/menu'
import type { MenuTag } from '@/lib/menu-tags'

interface ChipRowProps {
  label: string
  tags: MenuTag[]
  selected: string[]
  onToggle: (key: string) => void
  /** Selected chips here remove dishes rather than keep them. */
  excludes?: boolean
}

function ChipRow({ label, tags, selected, onToggle, excludes }: ChipRowProps) {
  const labelId = useId()
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={cn(
        PAGE_WIDTH,
        GUTTER,
        'no-scrollbar flex items-center gap-2 overflow-x-auto md:flex-wrap',
      )}
    >
      <span id={labelId} className="shrink-0 pr-1 text-sm text-muted-foreground">
        {label}
      </span>
      {tags.map((tag) => {
        const on = selected.includes(tag.key)
        const Icon = on && excludes ? Ban : tag.icon
        return (
          <button
            key={tag.key}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(tag.key)}
            className="group flex h-11 shrink-0 items-center outline-none"
          >
            <span
              className={cn(
                'flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition-colors',
                'ring-offset-background group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2',
                on
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-card text-foreground group-hover:border-primary/50',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {tag.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

const toggle = (keys: string[], key: string) =>
  keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]

interface MenuFilterBarProps {
  filters: MenuFilters
  onChange: (filters: MenuFilters) => void
  diets: MenuTag[]
  allergens: MenuTag[]
}

/** Search field plus the dietary and allergen chips this menu actually uses. */
export const MenuFilterBar = forwardRef<HTMLInputElement, MenuFilterBarProps>(
  function MenuFilterBar({ filters, onChange, diets, allergens }, inputRef) {
    return (
      <div className="pb-3 pt-5">
        <form
          role="search"
          className={cn(PAGE_WIDTH, GUTTER, 'pb-2')}
          onSubmit={(event) => {
            event.preventDefault()
            // Results are already live; just put the phone keyboard away.
            event.currentTarget.querySelector('input')?.blur()
          }}
        >
          <div className="relative md:max-w-md">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              ref={inputRef}
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Search the menu"
              placeholder="Search the menu"
              value={filters.query}
              onChange={(event) => onChange({ ...filters, query: event.target.value })}
              className="h-12 rounded-full bg-card pl-12 pr-12 focus-visible:ring-2 md:text-base [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.query && (
              <button
                type="button"
                aria-label="Clear the search"
                onClick={(event) => {
                  onChange({ ...filters, query: '' })
                  event.currentTarget.form?.querySelector('input')?.focus()
                }}
                className="absolute right-0.5 top-0.5 flex size-11 items-center justify-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
        {diets.length > 0 && (
          <ChipRow
            label="Show only"
            tags={diets}
            selected={filters.diets}
            onToggle={(key) => onChange({ ...filters, diets: toggle(filters.diets, key) })}
          />
        )}
        {allergens.length > 0 && (
          <ChipRow
            label="Leave out"
            tags={allergens}
            selected={filters.avoid}
            onToggle={(key) => onChange({ ...filters, avoid: toggle(filters.avoid, key) })}
            excludes
          />
        )}
      </div>
    )
  },
)
