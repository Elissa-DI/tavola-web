import { useEffect } from 'react'
import { Plus, Send } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { getApiErrorMessage } from '@/lib/api-error'
import { usePermissions } from '@/store/store.hooks'
import { cn } from '@/lib/utils'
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
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

import { useCreateRole, useCreateStaff } from '@/features/staff/hooks/use-staff'
import {
  createRoleSchema,
  inviteStaffSchema,
  type CreateRoleValues,
  type InviteStaffValues,
} from '@/features/staff/schemas/staff.schema'
import { PERMISSION_GROUPS } from '@/features/staff/interfaces'
import { NameFields } from '@/features/staff/components/name-fields'
import { RolePicker } from '@/features/staff/components/role-picker'

// ─── Invite staff ─────────────────────────────────────────────────────────
export function InviteStaffDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const create = useCreateStaff()

  const form = useForm<InviteStaffValues>({
    resolver: zodResolver(inviteStaffSchema),
    defaultValues: { email: '', first_name: '', last_name: '', role_ids: [] },
  })

  useEffect(() => {
    if (open) form.reset({ email: '', first_name: '', last_name: '', role_ids: [] })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const onSubmit = (values: InviteStaffValues) => {
    create.mutate(
      {
        email: values.email,
        first_name: values.first_name || undefined,
        last_name: values.last_name || undefined,
        role_ids: values.role_ids.length ? values.role_ids : undefined,
      },
      {
        onSuccess: () => {
          toast.success(`Invitation sent to ${values.email}`)
          onOpenChange(false)
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not invite this user')),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Invite staff</DialogTitle>
          <DialogDescription>
            We email them a secure link to choose their own password.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="e.g. amina@yourvenue.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <NameFields control={form.control} />
            <FormField
              control={form.control}
              name="role_ids"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Roles</FormLabel>
                  <FormDescription>
                    Roles decide what this person can see and do. You can change them later.
                  </FormDescription>
                  <RolePicker value={field.value} onChange={field.onChange} />
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={create.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={create.isPending}>
                <Send className="h-4 w-4" />
                {create.isPending ? 'Sending…' : 'Send invitation'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Create role ────────────────────────────────────────────────────────────
export function CreateRoleDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const create = useCreateRole()
  const mine = usePermissions()

  const form = useForm<CreateRoleValues>({
    resolver: zodResolver(createRoleSchema),
    defaultValues: { name: '', description: '', permissions: [] },
  })

  useEffect(() => {
    if (open) form.reset({ name: '', description: '', permissions: [] })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const onSubmit = (values: CreateRoleValues) => {
    create.mutate(
      {
        name: values.name,
        description: values.description || undefined,
        permissions: values.permissions,
      },
      {
        onSuccess: () => {
          toast.success('Role created')
          onOpenChange(false)
        },
        onError: (err) => toast.error(getApiErrorMessage(err, 'Could not create this role')),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create role</DialogTitle>
          <DialogDescription>
            Name the role and pick the permissions it grants.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Shift lead" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea rows={2} placeholder="e.g. Runs the floor and settles bills" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="permissions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Permissions</FormLabel>
                  <div className="grid max-h-72 grid-cols-1 gap-4 overflow-y-auto rounded-md border border-border p-3 sm:grid-cols-2">
                    {PERMISSION_GROUPS.map((group) => (
                      <div key={group.resource} className="space-y-1.5">
                        <p className="text-xs font-semibold uppercase text-muted-foreground">
                          {group.label}
                        </p>
                        {group.permissions.map((perm) => {
                          const checked = field.value.includes(perm.code)
                          // Nobody can hand out what they don't hold themselves.
                          const locked = !mine.includes(perm.code)
                          return (
                            <Label
                              key={perm.code}
                              className={cn(
                                'flex items-start gap-2 font-normal',
                                locked && 'opacity-50',
                              )}
                              title={locked ? 'You do not have this permission yourself' : perm.code}
                            >
                              <Checkbox
                                className="mt-0.5"
                                checked={checked}
                                disabled={locked}
                                onCheckedChange={(v) => {
                                  if (v) field.onChange([...field.value, perm.code])
                                  else
                                    field.onChange(
                                      field.value.filter((p) => p !== perm.code),
                                    )
                                }}
                              />
                              <span className="text-sm">{perm.description}</span>
                            </Label>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={create.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={create.isPending}>
                <Plus className="h-4 w-4" />
                {create.isPending ? 'Creating…' : 'Create role'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
