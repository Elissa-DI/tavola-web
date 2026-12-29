import type { ColumnDef } from '@tanstack/react-table'
import {
  Building2,
  CircleAlert,
  KeyRound,
  Layers,
  Lock,
  Pencil,
  Send,
  UserCog,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { useConfirm } from '@/components/confirm-dialog'
import { DataTable, type SortOption, type TableFilter } from '@/components/data-table'
import { PageHeader } from '@/components/page-header'
import { StatGrid } from '@/components/stats'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import {
  useApplyRoleTemplate,
  usePermissionCatalog,
  useRoleTemplates,
  useUpdateRoleTemplate,
} from '@/features/platform/hooks/use-console'
import type { PermissionInfo, RoleTemplate } from '@/features/platform/interfaces/console'
import { plural } from '@/features/platform/lib/format'
import {
  permissionGroupLabel,
  PERMISSIONS_APPLY_NOTE,
} from '@/features/platform/lib/permissions'
import { run } from '@/features/platform/lib/run'
import { getApiErrorMessage } from '@/lib/api-error'
import { RoleEditorSheet } from './role-editor-sheet'

export function RolesScreen() {
  const templates = useRoleTemplates()
  const catalog = usePermissionCatalog()
  const editable = templates.data?.filter((t) => !t.locked)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & permissions"
        description="The roles every new venue starts with, and what each permission allows."
      />
      <StatGrid
        loading={templates.isPending || catalog.isPending}
        stats={[
          {
            label: 'Default roles',
            value: templates.data?.length ?? '—',
            icon: UserCog,
            accent: 'primary',
          },
          {
            label: 'Permissions',
            value: catalog.data?.length ?? '—',
            icon: KeyRound,
            accent: 'sky',
          },
          {
            label: 'Permission areas',
            value: catalog.data ? new Set(catalog.data.map((p) => p.group)).size : '—',
            icon: Layers,
            accent: 'champagne',
          },
          {
            label: 'Roles that differ',
            value: editable?.reduce((sum, t) => sum + t.differs, 0) ?? '—',
            icon: CircleAlert,
            accent: 'amber',
            hint: 'In existing venues',
          },
        ]}
      />
      <Tabs defaultValue="roles" className="space-y-4">
        <TabsList>
          <TabsTrigger value="roles">Default roles</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>
        <TabsContent value="roles">
          <TemplatesTable />
        </TabsContent>
        <TabsContent value="permissions">
          <PermissionsTable />
        </TabsContent>
      </Tabs>
    </div>
  )
}

const TEMPLATE_FILTERS: TableFilter<RoleTemplate>[] = [
  {
    id: 'state',
    label: 'Existing venues',
    type: 'select',
    icon: Building2,
    options: [
      { value: 'same', label: 'All match' },
      { value: 'differs', label: 'Some differ' },
    ],
    value: (t) => (t.differs > 0 && !t.locked ? 'differs' : 'same'),
  },
  {
    id: 'permissions',
    label: 'Number of permissions',
    type: 'number',
    icon: KeyRound,
    value: (t) => t.permissions.length,
  },
]
const TEMPLATE_SORTS: SortOption<RoleTemplate>[] = [
  { id: 'name', label: 'Name', value: (t) => t.name },
  { id: 'permissions', label: 'Permissions', value: (t) => t.permissions.length },
  { id: 'differs', label: 'Venues that differ', value: (t) => t.differs },
]

