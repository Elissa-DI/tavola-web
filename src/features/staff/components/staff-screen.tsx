import { useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Activity, Archive, Pause, Play, Plus, ShieldCheck, UserPlus, Users } from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { DataTable } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getApiErrorMessage } from '@/lib/api-error'
import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'

import { useRoles, useStaffDirectory } from '@/features/staff/hooks/use-staff'
import { useStaffActions } from '@/features/staff/hooks/use-staff-actions'
import { staffColumns, staffFilters, staffSorts } from '@/features/staff/table/staff-columns'
import {
  roleColumns,
  roleFilters,
  roleSorts,
  type RoleRow,
} from '@/features/staff/table/role-columns'
import { CreateRoleDialog, InviteStaffDialog } from '@/features/staff/components/staff-dialogs'
import { EditStaffDialog } from '@/features/staff/components/edit-staff-dialog'
import type { Staff } from '@/features/staff/interfaces'

const NONE: never[] = []

export function StaffScreen() {
  const perms = usePermissions()
  const navigate = useNavigate()
  const canSeeStaff = hasPermission(perms, 'users.view')
  const canSeeRoles = hasPermission(perms, 'roles.view')
  const canManageRoles = hasPermission(perms, 'roles.manage')
  const actions = useStaffActions()

  const [showRemoved, setShowRemoved] = useState(false)
  const staffQuery = useStaffDirectory(showRemoved, canSeeStaff)
  const rolesQuery = useRoles(canSeeRoles)

  const [inviteOpen, setInviteOpen] = useState(false)
  const [roleOpen, setRoleOpen] = useState(false)
  const [editing, setEditing] = useState<Staff | null>(null)

  const staff = staffQuery.data ?? NONE
  const present = useMemo(() => staff.filter((s: Staff) => !s.deleted_at), [staff])
  const roles = useMemo<RoleRow[]>(
    () =>
      (rolesQuery.data ?? []).map((r) => ({
        ...r,
        people: staffQuery.data
          ? present.filter((s) => s.roles.some((own) => own.id === r.id)).length
          : undefined,
      })),
    [rolesQuery.data, staffQuery.data, present],
  )

  const stats = [
    { label: 'Staff', value: present.length, icon: Users, accent: 'primary' as const },
    {
      label: 'On shift now',
      value: present.filter((s) => s.on_shift).length,
      icon: Activity,
      accent: 'emerald' as const,
    },
    {
      label: 'Waiting for sign-up',
      value: present.filter((s) => s.status === 'invited').length,
      icon: Play,
      accent: 'sky' as const,
    },
    {
      label: 'Suspended',
      value: present.filter((s) => s.status === 'disabled').length,
      icon: Pause,
      accent: 'amber' as const,
    },
  ]

  // A new column set remounts every cell, which would close an open row menu.
  const columns = useMemo(
    () => staffColumns(actions, setEditing),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [actions.canManage, actions.iAmOwner, actions.busy],
  )
  const filters = useMemo(() => staffFilters(staff, showRemoved), [staff, showRemoved])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & roles"
        description="Invite people, decide what they can do and see who is working."
      />

      {canSeeStaff && <StatGrid stats={stats} loading={staffQuery.isLoading} />}

      <Tabs defaultValue={canSeeStaff ? 'staff' : 'roles'} className="space-y-4">
        <TabsList>
          {canSeeStaff && (
            <TabsTrigger value="staff">
              <Users className="mr-1.5 h-4 w-4" />
              Staff
            </TabsTrigger>
          )}
          {canSeeRoles && (
            <TabsTrigger value="roles">
              <ShieldCheck className="mr-1.5 h-4 w-4" />
              Roles
            </TabsTrigger>
          )}
        </TabsList>

        {canSeeStaff && (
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
                searchPlaceholder="Search by name, email or role…"
                filters={filters}
                sorts={staffSorts}
                onRowClick={(s) => navigate({ to: '/staff/$userId', params: { userId: s.id } })}
                toolbar={
                  actions.canManage ? (
                    <>
                      <Button
                        variant={showRemoved ? 'secondary' : 'outline'}
                        aria-pressed={showRemoved}
                        onClick={() => setShowRemoved((on) => !on)}
                      >
                        <Archive className="h-4 w-4" />
                        {showRemoved ? 'Hide removed' : 'Show removed'}
                      </Button>
                      <Button onClick={() => setInviteOpen(true)}>
                        <UserPlus className="h-4 w-4" />
                        Invite staff
                      </Button>
                    </>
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
        )}

        {canSeeRoles && (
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
                filters={roleFilters}
                sorts={roleSorts}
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
                    description="Create a role to decide what a group of people can do."
                  />
                }
              />
            )}
          </TabsContent>
        )}
      </Tabs>

      {actions.canManage && (
        <>
          <InviteStaffDialog open={inviteOpen} onOpenChange={setInviteOpen} />
          <EditStaffDialog
            staff={editing}
            onClose={() => setEditing(null)}
            isMe={editing !== null && actions.isMe(editing)}
          />
        </>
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
