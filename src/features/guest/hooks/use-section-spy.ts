import { useCallback, useEffect, useRef, useState } from 'react'

import { scrollBehavior } from '../lib/layout'

/** Scrolling counts as finished after this long without a scroll event. */
const SETTLE_MS = 150

/**
 * Tracks which section sits under the sticky navigation, and scrolls to one on
 * request. While that scroll runs the requested section stays highlighted, so
 * the marker does not flicker through every section on the way.
 *
 * @param ids    element ids, in page order
 * @param offset distance from the viewport top at which a section becomes current
 */
export function useSectionSpy(ids: string[], offset: number) {
  const [active, setActive] = useState<string | null>(null)
  const target = useRef<string | null>(null)
  const settle = useRef<number | undefined>(undefined)
  const idKey = ids.join('|')

  const measure = useCallback(() => {
    const sections = idKey ? idKey.split('|') : []
    const { scrollHeight } = document.documentElement
    const atEnd =
      window.scrollY > 0 && window.innerHeight + window.scrollY >= scrollHeight - 4
    if (atEnd) {
      setActive(sections[sections.length - 1] ?? null)
      return
    }
    let current = sections[0] ?? null
    for (const id of sections) {
      const top = document.getElementById(id)?.getBoundingClientRect().top
      if (top === undefined || top > offset) break
      current = id
    }
    setActive(current)
  }, [idKey, offset])

  const awaitSettle = useCallback(() => {
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => {
      const rect = target.current
        ? document.getElementById(target.current)?.getBoundingClientRect()
        : undefined
      target.current = null
      // The guest may have interrupted the scroll and ended up elsewhere.
      if (!rect || rect.top > window.innerHeight || rect.bottom < offset) measure()
    }, SETTLE_MS)
  }, [measure, offset])

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      if (target.current) {
        awaitSettle()
        return
      }
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
      window.clearTimeout(settle.current)
      target.current = null
    }
  }, [measure, awaitSettle])

  const scrollTo = useCallback(
    (id: string) => {
      const section = document.getElementById(id)
      if (!section) return
      target.current = id
      setActive(id)
      section.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
      // Move the reading position too, for keyboard and screen-reader guests.
      section.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
      awaitSettle()
    },
    [awaitSettle],
  )

  return { active: active && ids.includes(active) ? active : (ids[0] ?? null), scrollTo }
}
