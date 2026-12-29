import { useIsMobile } from '@/hooks/use-mobile'
import { QueryClient } from '@tanstack/react-query'
import {
  createRootRouteWithContext,
  Outlet,
  redirect,
} from '@tanstack/react-router'

import NotFoundError from '@/components/error/not-found-error'
import { SessionExpiredModal } from '@/components/session-expired-modal'
import { Toaster } from '@/components/ui/sonner'
import { getAccessToken, getRefreshToken } from '@/config/axios.config'
import {
  getStoredPermissions,
  isPathAllowed,
  isPlatformPath,
  isPublicAuthPath,
  isPublicPath,
} from '@/lib/access-control'

export interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  notFoundComponent: NotFoundError,
  beforeLoad: ({ location }) => {
    const pathname = location.pathname

    // Marketing + legal pages and the auth flow are open to everyone.
    if (isPublicPath(pathname) || isPublicAuthPath(pathname)) return

    // The platform console authenticates with its own token and guard.
    if (isPlatformPath(pathname)) return

    // An expired access token is fine while a refresh token can replace it.
    if (!getAccessToken() && !getRefreshToken()) {
      throw redirect({ to: '/sign-in' })
    }

    // Venue app pages — closed-by-default PBAC check (mirrors the backend).
    if (!isPathAllowed(pathname, getStoredPermissions())) {
      throw redirect({ to: '/403' })
    }
  },
  component: Root,
})

function Root() {
  // On phones the main button of a screen sits at the bottom, so toasts go on top.
  const isMobile = useIsMobile()
  return (
    <>
      <Outlet />
      <SessionExpiredModal />
      <Toaster richColors closeButton position={isMobile ? 'top-center' : 'bottom-right'} />
    </>
  )
}
