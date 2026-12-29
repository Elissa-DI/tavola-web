import { useDeferredValue, useMemo, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { useInView } from '../hooks/use-in-view'
import { useSectionSpy } from '../hooks/use-section-spy'
import type { GuestMenu as GuestMenuData, GuestMenuItem } from '../interfaces'
import { GUTTER, PAGE_WIDTH, scrollBehavior } from '../lib/layout'
import { filterMenu, NO_FILTERS } from '../lib/menu'
import { allergensOf, collectTags, dietsOf } from '@/lib/menu-tags'
import { CategoryNav } from './category-nav'
import { MenuFilterBar } from './menu-filter-bar'
import { MenuSection } from './menu-section'
import { MenuEmpty, NoMatches } from './menu-states'

/** A section is current once its top is this close to the sticky tabs. */
const SPY_OFFSET = 88

const sectionId = (categoryId: string) => `menu-${categoryId}`

interface GuestMenuProps {
  menu: GuestMenuData
  /** Present when the guest sits at a table that takes orders. */
  ordering?: { quantityOf: (itemId: string) => number }
  onOpenDish: (item: GuestMenuItem) => void
}

export function GuestMenu({ menu, ordering, onOpenDish }: GuestMenuProps) {
  const [filters, setFilters] = useState(NO_FILTERS)
  const applied = useDeferredValue(filters)

  const searchArea = useRef<HTMLDivElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const searchInView = useInView(searchArea)

  const items = useMemo(() => menu.categories.flatMap((c) => c.items ?? []), [menu])
  const diets = useMemo(() => collectTags(items, dietsOf), [items])
  const allergens = useMemo(() => collectTags(items, allergensOf), [items])
  const categories = useMemo(
    () => filterMenu(menu.categories, applied),
    [menu.categories, applied],
  )

  const spy = useSectionSpy(
    categories.map((c) => sectionId(c.id)),
    SPY_OFFSET,
  )

  const query = applied.query.trim()
  const filtering = !!query || applied.diets.length > 0 || applied.avoid.length > 0
  const matches = categories.reduce((total, c) => total + c.items.length, 0)

  const goToSearch = () => {
    // Focus inside the tap, or iOS will not open the keyboard.
    searchInput.current?.focus({ preventScroll: true })
    searchArea.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  }

  const clearFilters = () => {
    setFilters(NO_FILTERS)
    searchInput.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <div ref={searchArea}>
        {items.length > 0 && (
          <MenuFilterBar
            ref={searchInput}
            filters={filters}
            onChange={setFilters}
            diets={diets}
            allergens={allergens}
          />
        )}
      </div>

      {items.length === 0 && <MenuEmpty />}

      {categories.length > 0 && menu.categories.length > 1 && (
        <CategoryNav
          sections={categories.map((c) => ({ id: sectionId(c.id), name: c.name }))}
          activeId={spy.active}
          onSelect={spy.scrollTo}
          onSearch={searchInView ? undefined : goToSearch}
        />
      )}

      <p role="status" className="sr-only">
        {filtering && `${matches} ${matches === 1 ? 'dish matches' : 'dishes match'}`}
      </p>

      {items.length > 0 && categories.length === 0 && (
        <NoMatches query={query} onClear={clearFilters} />
      )}

      {categories.length > 0 && (
        <div className={cn(PAGE_WIDTH, GUTTER, 'pb-10')}>
          {applied.avoid.length > 0 && (
            <p className="mx-auto max-w-xl pt-8 text-center">
              Hidden dishes are the ones that list what you’re avoiding. Kitchens share
              equipment and lists can be incomplete, so always tell your waiter about an
              allergy.
            </p>
          )}
          {categories.map((category) => (
            <MenuSection
              key={category.id}
              id={sectionId(category.id)}
              category={category}
              flagUnlisted={applied.avoid.length > 0}
              quantityOf={ordering?.quantityOf}
              onOpen={onOpenDish}
            />
          ))}
          <p className="mx-auto mt-16 max-w-md text-balance text-center text-sm leading-relaxed text-muted-foreground">
            {ordering
              ? 'Tap a dish to see its allergens and add it to your order.'
              : 'Tap a dish for its options and allergens. To order, speak to your waiter.'}
          </p>
        </div>
      )}
    </>
  )
}
