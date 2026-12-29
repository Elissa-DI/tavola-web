import { ShieldCheck } from 'lucide-react'

import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { ThemeSwitch } from '@/features/app-shell/components/layout/theme-switch'
import { useAppDispatch, useAppSelector } from '@/store/store.hooks'
import { setSidebarOpen } from '@/store/ui.slice'
import { AdminAccountMenu } from './admin-account-menu'
import { AdminSearch } from './admin-search'
import { AdminSidebar } from './admin-sidebar'
import { CONSOLE_SIDEBAR_THEME } from './console-theme'

/** The shell around every signed-in console page. */
export function AdminLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch()
  const sidebarOpen = useAppSelector((s) => s.ui.sidebarOpen)

  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={(open) => dispatch(setSidebarOpen(open))}
      className={CONSOLE_SIDEBAR_THEME}
    >
      <AdminSidebar />
      {/* min-w-0 lets wide tables scroll inside the page instead of widening it. */}
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur md:rounded-t-xl">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 h-5" />
          <span className="inline-flex min-w-0 items-center gap-1.5 text-sm font-medium">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden />
            <span className="truncate">Platform console</span>
          </span>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <AdminSearch />
            <ThemeSwitch />
            <AdminAccountMenu />
          </div>
        </header>
        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
