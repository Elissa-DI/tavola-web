import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { AdminPasswordForm } from './admin-password-form'

/** Opened from the profile and the account menu. Saving ends the session, which closes it. */
export function AdminPasswordDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Change your password</DialogTitle>
          <DialogDescription>
            This signs you out on every device, including this one.
          </DialogDescription>
        </DialogHeader>
        <AdminPasswordForm />
      </DialogContent>
    </Dialog>
  )
}
