import { createFileRoute, Outlet } from '@tanstack/react-router'

import { AdminLayout } from '@/features/platform'

export const Route = createFileRoute('/admin/_console')({
  component: () => (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  ),
})
