import type { ReactNode } from 'react'

import { Logo } from '@/components/brand/logo'
import { ThemeSwitch } from '@/features/app-shell/components/layout/theme-switch'
import { AuthIllustration } from '@/features/auth/components/auth-illustration'
import { cn } from '@/lib/utils'

const COPY = {
  venue: {
    headline: 'Run your floor with calm precision.',
    text: 'Menus, tables, orders and payments in one secure workspace for your whole team.',
  },
  platform: {
    headline: 'Every venue, one console.',
    text: 'Venues, plans and people across Tavola, for staff only.',
  },
}

interface AuthLayoutProps {
  title: string
  description?: ReactNode
  children: ReactNode
  /** Links under the form. */
  footer?: ReactNode
  /** The platform console mirrors the venue pages: its picture is on the right. */
  plane?: 'venue' | 'platform'
}

/**
 * The one frame behind every signed-out page, for venues and for the platform
 * console. The form sits directly on the page; the picture is hidden on phones.
 */
export function AuthLayout({
  title,
  description,
  children,
  footer,
  plane = 'venue',
}: AuthLayoutProps) {
  const platform = plane === 'platform'
  const copy = COPY[plane]

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside
        className={cn(
          'relative hidden flex-col overflow-hidden bg-primary p-10 text-primary-foreground dark:bg-card dark:text-card-foreground lg:flex xl:p-14',
          platform && 'lg:order-last',
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,hsl(var(--champagne)/0.16),transparent_60%)]"
        />
        <div className="relative flex min-h-0 flex-1 items-center justify-center py-6">
          <AuthIllustration className="max-h-[56svh] max-w-lg" />
        </div>
        <div className="relative space-y-3">
          <h2 className="max-w-md text-balance font-display text-3xl font-semibold leading-tight xl:text-4xl">
            {copy.headline}
          </h2>
          <p className="max-w-md text-sm leading-relaxed opacity-80">{copy.text}</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col px-5 py-5 sm:px-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            {platform && (
              <span className="border-l pl-3 text-xs font-medium text-muted-foreground">
                Platform console
              </span>
            )}
          </div>
          <ThemeSwitch />
        </header>

        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[26rem] motion-safe:animate-fade-in-up">
            <div className="mb-8 space-y-2">
              <h1 className="text-balance text-3xl font-semibold">{title}</h1>
              {description && (
                <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            {children}
            {footer && (
              <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>
            )}
          </div>
        </main>

        <footer className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Tavola
        </footer>
      </div>
    </div>
  )
}
