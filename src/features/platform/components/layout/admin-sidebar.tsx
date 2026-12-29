import { Link, useRouterState } from '@tanstack/react-router'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { normalizePath } from '@/lib/access-control'
import { cn } from '@/lib/utils'
import { ConsoleLogo } from './console-logo'
import { CONSOLE_SIDEBAR_THEME } from './console-theme'
import { NAV_GROUPS } from './nav'

function isActive(path: string, to: string): boolean {
  // Every console path starts with /admin, so the overview matches exactly.
  return path === to || (to !== '/admin' && path.startsWith(`${to}/`))
}

export function AdminSidebar() {
  const path = normalizePath(useRouterState({ select: (s) => s.location.pathname }))
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar collapsible="icon" variant="inset">
      <div
        className={cn(
          'flex h-full w-full flex-col bg-sidebar text-sidebar-foreground',
          CONSOLE_SIDEBAR_THEME,
        )}
      >
        <SidebarHeader>
          <Link
            to="/admin"
            aria-label="Platform console overview"
            className="rounded-md py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            onClick={() => setOpenMobile(false)}
          >
            <ConsoleLogo collapsible />
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="Platform console">
            {NAV_GROUPS.map((group) => (
              <SidebarGroup key={group.title}>
                <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const active = isActive(path, item.to)
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                          <Link
                            to={item.to}
                            aria-current={active ? 'page' : undefined}
                            onClick={() => setOpenMobile(false)}
                          >
                            <item.icon />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroup>
            ))}
          </nav>
        </SidebarContent>
      </div>
      <SidebarRail />
    </Sidebar>
  )
}
