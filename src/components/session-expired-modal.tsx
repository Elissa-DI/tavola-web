import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { LogIn } from 'lucide-react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { setSessionExpired } from '@/features/auth/store/slices/auth.slice'
import { isPlatformPath, isPublicAuthPath, isPublicPath } from '@/lib/access-control'
import { useAppDispatch, useSessionExpired } from '@/store/store.hooks'

/**
 * Shown over a venue page when its session can no longer be refreshed. Mounted
 * in the root route, so it can navigate. Pages that need no venue session never
 * show it.
 */
export function SessionExpiredModal() {
  const expired = useSessionExpired()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const needsSession =
    !isPublicPath(pathname) && !isPublicAuthPath(pathname) && !isPlatformPath(pathname)

  const handleReauth = async () => {
    queryClient.clear()
    await navigate({ to: '/sign-in' })
    dispatch(setSessionExpired(false))
  }

  return (
    <AlertDialog open={expired && needsSession}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Your session has ended</AlertDialogTitle>
          <AlertDialogDescription>
            It expired or was signed out from another device. Sign in again to continue.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={() => void handleReauth()}>
            <LogIn className="h-4 w-4" /> Sign in again
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
