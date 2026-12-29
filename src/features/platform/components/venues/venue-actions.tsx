import { useNavigate } from '@tanstack/react-router'
import { History, Pencil, Trash2, Users } from 'lucide-react'
import { useState } from 'react'

import { ActionsMenu } from '@/features/platform/components/shared/actions-menu'
import type { PlatformVenue } from '@/features/platform/interfaces'
import { DeleteVenueDialog } from './delete-venue-dialog'
import { EditVenueDialog } from './edit-venue-dialog'

interface VenueActionsProps {
  venue: PlatformVenue
  compact?: boolean
  onDeleted?: () => void
}

/** Edit, delete, and the way to the venue's users and audits. */
export function VenueActions({ venue, compact, onDeleted }: VenueActionsProps) {
  const navigate = useNavigate()
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const search = { venue: venue.id }
  const onOpenChange = (open: boolean) => !open && setDialog(null)

  return (
    <>
      <ActionsMenu
        label={`Actions for ${venue.name}`}
        compact={compact}
        actions={[
          { label: 'Edit venue', icon: Pencil, onSelect: () => setDialog('edit') },
          {
            label: 'See its users',
            icon: Users,
            onSelect: () => void navigate({ to: '/admin/users', search }),
          },
          {
            label: 'See its audits',
            icon: History,
            onSelect: () => void navigate({ to: '/admin/audits', search }),
          },
          {
            label: 'Delete venue',
            icon: Trash2,
            destructive: true,
            onSelect: () => setDialog('delete'),
          },
        ]}
      />
      <EditVenueDialog venue={venue} open={dialog === 'edit'} onOpenChange={onOpenChange} />
      <DeleteVenueDialog
        venue={venue}
        open={dialog === 'delete'}
        onOpenChange={onOpenChange}
        onDeleted={onDeleted}
      />
    </>
  )
}
