import type { PlatformUser } from '@/features/platform/interfaces/console'

export const userName = (user: PlatformUser): string =>
  [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email

/** The badge to show: a lock or a deletion says more than the stored status. */
export const userState = (user: PlatformUser) =>
  user.deleted_at || user.status === 'deleted'
    ? ('deleted' as const)
    : user.locked_until
      ? ('locked' as const)
      : user.status

export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
