import { Link, useRouterState } from '@tanstack/react-router'

import { Logo } from '@/components/brand/logo'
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
} from '@/components/ui/sidebar'
import { useShiftsEnabled } from '@/features/shifts/hooks/use-shifts'
import { homePath, isPathAllowed } from '@/lib/access-control'
import { useMustChangePassword, usePermissions } from '@/store/store.hooks'
import { navGroups } from './sidebar-data'
import type { NavItem } from './types'

function isActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.url
  return pathname === item.url || pathname.startsWith(`${item.url}/`)
}

export function AppSidebar() {
  const perms = usePermissions()
  const showMyShifts = useShiftsEnabled(!useMustChangePassword())
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  const groups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          isPathAllowed(item.url, perms) && (item.url !== '/shifts/mine' || showMyShifts) &&
          // People on the floor start on their own page and are sent back to it.
          (item.url !== '/dashboard' || homePath(perms) === '/dashboard'),
      ),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <Link to={homePath(perms)} className="flex items-center gap-2 px-2 py-1.5">
          <Logo />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(pathname, item)}
                      tooltip={item.title}
                    >
                      <Link to={item.url}>
                        {Icon && <Icon />}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
