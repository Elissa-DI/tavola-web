import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  Board,
  CreateOrderPayload,
  Order,
  OrderFilter,
  ServeTiming,
  Ticket,
  TicketStatus,
  WaiterCall,
} from '../interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

/**
 * Every orders-engine HTTP call. List endpoints wrap their array
 * (`data.orders` / `data.tickets` / `data.calls`); single-entity endpoints
 * return the entity as `data`.
 */
export const orderService = {
  async create(body: CreateOrderPayload): Promise<Order> {
    const res = await authorizedAPI.post<ApiEnvelope<Order>>('/orders', body)
    return unwrap(res.data)
  },

  async list(filter: OrderFilter = {}): Promise<Order[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ orders: Order[] }>>('/orders', {
      params: filter,
    })
    return unwrap(res.data).orders ?? []
  },

  async get(id: string): Promise<Order> {
    const res = await authorizedAPI.get<ApiEnvelope<Order>>(`/orders/${id}`)
    return unwrap(res.data)
  },

  async cancel(id: string, reason?: string): Promise<Order> {
    const res = await authorizedAPI.post<ApiEnvelope<Order>>(`/orders/${id}/cancel`, {
      reason: reason ?? '',
    })
    return unwrap(res.data)
  },

  /** Sends a pay-first order to the stations before it is paid. */
  async release(id: string): Promise<Order> {
    const res = await authorizedAPI.post<ApiEnvelope<Order>>(`/orders/${id}/release`)
    return unwrap(res.data)
  },

  async listTickets(params: {
    /** Several statuses separated by commas. */
    status?: string
    station_id?: string
  } = {}): Promise<Ticket[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ tickets: Ticket[] }>>('/tickets', {
      params,
    })
    return unwrap(res.data).tickets ?? []
  },

  async setTicketStatus(id: string, status: TicketStatus): Promise<Ticket> {
    const res = await authorizedAPI.patch<ApiEnvelope<Ticket>>(
      `/tickets/${id}/status`,
      { status },
    )
    return unwrap(res.data)
  },

  async myTickets(): Promise<Ticket[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ tickets: Ticket[] }>>('/me/tickets')
    return unwrap(res.data).tickets ?? []
  },

  async board(): Promise<Board> {
    const res = await authorizedAPI.get<ApiEnvelope<Board>>('/me/board')
    const board = unwrap(res.data)
    return { stations: board.stations ?? [], tickets: board.tickets ?? [], all: !!board.all }
  },

  async setTicketStation(id: string, station_id: string): Promise<Ticket> {
    const res = await authorizedAPI.patch<ApiEnvelope<Ticket>>(`/tickets/${id}/station`, {
      station_id,
    })
    return unwrap(res.data)
  },

  async setServeTiming(id: string, timing: ServeTiming): Promise<Ticket> {
    const res = await authorizedAPI.patch<ApiEnvelope<Ticket>>(
      `/tickets/${id}/serve-timing`,
      { timing },
    )
    return unwrap(res.data)
  },

  async listCalls(all = false): Promise<WaiterCall[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ calls: WaiterCall[] }>>('/calls', {
      params: all ? { all: 'true' } : {},
    })
    return unwrap(res.data).calls ?? []
  },

  async acknowledgeCall(id: string): Promise<WaiterCall> {
    const res = await authorizedAPI.post<ApiEnvelope<WaiterCall>>(
      `/calls/${id}/acknowledge`,
      {},
    )
    return unwrap(res.data)
  },

  async resolveCall(id: string): Promise<WaiterCall> {
    const res = await authorizedAPI.post<ApiEnvelope<WaiterCall>>(
      `/calls/${id}/resolve`,
      {},
    )
    return unwrap(res.data)
  },

  async getWaiterAvailability(): Promise<boolean> {
    const res = await authorizedAPI.get<ApiEnvelope<{ available: boolean }>>(
      '/me/waiter-availability',
    )
    return unwrap(res.data).available ?? false
  },

  async setWaiterAvailability(available: boolean): Promise<void> {
    await authorizedAPI.put('/me/waiter-availability', { available })
  },
}
