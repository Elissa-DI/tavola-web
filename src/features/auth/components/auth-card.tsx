import type { ReactNode } from 'react'

import { Logo } from '@/components/brand/logo'
import { cn } from '@/lib/utils'

interface AuthCardProps {
  title: string
  description?: ReactNode
  children: ReactNode
  /** Rendered under the card (links, switch-flow prompts). */
  footer?: ReactNode
  className?: string
}

/**
 * Split auth shell: a branded panel on large screens, a centered card with the
 * form on the right. Pure brand tokens so it reads correctly in both themes.
 */
export function AuthCard({
  title,
  description,
  children,
  footer,
  className,
}: AuthCardProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel — hidden on small screens. */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, hsl(var(--champagne)) 0, transparent 45%), radial-gradient(circle at 80% 70%, hsl(var(--champagne)) 0, transparent 40%)',
          }}
        />
        <div className="relative">
          <Logo className="text-primary-foreground [&_span]:text-primary-foreground" />
        </div>
        <div className="relative space-y-3">
          <h2 className="font-display text-3xl font-semibold leading-tight">
            Run your floor with calm precision.
          </h2>
          <p className="max-w-sm text-sm text-primary-foreground/80">
            Menus, tables, orders and payments — one secure workspace for your
            whole venue team.
          </p>
        </div>
        <p className="relative text-xs text-primary-foreground/70">
          © {new Date().getFullYear()} Tavola
        </p>
      </aside>

      {/* Form column. */}
      <main className="flex items-center justify-center bg-muted/30 px-6 py-12">
        <div className={cn('w-full max-w-md space-y-6', className)}>
          <div className="flex flex-col items-center gap-3 text-center lg:hidden">
            <Logo />
          </div>
          <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
            <div className="mb-6 space-y-1.5 text-center">
              <h1 className="font-display text-2xl font-semibold tracking-tight">
                {title}
              </h1>
              {description && (
                <p className="text-sm text-muted-foreground">{description}</p>
              )}
            </div>
            {children}
          </div>
          {footer && (
            <div className="text-center text-sm text-muted-foreground">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
