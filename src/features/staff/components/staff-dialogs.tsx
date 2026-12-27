import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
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

import { useCreateRole, useCreateStaff, useRoles } from '@/features/staff/hooks/use-staff'
import {
  createRoleSchema,
  inviteStaffSchema,
  type CreateRoleValues,
  type InviteStaffValues,
} from '@/features/staff/schemas/staff.schema'
import { PERMISSION_GROUPS } from '@/features/staff/interfaces'

// ─── Invite staff ─────────────────────────────────────────────────────────
export function InviteStaffDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const create = useCreateStaff()
  const { data: roles } = useRoles()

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
          toast.success('Invite sent — they will get a set-password email')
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
            We email them a secure link to set their own password — you never set one here.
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
                    <Input type="email" placeholder="name@venue.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="first_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="last_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="role_ids"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Roles</FormLabel>
                  <FormDescription>Assign one or more roles (optional).</FormDescription>
                  <div className="space-y-2 rounded-md border border-border p-3">
                    {(roles ?? []).length === 0 && (
                      <p className="text-sm text-muted-foreground">No roles available.</p>
                    )}
                    {(roles ?? []).map((role) => {
                      const checked = field.value.includes(role.id)
                      return (
                        <Label
                          key={role.id}
                          className="flex items-center gap-2 font-normal"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(v) => {
                              if (v) field.onChange([...field.value, role.id])
                              else field.onChange(field.value.filter((r) => r !== role.id))
                            }}
                          />
                          {role.name}
                        </Label>
                      )
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={create.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? 'Inviting…' : 'Send invite'}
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
                    <Textarea rows={2} {...field} />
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
                          return (
                            <Label
                              key={perm.code}
                              className="flex items-start gap-2 font-normal"
                              title={perm.description}
                            >
                              <Checkbox
                                className="mt-0.5"
                                checked={checked}
                                onCheckedChange={(v) => {
                                  if (v) field.onChange([...field.value, perm.code])
                                  else
                                    field.onChange(
                                      field.value.filter((p) => p !== perm.code),
                                    )
                                }}
                              />
                              <span className="text-sm">{perm.code}</span>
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
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={create.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? 'Creating…' : 'Create role'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
