/** Side gutters that also clear a notch when the phone is held sideways. */
export const GUTTER =
  'pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))]'

export const PAGE_WIDTH = 'mx-auto w-full max-w-5xl'

/** Bottom padding that clears the home indicator. */
export const SAFE_BOTTOM = 'pb-[max(1rem,env(safe-area-inset-bottom))]'

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const scrollBehavior = (): ScrollBehavior =>
  prefersReducedMotion() ? 'auto' : 'smooth'
