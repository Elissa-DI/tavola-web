import { Link } from '@tanstack/react-router'
import { KeyRound } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { MaintenanceBanner } from '@/features/platform/components/maintenance-banner'
import { useAppDispatch, useMustChangePassword, useAppSelector } from '@/store/store.hooks'
import { setSidebarOpen } from '@/store/ui.slice'
import { AppSidebar } from './layout/app-sidebar'
import { Header } from './layout/header'
import { SoundButton } from '@/features/notifications'
import { NotificationBell } from './layout/notification-bell'
import { PortalSearch } from './layout/portal-search'
import { ProfileDropdown } from './layout/profile-dropdown'
import { ThemeSwitch } from './layout/theme-switch'

/**
 * The shell every authenticated page renders inside: sidebar + header + main.
 * It owns layout chrome and cross-cutting prompts (e.g. must-change-password),
 * and zero feature logic.
 */
export function PortalLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch()
  const sidebarOpen = useAppSelector((s) => s.ui.sidebarOpen)
  const mustChange = useMustChangePassword()

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={(o) => dispatch(setSidebarOpen(o))}>
      <AppSidebar />
      <SidebarInset>
        <Header>
          <div className="mr-auto">
            <PortalSearch />
          </div>
          <SoundButton />
          <NotificationBell />
          <ThemeSwitch />
          <ProfileDropdown />
        </Header>
        <MaintenanceBanner />

        {mustChange && (
          <div className="flex flex-wrap items-center gap-3 border-b bg-champagne/40 px-4 py-2.5 text-sm text-champagne-foreground">
            <KeyRound className="h-4 w-4 shrink-0" />
            <span>
              You’re using a temporary password. Set a new one to unlock the rest of
              Tavola.
            </span>
            <Button asChild size="sm" variant="default" className="ml-auto">
              <Link to="/change-password">Change password</Link>
            </Button>
          </div>
        )}

        <div className="min-h-[calc(100vh-3.5rem)] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
