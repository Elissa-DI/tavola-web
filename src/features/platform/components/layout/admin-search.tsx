import { useNavigate } from '@tanstack/react-router'
import { Boxes, Building2, UserRound } from 'lucide-react'
import { useMemo } from 'react'

import {
  GlobalSearch,
  type SearchGroup,
  type SearchResult,
} from '@/components/global-search'
import { useUsers } from '@/features/platform/hooks/use-console'
import { usePackages } from '@/features/platform/hooks/use-platform-packages'
import { usePlatformVenues } from '@/features/platform/hooks/use-platform-venues'
import { userName } from '@/features/platform/lib/users'
import { NAV_GROUPS, OTHER_PAGES } from './nav'

const PER_GROUP = 5

function pick<T>(rows: T[] | undefined, query: string, text: (row: T) => string): T[] {
  const needle = query.toLowerCase()
  return (rows ?? []).filter((row) => text(row).toLowerCase().includes(needle)).slice(0, PER_GROUP)
}

/** Users are searched by the API; venues and packages in their shared lists. */
function useConsoleRecords(query: string): { groups: SearchGroup[]; loading: boolean } {
  const navigate = useNavigate()
  const active = query !== ''
  const venues = usePlatformVenues(active)
  const packages = usePackages(active)
  const users = useUsers(
    new URLSearchParams({ q: query, per_page: String(PER_GROUP) }).toString(),
    active,
  )
  if (!active) return { groups: [], loading: false }

  return {
    loading: [venues, packages, users].some((q) => q.isLoading) || users.isPlaceholderData,
    groups: [
      {
        heading: 'Venues',
        results: pick(venues.data, query, (v) => `${v.name} ${v.slug}`).map((v) => ({
          id: v.id,
          title: v.name,
          subtitle: v.slug,
          icon: Building2,
          onSelect: () =>
            void navigate({ to: '/admin/venues/$venueId', params: { venueId: v.id } }),
        })),
      },
      {
        heading: 'Users',
        // Rows of the previous search are not results of this one.
        results: (users.isPlaceholderData ? [] : (users.data?.rows ?? [])).map((u) => ({
          id: u.id,
          title: userName(u),
          subtitle: `${u.email} · ${u.venue_name}`,
          icon: UserRound,
          onSelect: () =>
            void navigate({ to: '/admin/users/$userId', params: { userId: u.id } }),
        })),
      },
      {
        heading: 'Packages',
        results: pick(packages.data, query, (p) => `${p.name} ${p.key}`).map((p) => ({
          id: p.id,
          title: p.name,
          subtitle: p.key,
          icon: Boxes,
          onSelect: () =>
            void navigate({ to: '/admin/packages/$packageId', params: { packageId: p.id } }),
        })),
      },
    ],
  }
}

export function AdminSearch() {
  const navigate = useNavigate()
  const pages = useMemo<SearchResult[]>(
    () =>
      [...NAV_GROUPS.flatMap((g) => g.items), ...OTHER_PAGES].map((page) => ({
        id: page.to,
        title: page.title,
        icon: page.icon,
        onSelect: () => void navigate({ to: page.to }),
      })),
    [navigate],
  )
  return (
    <GlobalSearch
      placeholder="Search pages, venues, users, packages…"
      pages={pages}
      useRecords={useConsoleRecords}
    />
  )
}
