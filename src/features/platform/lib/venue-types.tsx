import {
  Beer,
  Building,
  CakeSlice,
  Coffee,
  Hotel,
  IceCreamCone,
  type LucideIcon,
  Martini,
  Music,
  Pizza,
  Sandwich,
  Soup,
  Store,
  Tent,
  Truck,
  Utensils,
  Waves,
  Wine,
} from 'lucide-react'

import { useVenueTypes } from '@/features/platform/hooks/use-console'

/** The icons an admin can give a venue type, by the name stored on it. */
export const VENUE_TYPE_ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  wine: Wine,
  coffee: Coffee,
  store: Store,
  hotel: Hotel,
  beer: Beer,
  martini: Martini,
  pizza: Pizza,
  soup: Soup,
  sandwich: Sandwich,
  'cake-slice': CakeSlice,
  'ice-cream-cone': IceCreamCone,
  music: Music,
  waves: Waves,
  tent: Tent,
  truck: Truck,
  building: Building,
}

export const venueTypeIcon = (icon: string | undefined): LucideIcon =>
  VENUE_TYPE_ICONS[icon ?? ''] ?? Store

/** Name of a type; until the list has loaded, its key made readable. */
export function useVenueTypeName(): (key: string) => string {
  const { data } = useVenueTypes()
  return (key) =>
    data?.find((type) => type.key === key)?.name ??
    key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' ')
}

export function VenueTypeName({ type }: { type: string }) {
  return useVenueTypeName()(type)
}

export function VenueTypeIcon({ type, className }: { type: string; className?: string }) {
  const { data } = useVenueTypes()
  const Icon = venueTypeIcon(data?.find((t) => t.key === type)?.icon)
  return <Icon className={className} aria-hidden />
}
