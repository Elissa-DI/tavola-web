import { Link } from '@tanstack/react-router'
import { KeyRound, LogOut, ShieldCheck, UserRound } from 'lucide-react'
import { useState } from 'react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AdminPasswordDialog } from '@/features/platform/components/auth/admin-password-dialog'
import {
  usePlatformAdmin,
  usePlatformSignOut,
} from '@/features/platform/hooks/use-platform-auth'

export function AdminAccountMenu() {
  const admin = usePlatformAdmin()
  const signOut = usePlatformSignOut()
  const [changing, setChanging] = useState(false)

  const name = admin?.name || admin?.email || 'Platform admin'
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-9 gap-2 px-2" aria-label="Account menu">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="hidden max-w-40 truncate text-sm font-medium sm:block">
              {name}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="flex flex-col">
            <span className="truncate">{name}</span>
            {admin?.email && admin.email !== name && (
              <span className="truncate text-xs font-normal text-muted-foreground">
                {admin.email}
              </span>
            )}
            <span className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              <ShieldCheck className="h-3 w-3" aria-hidden /> Platform admin
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/admin/profile">
              <UserRound className="h-4 w-4" /> Your profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setChanging(true)}>
            <KeyRound className="h-4 w-4" /> Change password
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            disabled={signOut.isPending}
            onSelect={() => signOut.mutate()}
          >
            <LogOut className="h-4 w-4" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AdminPasswordDialog open={changing} onOpenChange={setChanging} />
    </>
  )
}
