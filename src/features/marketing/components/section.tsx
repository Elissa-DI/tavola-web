import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

/** A page section with consistent vertical rhythm and a centered container. */
export function Section({
  children,
  className,
  containerClassName,
  id,
}: {
  children: ReactNode
  className?: string
  containerClassName?: string
  id?: string
}) {
  return (
    <section id={id} className={cn('py-20 sm:py-24', className)}>
      <div className={cn('container', containerClassName)}>{children}</div>
    </section>
  )
}

/**
 * A section heading block: a lead title in the display face with optional
 * supporting copy. Intentionally no all-caps eyebrow — the title does the work.
 */
export function SectionHeading({
  title,
  description,
  align = 'left',
  className,
}: {
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  className?: string
}) {
  return (
    <div
      className={cn(
        'space-y-4',
        align === 'center' && 'mx-auto max-w-2xl text-center',
        className,
      )}
    >
      <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            'text-base leading-relaxed text-muted-foreground sm:text-lg',
            align === 'left' && 'max-w-2xl',
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Inner-page header used by about / pricing / contact / legal / help. A quiet
 * champagne-tinted band so the five public pages share one visual language.
 */
export function PageIntro({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <section className="border-b border-border bg-muted/40">
      <div className="container py-16 sm:py-20">
        <div className="max-w-2xl space-y-5">
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {description}
          </p>
          {children}
        </div>
      </div>
    </section>
  )
}