function TemplatesTable() {
  const query = useRoleTemplates()
  const update = useUpdateRoleTemplate()
  const [editing, setEditing] = useState<RoleTemplate | null>(null)

  const columns = useMemo<ColumnDef<RoleTemplate>[]>(
    () => [
      {
        id: 'role',
        accessorFn: (t) => `${t.name} ${t.description}`,
        header: 'Role',
        cell: ({ row: { original: t } }) => (
          <div className="min-w-52 max-w-md">
            <div className="flex items-center gap-2 font-medium">
              {t.name}
              {t.locked && (
                <Badge variant="secondary" className="gap-1 font-normal">
                  <Lock className="h-3 w-3" aria-hidden /> Always everything
                </Badge>
              )}
            </div>
            <div className="text-xs text-muted-foreground">{t.description}</div>
          </div>
        ),
      },
      {
        id: 'permissions',
        header: 'Permissions',
        cell: ({ row }) => (
          <span className="tabular-nums">{row.original.permissions.length}</span>
        ),
      },
      {
        id: 'venues',
        header: 'Existing venues',
        cell: ({ row: { original: t } }) =>
          t.locked || t.differs === 0 ? (
            <span className="whitespace-nowrap text-muted-foreground">All match</span>
          ) : (
            <span className="whitespace-nowrap">
              {t.differs} of {plural(t.venues, 'venue')} differ
            </span>
          ),
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row: { original: t } }) =>
          !t.locked && (
            <div className="flex justify-end gap-1">
              {t.differs > 0 && <ApplyButton template={t} />}
              <Button variant="ghost" size="sm" onClick={() => setEditing(t)}>
                <Pencil /> Edit
              </Button>
            </div>
          ),
      },
    ],
    [],
  )

  return (
    <>
      <DataTable
        columns={columns}
        data={query.data ?? []}
        loading={query.isPending}
        searchColumn="role"
        searchPlaceholder="Search roles…"
        filters={TEMPLATE_FILTERS}
        sorts={TEMPLATE_SORTS}
        onRowClick={(t) => !t.locked && setEditing(t)}
        emptyState={
          query.isError ? (
            <ErrorState
              title="Could not load the roles"
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : undefined
        }
      />
      <RoleEditorSheet
        role={editing}
        note="New venues start with this. Venues that already exist keep their own version until you apply the change to them."
        saving={update.isPending}
        onSave={(id, body) =>
          run(update.mutateAsync({ id, body }), 'Default role saved', 'Could not save the role')
        }
        onClose={() => setEditing(null)}
      />
    </>
  )
}

function ApplyButton({ template }: { template: RoleTemplate }) {
  const confirm = useConfirm()
  const apply = useApplyRoleTemplate()

  const submit = async () => {
    const ok = await confirm({
      title: `Apply ${template.name} to existing venues?`,
      description: `The ${template.name} role of ${plural(template.differs, 'venue')} is replaced with these ${template.permissions.length} permissions. Changes made for a single venue are lost. ${PERMISSIONS_APPLY_NOTE}`,
      confirmLabel: 'Apply to venues',
      tone: 'destructive',
    })
    if (!ok) return
    try {
      const result = await apply.mutateAsync(template.id)
      toast.success(`${template.name} updated in ${plural(result.roles_changed, 'venue')}`)
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not apply the role'))
    }
  }

  return (
    <Button variant="outline" size="sm" disabled={apply.isPending} onClick={() => void submit()}>
      <Send /> {apply.isPending ? 'Applying…' : 'Apply to venues'}
    </Button>
  )
}

const permissionColumns: ColumnDef<PermissionInfo>[] = [
  {
    id: 'permission',
    accessorFn: (p) => `${p.description} ${p.code}`,
    header: 'Permission',
    cell: ({ row }) => (
      <div className="min-w-52">
        <div className="font-medium">{row.original.description}</div>
        <div className="font-mono text-xs text-muted-foreground">{row.original.code}</div>
      </div>
    ),
  },
  {
    id: 'group',
    header: 'Area',
    cell: ({ row }) => permissionGroupLabel(row.original.group),
  },
  {
    id: 'roles',
    header: 'Default roles that have it',
    cell: ({ row }) => (
      <div className="flex min-w-52 flex-wrap gap-1.5">
        {row.original.roles.map((role) => (
          <Badge key={role} variant="secondary" className="font-normal">
            {role}
          </Badge>
        ))}
      </div>
    ),
  },
]
const PERMISSION_SORTS: SortOption<PermissionInfo>[] = [
  { id: 'code', label: 'Code', value: (p) => p.code },
  { id: 'description', label: 'Description', value: (p) => p.description },
  { id: 'roles', label: 'Number of roles', value: (p) => p.roles.length },
]

function PermissionsTable() {
  const query = usePermissionCatalog()
  const filters = useMemo<TableFilter<PermissionInfo>[]>(() => {
    const rows = query.data ?? []
    const options = (values: string[], label: (value: string) => string) =>
      [...new Set(values)].map((value) => ({ value, label: label(value) }))
    return [
      {
        id: 'group',
        label: 'Area',
        type: 'select',
        icon: Layers,
        options: options(rows.map((p) => p.group), permissionGroupLabel),
        value: (p) => p.group,
      },
      {
        id: 'role',
        label: 'Role',
        type: 'select',
        icon: UserCog,
        options: options(rows.flatMap((p) => p.roles), (role) => role),
        value: (p) => p.roles,
      },
    ]
  }, [query.data])

  return (
    <DataTable
      columns={permissionColumns}
      data={query.data ?? []}
      loading={query.isPending}
      searchColumn="permission"
      searchPlaceholder="Search permissions…"
      filters={filters}
      sorts={PERMISSION_SORTS}
      emptyState={
        query.isError ? (
          <ErrorState
            title="Could not load the permissions"
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        ) : undefined
      }
    />
  )
}
