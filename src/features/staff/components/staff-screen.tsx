import { useMemo, useState } from 'react'
import { Pause, Play, Plus, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { DataTable } from '@/components/data-table'
import { useConfirm } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'

import {
  useRemoveStaff,
  useRoles,
  useSetStaffStatus,
  useStaff,
} from '@/features/staff/hooks/use-staff'
import { staffColumns } from '@/features/staff/table/staff-columns'
import { roleColumns } from '@/features/staff/table/role-columns'
import {
  CreateRoleDialog,
  InviteStaffDialog,
} from '@/features/staff/components/staff-dialogs'
import type { Staff } from '@/features/staff/interfaces'

export function StaffScreen() {
  const perms = usePermissions()
  const canManageStaff = hasPermission(perms, 'users.manage')
  const canManageRoles = hasPermission(perms, 'roles.manage')
  const confirm = useConfirm()

  const staffQuery = useStaff()
  const rolesQuery = useRoles()
  const setStatus = useSetStaffStatus()
  const removeStaff = useRemoveStaff()

  const [inviteOpen, setInviteOpen] = useState(false)
  const [roleOpen, setRoleOpen] = useState(false)

  const staff = useMemo(() => staffQuery.data ?? [], [staffQuery.data])
  const roles = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data])

  const stats = useMemo(() => {
    const active = staff.filter((s) => s.status === 'active').length
    const suspended = staff.filter((s) => s.status === 'disabled').length
    return [
      { label: 'Staff', value: staff.length, icon: Users, accent: 'primary' as const },
      { label: 'Active', value: active, icon: Play, accent: 'emerald' as const },
      { label: 'Suspended', value: suspended, icon: Pause, accent: 'amber' as const },
      { label: 'Roles', value: roles.length, icon: ShieldCheck, accent: 'sky' as const },
    ]
  }, [staff, roles])

  const onSetStatus = async (s: Staff, status: 'active' | 'disabled') => {
    if (status === 'disabled') {
      const ok = await confirm({
        title: `Suspend ${s.first_name || s.email}?`,
        description: 'They will be signed out and blocked from signing in until reactivated.',
        tone: 'destructive',
        confirmLabel: 'Suspend',
      })
      if (!ok) return
    }
    setStatus.mutate(
      { id: s.id, body: { status } },
      {
        onSuccess: () =>
          toast.success(status === 'active' ? 'Staff activated' : 'Staff suspended'),
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not update status')),
      },
    )
  }

  const onRemove = async (s: Staff) => {
    const ok = await confirm({
      title: `Remove ${s.first_name || s.email}?`,
      description: 'This revokes their access to this venue. This cannot be undone.',
      tone: 'destructive',
      confirmLabel: 'Remove',
    })
    if (!ok) return
    removeStaff.mutate(s.id, {
      onSuccess: () => toast.success('Staff removed'),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Could not remove this user')),
    })
  }

  const columns = useMemo(
    () => staffColumns({ canManage: canManageStaff, onSetStatus, onRemove }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canManageStaff],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & roles"
        description="Invite teammates, manage their access and compose permission roles."
      />

      <StatGrid stats={stats} loading={staffQuery.isLoading || rolesQuery.isLoading} />

      <Tabs defaultValue="staff" className="space-y-4">
        <TabsList>
          <TabsTrigger value="staff">
            <Users className="mr-1.5 h-4 w-4" />
            Staff
          </TabsTrigger>
          <TabsTrigger value="roles">
            <ShieldCheck className="mr-1.5 h-4 w-4" />
            Roles
          </TabsTrigger>
        </TabsList>

        <TabsContent value="staff">
          {staffQuery.isError ? (
            <ErrorCard
              message={getApiErrorMessage(staffQuery.error, 'Could not load staff.')}
              onRetry={() => staffQuery.refetch()}
            />
          ) : (
            <DataTable
              columns={columns}
              data={staff}
              loading={staffQuery.isLoading}
              searchColumn="name"
              searchPlaceholder="Search by name or email…"
              toolbar={
                canManageStaff ? (
                  <Button onClick={() => setInviteOpen(true)}>
                    <UserPlus className="h-4 w-4" />
                    Invite staff
                  </Button>
                ) : undefined
              }
              emptyState={
                <EmptyState
                  icon={<Users className="h-7 w-7" />}
                  title="No staff yet"
                  description="Invite your first teammate to get started."
                />
              }
            />
          )}
        </TabsContent>

        <TabsContent value="roles">
          {rolesQuery.isError ? (
            <ErrorCard
              message={getApiErrorMessage(rolesQuery.error, 'Could not load roles.')}
              onRetry={() => rolesQuery.refetch()}
            />
          ) : (
            <DataTable
              columns={roleColumns}
              data={roles}
              loading={rolesQuery.isLoading}
              searchColumn="name"
              searchPlaceholder="Search roles…"
              toolbar={
                canManageRoles ? (
                  <Button onClick={() => setRoleOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Create role
                  </Button>
                ) : undefined
              }
              emptyState={
                <EmptyState
                  icon={<ShieldCheck className="h-7 w-7" />}
                  title="No roles yet"
                  description="Create a role to grant tailored permissions."
                />
              }
            />
          )}
        </TabsContent>
      </Tabs>

      {canManageStaff && (
        <InviteStaffDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      )}
      {canManageRoles && <CreateRoleDialog open={roleOpen} onOpenChange={setRoleOpen} />}
    </div>
  )
}

function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="text-sm text-destructive">{message}</p>
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      </CardContent>
    </Card>
  )
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <div className="rounded-full bg-primary/10 p-4 text-primary">{icon}</div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
