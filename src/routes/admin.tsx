import {
  createFileRoute,
  Outlet,
  redirect,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router'
import { useEffect } from 'react'

import { platformRedirect } from '@/features/platform/lib/guard'
import { store } from '@/store/store'
import { useAppSelector } from '@/store/store.hooks'

export const Route = createFileRoute('/admin')({
  beforeLoad: ({ location }) => {
    const target = platformRedirect(location.pathname, store.getState().platform)
    if (target) throw redirect({ to: target, replace: true })
  },
  component: AdminRoot,
})

/** Re-applies the guard when the session changes under a page that is open. */
function AdminRoot() {
  const session = useAppSelector((s) => s.platform)
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const navigate = useNavigate()
  const target = platformRedirect(pathname, session)

  useEffect(() => {
    if (target) void navigate({ to: target, replace: true })
  }, [target, navigate])

  return target ? null : <Outlet />
}
