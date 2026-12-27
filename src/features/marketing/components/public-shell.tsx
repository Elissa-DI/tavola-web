import type { ReactNode } from 'react'

import { PublicFooter } from './public-footer'
import { PublicNav } from './public-nav'

/** Standard frame for every public page: sticky nav, page content, footer. */
export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicNav />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  )
}
