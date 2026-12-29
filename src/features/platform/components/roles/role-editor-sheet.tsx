import { Save, X } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/features/platform/components/shared/screen-state'
import { usePermissionCatalog } from '@/features/platform/hooks/use-console'
import type { PermissionInfo, RoleUpdate } from '@/features/platform/interfaces/console'
import { permissionGroupLabel } from '@/features/platform/lib/permissions'

interface EditableRole extends RoleUpdate {
  id: string
  name: string
}

interface RoleEditorSheetProps {
  /** null closes the sheet. */
  role: EditableRole | null
  /** Says who is affected and when. */
  note: string
  saving: boolean
  /** Resolves to whether it saved. */
  onSave: (id: string, body: RoleUpdate) => Promise<boolean>
  onClose: () => void
}

/** Description and permissions of a default role or of a venue's role. */
export function RoleEditorSheet({ role, ...props }: RoleEditorSheetProps) {
  return (
    <Sheet open={role !== null} onOpenChange={(open) => !open && props.onClose()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        {role && <Editor key={role.id} role={role} {...props} />}
      </SheetContent>
    </Sheet>
  )
}

function Editor({
  role,
  note,
  saving,
  onSave,
  onClose,
}: Omit<RoleEditorSheetProps, 'role'> & { role: EditableRole }) {
  const catalog = usePermissionCatalog()
  const [description, setDescription] = useState(role.description)
  const [selected, setSelected] = useState(() => new Set(role.permissions))

  const groups = new Map<string, PermissionInfo[]>()
  for (const p of catalog.data ?? []) {
    groups.set(p.group, [...(groups.get(p.group) ?? []), p])
  }
  const set = (codes: string[], on: boolean) =>
    setSelected((current) => {
      const next = new Set(current)
      for (const code of codes) {
        if (on) next.add(code)
        else next.delete(code)
      }
      return next
    })
  const save = async () => {
    if (await onSave(role.id, { description, permissions: [...selected] })) onClose()
  }

  return (
    <>
      <SheetHeader className="border-b px-6 py-5 text-left">
        <SheetTitle className="font-display">{role.name}</SheetTitle>
        <SheetDescription>{note}</SheetDescription>
      </SheetHeader>
      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
        <div className="space-y-2">
          <Label htmlFor="role-description">Description</Label>
          <Input
            id="role-description"
            value={description}
            maxLength={200}
            placeholder="What people with this role do"
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        {catalog.data ? (
          [...groups].map(([group, permissions]) => {
            const codes = permissions.map((p) => p.code)
            const on = codes.filter((code) => selected.has(code)).length
            return (
              <fieldset key={group} className="space-y-1">
                <legend className="sr-only">{permissionGroupLabel(group)}</legend>
                <div className="flex items-center justify-between">
                  <span aria-hidden className="text-sm font-medium">
                    {permissionGroupLabel(group)}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => set(codes, on < codes.length)}
                  >
                    {on < codes.length ? 'Select all' : 'Clear'}
                  </Button>
                </div>
                <div className="divide-y rounded-lg border">
                  {permissions.map((permission) => (
                    <label
                      key={permission.code}
                      className="flex cursor-pointer items-start gap-3 px-3 py-2.5 transition-colors hover:bg-muted/50"
                    >
                      <Checkbox
                        className="mt-0.5"
                        checked={selected.has(permission.code)}
                        onCheckedChange={(checked) => set([permission.code], checked === true)}
                      />
                      <span className="min-w-0">
                        <span className="block text-sm">{permission.description}</span>
                        <span className="block font-mono text-xs text-muted-foreground">
                          {permission.code}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )
          })
        ) : catalog.isError ? (
          <ErrorState
            title="Could not load the permissions"
            error={catalog.error}
            onRetry={() => void catalog.refetch()}
          />
        ) : (
          <div className="space-y-3" role="status" aria-label="Loading permissions">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        )}
      </div>
      <SheetFooter className="flex-row items-center gap-2 border-t px-6 py-4">
        <span className="mr-auto text-sm tabular-nums text-muted-foreground">
          {selected.size} selected
        </span>
        <Button variant="outline" onClick={onClose}>
          <X /> Cancel
        </Button>
        <Button disabled={saving || !catalog.data} onClick={() => void save()}>
          <Save /> {saving ? 'Saving…' : 'Save role'}
        </Button>
      </SheetFooter>
    </>
  )
}
