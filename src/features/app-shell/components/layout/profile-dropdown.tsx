import { Link, useRouter } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut, Settings, ShieldCheck, User } from 'lucide-react'
import { toast } from 'sonner'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { authService } from '@/features/auth/api/auth.service'
import { clearSession } from '@/config/axios.config'
import { useCurrentUser, useCurrentVenue, useRoles } from '@/store/store.hooks'

export function ProfileDropdown() {
  const user = useCurrentUser()
  const venue = useCurrentVenue()
  const roles = useRoles()
  const router = useRouter()
  const queryClient = useQueryClient()

  const name =
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    user?.email ||
    'User'
  const initials =
    (user?.first_name?.[0] ?? '') + (user?.last_name?.[0] ?? '') ||
    (user?.email?.[0] ?? 'U').toUpperCase()

  const handleSignOut = async () => {
    try {
      await authService.logout()
    } catch {
      /* best effort — clear locally regardless */
    } finally {
      clearSession()
      queryClient.clear()
      toast.success('Signed out')
      void router.navigate({ to: '/sign-in' })
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-2 px-2">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
              {initials.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-[140px] flex-col items-start leading-tight sm:flex">
            <span className="w-full truncate text-left text-sm font-medium">{name}</span>
            {roles.length > 0 && (
              <span className="w-full truncate text-left text-xs font-normal text-muted-foreground">
                {roles.join(', ')}
              </span>
            )}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col">
          <span className="truncate">{name}</span>
          {venue?.name && (
            <span className="truncate text-xs font-normal text-muted-foreground">
              {venue.name}
            </span>
          )}
          {roles.length > 0 && (
            <span className="mt-1.5 flex flex-wrap gap-1">
              {roles.map((role) => (
                <Badge key={role} variant="secondary" className="gap-1 font-medium">
                  <ShieldCheck className="h-3 w-3" /> {role}
                </Badge>
              ))}
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings/profile">
            <User className="mr-2 h-4 w-4" /> Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/settings/security">
            <ShieldCheck className="mr-2 h-4 w-4" /> Security
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <Settings className="mr-2 h-4 w-4" /> Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={handleSignOut}
        >
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
