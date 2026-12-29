import { CalendarDays, CircleDot, Clock, Coins, MapPin, ServerCog, Smartphone, Store, User } from 'lucide-react'

import type { SortOption, TableFilter } from '@/components/data-table'
import type { Order, OrderStatus, OrderType, WaiterCall, WaiterCallStatus } from '../interfaces'
import { tableTitle } from '../lib/format'
import { CALL_STATUS_META, ORDER_STATUS_META, ORDER_TYPE_META } from '../lib/status'

/** Choices taken from the rows themselves, so no filter leads to nothing. */
const distinct = (values: (string | undefined | null)[]) =>
  [...new Set(values.filter((v): v is string => !!v))]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((value) => ({ value, label: value }))

const placedBy = (o: Order) => (o.source === 'guest' ? 'Guest (QR code)' : o.created_by_name)

export function orderFilters(orders: Order[]): TableFilter<Order>[] {
  return [
    {
      id: 'status',
      type: 'select',
      label: 'Status',
      icon: CircleDot,
      options: (Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((value) => ({
        value,
        label: ORDER_STATUS_META[value].label,
        icon: ORDER_STATUS_META[value].icon,
      })),
      value: (o) => o.status,
    },
    {
      id: 'type',
      type: 'select',
      label: 'Type',
      icon: Store,
      options: (Object.keys(ORDER_TYPE_META) as OrderType[]).map((value) => ({
        value,
        label: ORDER_TYPE_META[value].label,
        icon: ORDER_TYPE_META[value].icon,
      })),
      value: (o) => o.type,
    },
    {
      id: 'table',
      type: 'select',
      label: 'Table',
      icon: MapPin,
      options: distinct(orders.map((o) => o.table_label)),
      value: (o) => o.table_label,
    },
    {
      id: 'station',
      type: 'select',
      label: 'Station',
      icon: ServerCog,
      options: distinct(orders.flatMap((o) => o.station_names ?? [])),
      value: (o) => o.station_names,
    },
    {
      id: 'placed_by',
      type: 'select',
      label: 'Placed by',
      icon: User,
      options: distinct(orders.map(placedBy)),
      value: placedBy,
    },
    { id: 'total', type: 'money', label: 'Total', icon: Coins, value: (o) => o.subtotal_cents },
    { id: 'date', type: 'date', label: 'Date placed', icon: CalendarDays, value: (o) => o.placed_at },
    { id: 'time', type: 'time', label: 'Time placed', icon: Clock, value: (o) => o.placed_at },
  ]
}

export const ORDER_SORTS: SortOption<Order>[] = [
  { id: 'placed_at', label: 'Time placed', value: (o) => o.placed_at },
  { id: 'total', label: 'Total', value: (o) => o.subtotal_cents },
  { id: 'table', label: 'Table', value: (o) => o.table_label },
  { id: 'guest', label: 'Guest name', value: (o) => o.guest_name },
  { id: 'status', label: 'Status', value: (o) => Object.keys(ORDER_STATUS_META).indexOf(o.status) },
]

export function callFilters(calls: WaiterCall[]): TableFilter<WaiterCall>[] {
  return [
    {
      id: 'status',
      type: 'select',
      label: 'Status',
      icon: CircleDot,
      options: (Object.keys(CALL_STATUS_META) as WaiterCallStatus[]).map((value) => ({
        value,
        label: CALL_STATUS_META[value].label,
        icon: CALL_STATUS_META[value].icon,
      })),
      value: (c) => c.status,
    },
    {
      id: 'table',
      type: 'select',
      label: 'Table',
      icon: MapPin,
      options: distinct(calls.map((c) => tableTitle(c.table_label))),
      value: (c) => tableTitle(c.table_label),
    },
    {
      id: 'waiter',
      type: 'select',
      label: 'Waiter',
      icon: User,
      options: distinct(calls.map((c) => c.waiter_name || 'Nobody yet')),
      value: (c) => c.waiter_name || 'Nobody yet',
    },
    {
      id: 'note',
      type: 'select',
      label: 'Note',
      icon: Smartphone,
      options: [
        { value: 'yes', label: 'With a note' },
        { value: 'no', label: 'Without a note' },
      ],
      value: (c) => (c.note ? 'yes' : 'no'),
    },
    { id: 'date', type: 'date', label: 'Date', icon: CalendarDays, value: (c) => c.created_at },
    { id: 'time', type: 'time', label: 'Time', icon: Clock, value: (c) => c.created_at },
  ]
}

const answeredIn = (c: WaiterCall) =>
  c.resolved_at ? new Date(c.resolved_at).getTime() - new Date(c.created_at).getTime() : undefined

export const CALL_SORTS: SortOption<WaiterCall>[] = [
  { id: 'created_at', label: 'Time of the call', value: (c) => c.created_at },
  { id: 'table', label: 'Table', value: (c) => c.table_label },
  { id: 'answered', label: 'Time to answer', value: answeredIn },
]
