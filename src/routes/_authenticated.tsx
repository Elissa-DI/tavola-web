import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

import { getAccessToken, getRefreshToken } from '@/config/axios.config'
import { PortalLayout } from '@/features/app-shell/components/portal-layout'
import { NotificationsRealtime } from '@/features/notifications'
import { isTokenExpired } from '@/lib/jwt'
import { store } from '@/store/store'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ location }) => {
    const token = getAccessToken()

    // A missing or expired access token is fine while a refresh token exists:
    // the axios interceptor replaces it on the first request.
    if ((!token || isTokenExpired(token)) && !getRefreshToken()) {
      throw redirect({ to: '/sign-in' })
    }
    // The backend rejects every other call until a temporary password is changed.
    if (
      store.getState().auth.mustChangePassword &&
      location.pathname !== '/change-password'
    ) {
      throw redirect({ to: '/change-password' })
    }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  return (
    <PortalLayout>
      <NotificationsRealtime />
      <Outlet />
    </PortalLayout>
  )
}
