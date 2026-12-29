import { Lock, Pencil } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { RoleEditorSheet } from '@/features/platform/components/roles/role-editor-sheet'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import { useUpdateVenueRole, useVenueRoles } from '@/features/platform/hooks/use-console'
import type { VenueRole } from '@/features/platform/interfaces/console'
import { plural } from '@/features/platform/lib/format'
import { PERMISSIONS_APPLY_NOTE } from '@/features/platform/lib/permissions'
import { run } from '@/features/platform/lib/run'

export function VenueRolesCard({ venueId }: { venueId: string }) {
  const query = useVenueRoles(venueId)
  const update = useUpdateVenueRole(venueId)
  const [editing, setEditing] = useState<VenueRole | null>(null)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Roles</CardTitle>
        <CardDescription>What each role may do in this venue.</CardDescription>
      </CardHeader>
      <CardContent>
        {query.data ? (
          <ul className="divide-y">
            {query.data.map((role) => (
              <li key={role.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    {role.name}
                    {!role.is_system && (
                      <Badge variant="secondary" className="font-normal">
                        Custom
                      </Badge>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {plural(role.permissions.length, 'permission')},{' '}
                    {plural(role.members, 'person', 'people')}
                  </p>
                </div>
                {role.is_system && role.name === 'Owner' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Lock className="h-3.5 w-3.5" aria-hidden /> Always everything
                  </span>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Edit the ${role.name} role`}
                    onClick={() => setEditing(role)}
                  >
                    <Pencil /> Edit
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : query.isError ? (
          <ErrorState
            title="Could not load the roles"
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <div className="space-y-3" role="status" aria-label="Loading roles">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        )}
      </CardContent>
      <RoleEditorSheet
        role={editing}
        note={`Only for this venue. ${PERMISSIONS_APPLY_NOTE}`}
        saving={update.isPending}
        onSave={(id, body) =>
          run(update.mutateAsync({ id, body }), 'Role saved', 'Could not save the role')
        }
        onClose={() => setEditing(null)}
      />
    </Card>
  )
}
