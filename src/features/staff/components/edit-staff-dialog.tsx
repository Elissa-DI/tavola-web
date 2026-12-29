import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { NameFields } from '@/features/staff/components/name-fields'
import { RolePicker } from '@/features/staff/components/role-picker'
import { useUpdateStaff } from '@/features/staff/hooks/use-staff'
import type { Staff } from '@/features/staff/interfaces'
import { nameOf } from '@/features/staff/lib/staff'
import { editStaffSchema, type EditStaffValues } from '@/features/staff/schemas/staff.schema'

const valuesOf = (s: Staff | null): EditStaffValues => ({
  first_name: s?.first_name ?? '',
  last_name: s?.last_name ?? '',
  role_ids: s?.roles.map((r) => r.id) ?? [],
})

const sameRoles = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join()

export function EditStaffDialog({
  staff,
  onClose,
  isMe,
}: {
  /** null keeps the dialog closed. */
  staff: Staff | null
  onClose: () => void
  isMe: boolean
}) {
  const update = useUpdateStaff()
  const form = useForm<EditStaffValues>({
    resolver: zodResolver(editStaffSchema),
    defaultValues: valuesOf(null),
  })
  const { reset } = form
  useEffect(() => {
    if (staff) reset(valuesOf(staff))
  }, [staff, reset])

  const onSubmit = (v: EditStaffValues) => {
    if (!staff) return
    const rolesChanged = !sameRoles(v.role_ids, valuesOf(staff).role_ids)
    update.mutate(
      {
        id: staff.id,
        body: {
          first_name: v.first_name,
          last_name: v.last_name,
          role_ids: rolesChanged ? v.role_ids : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success(
            rolesChanged ? 'Saved. Their new access applies right away' : 'Changes saved',
          )
          onClose()
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not save these changes')),
      },
    )
  }

  return (
    <Dialog open={staff !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {staff ? nameOf(staff) : 'staff'}</DialogTitle>
          <DialogDescription>{staff?.email}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <NameFields control={form.control} />
            <FormField
              control={form.control}
              name="role_ids"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Roles</FormLabel>
                  {isMe ? (
                    <p className="text-sm text-muted-foreground">
                      You cannot change your own roles. Ask another manager or owner.
                    </p>
                  ) : (
                    <>
                      <FormDescription>Roles decide what this person can see and do.</FormDescription>
                      <RolePicker value={field.value} onChange={field.onChange} current={staff?.roles} />
                    </>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={update.isPending}>
                <Save className="h-4 w-4" />
                {update.isPending ? 'Saving…' : 'Save changes'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
