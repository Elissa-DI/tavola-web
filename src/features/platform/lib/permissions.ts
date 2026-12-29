/** "menu" → "Menu": the part of a permission code before the dot. */
export const permissionGroupLabel = (group: string): string =>
  group === 'users' ? 'Staff' : group.charAt(0).toUpperCase() + group.slice(1).replace(/_/g, ' ')

export const PERMISSIONS_APPLY_NOTE =
  'People with this role get the change on their next action, without signing in again.'
