import { useEffect, useRef } from 'react'
import { Search } from 'lucide-react'

import { cn } from '@/lib/utils'
import { PAGE_WIDTH, scrollBehavior } from '../lib/layout'

interface CategoryNavProps {
  sections: { id: string; name: string }[]
  activeId: string | null
  onSelect: (id: string) => void
  /** Offered once the search field has scrolled away. */
  onSearch?: () => void
}

/** Sticky section tabs that follow the guest's place in the menu. */
export function CategoryNav({ sections, activeId, onSelect, onSearch }: CategoryNavProps) {
  const scroller = useRef<HTMLUListElement>(null)

  // Keep the current tab centred without moving the page itself.
  useEffect(() => {
    const list = scroller.current
    const tab = list?.querySelector<HTMLElement>('[aria-current]')
    if (!list || !tab) return
    list.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
      behavior: scrollBehavior(),
    })
  }, [activeId])

  return (
    <nav
      aria-label="Menu sections"
      className="sticky top-0 z-30 border-b border-border bg-background"
    >
      <div className={cn(PAGE_WIDTH, 'flex h-14 items-stretch')}>
        <ul
          ref={scroller}
          className="no-scrollbar relative flex min-w-0 flex-1 overflow-x-auto px-2 [mask-image:linear-gradient(to_right,transparent,black_1.25rem,black_calc(100%-1.25rem),transparent)]"
        >
          {sections.map((section) => {
            const current = section.id === activeId
            return (
              <li key={section.id} className="flex shrink-0">
                <button
                  type="button"
                  aria-current={current ? 'location' : undefined}
                  onClick={() => onSelect(section.id)}
                  className={cn(
                    'relative min-w-11 whitespace-nowrap px-3 font-display text-lg outline-none transition-colors',
                    'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-primary after:transition-opacity',
                    'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                    current
                      ? 'text-primary after:opacity-100'
                      : 'text-muted-foreground after:opacity-0 hover:text-foreground',
                  )}
                >
                  {section.name}
                </button>
              </li>
            )
          })}
        </ul>
        {onSearch && (
          <button
            type="button"
            aria-label="Search the menu"
            onClick={onSearch}
            className="flex w-14 shrink-0 items-center justify-center text-primary outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <Search className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </nav>
  )
}
