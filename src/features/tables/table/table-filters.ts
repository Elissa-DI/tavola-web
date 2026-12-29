import { CircleCheck, CircleSlash, DoorOpen, Square } from 'lucide-react'

import type { SortOption, TableFilter } from '@/components/data-table'
import { TABLE_STATES, type Table } from '../interfaces'
import { STATE_META } from '../lib/table-state'

const NO_ZONE = 'none'

export function tableFilters(tables: Table[]): TableFilter<Table>[] {
  const zones = [...new Set(tables.map((t) => t.zone).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  )
  return [
    {
      id: 'state',
      label: 'State',
      type: 'select',
      options: TABLE_STATES.map((s) => ({
        value: s,
        label: STATE_META[s].label,
        icon: STATE_META[s].icon,
      })),
      value: (t) => t.state,
    },
    {
      id: 'kind',
      label: 'Kind',
      type: 'select',
      options: [
        { value: 'table', label: 'Table', icon: Square },
        { value: 'room', label: 'Private room', icon: DoorOpen },
      ],
      value: (t) => t.kind,
    },
    {
      id: 'zone',
      label: 'Zone',
      type: 'select',
      options: [
        ...zones.map((z) => ({ value: `zone:${z}`, label: z })),
        { value: NO_ZONE, label: 'No zone' },
      ],
      value: (t) => (t.zone ? `zone:${t.zone}` : NO_ZONE),
    },
    { id: 'seats', label: 'Seats', type: 'number', value: (t) => t.seats },
    {
      id: 'active',
      label: 'Active',
      type: 'select',
      options: [
        { value: 'yes', label: 'Active', icon: CircleCheck },
        { value: 'no', label: 'Inactive', icon: CircleSlash },
      ],
      value: (t) => (t.active ? 'yes' : 'no'),
    },
    { id: 'created', label: 'Date added', type: 'date', value: (t) => t.created_at },
  ]
}

export const TABLE_SORTS: SortOption<Table>[] = [
  { id: 'label', label: 'Name', value: (t) => t.label },
  { id: 'zone', label: 'Zone', value: (t) => t.zone },
  { id: 'seats', label: 'Seats', value: (t) => t.seats },
  { id: 'state', label: 'State', value: (t) => TABLE_STATES.indexOf(t.state) },
  { id: 'created', label: 'Date added', value: (t) => t.created_at },
]
