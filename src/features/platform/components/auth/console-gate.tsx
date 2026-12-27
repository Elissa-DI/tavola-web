import { ShieldCheck } from 'lucide-react'

import { ThemeSwitch } from '@/features/app-shell/components/layout/theme-switch'
import { ConsoleLogo } from '@/features/platform/components/layout/console-logo'

interface ConsoleGateProps {
  title: string
  description: string
  children: React.ReactNode
  /** Sits under the card, on the dark ground. */
  footer?: React.ReactNode
}

/**
 * Full-page frame for the console's sign-in and password screens. The emerald
 * ground and ruled grid set it apart from the venue sign-in's split layout.
 */
export function ConsoleGate({ title, description, children, footer }: ConsoleGateProps) {
  return (
    <div className="relative isolate flex min-h-svh flex-col bg-primary text-primary-foreground dark:bg-background dark:text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(hsl(var(--champagne)_/_0.07)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--champagne)_/_0.07)_1px,transparent_1px)] [background-size:3rem_3rem] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <ConsoleLogo />
        <ThemeSwitch />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-5">
          <div className="rounded-xl border border-champagne/60 bg-card p-6 text-card-foreground shadow-xl dark:border-champagne/25 sm:p-8">
            <p className="mb-5 inline-flex items-center gap-1.5 rounded-md bg-champagne px-2 py-1 text-xs font-medium text-champagne-foreground">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Tavola staff only
            </p>
            <h1 className="text-2xl font-semibold">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
            <div className="mt-6">{children}</div>
          </div>
          {footer && <div className="text-center text-sm">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
