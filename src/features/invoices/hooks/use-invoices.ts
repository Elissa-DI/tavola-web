import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import {
  invoiceService,
  type InvoiceListFilter,
} from '@/features/invoices/api/invoices.service'
import type {
  CreateInvoiceRequest,
  PayRequest,
  RefundRequest,
  SetChargesRequest,
} from '@/features/invoices/interfaces'

export function useInvoices(filter: InvoiceListFilter = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.invoices.list(filter),
    queryFn: () => invoiceService.list(filter),
    enabled,
  })
}

export function useInvoice(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.invoices.detail(id ?? 'none'),
    queryFn: () => invoiceService.get(id as string),
    enabled: !!id,
  })
}

/** Invalidate both the list family and a single invoice after a mutation. */
function useInvalidateInvoices() {
  const qc = useQueryClient()
  return (id?: string) => {
    // An order carries its bill, and paying one moves the order and its table.
    const { invoices, orders, tables } = queryKeys
    for (const queryKey of [invoices.all, orders.all, orders.allTickets, tables.all]) {
      void qc.invalidateQueries({ queryKey })
    }
    if (id) qc.invalidateQueries({ queryKey: queryKeys.invoices.detail(id) })
  }
}

export function useCreateInvoice() {
  const invalidate = useInvalidateInvoices()
  return useMutation({
    mutationFn: (body: CreateInvoiceRequest) => invoiceService.create(body),
    onSuccess: (inv) => invalidate(inv.id),
  })
}

export function useSetCharges(id: string) {
  const invalidate = useInvalidateInvoices()
  return useMutation({
    mutationFn: (body: SetChargesRequest) => invoiceService.setCharges(id, body),
    onSuccess: () => invalidate(id),
  })
}

export function useVoidInvoice(id: string) {
  const invalidate = useInvalidateInvoices()
  return useMutation({
    mutationFn: () => invoiceService.void(id),
    onSuccess: () => invalidate(id),
  })
}

export function usePayInvoice(id: string) {
  const invalidate = useInvalidateInvoices()
  return useMutation({
    mutationFn: (body: PayRequest) => invoiceService.pay(id, body),
    onSuccess: () => invalidate(id),
  })
}

export function useRefundInvoice(id: string) {
  const invalidate = useInvalidateInvoices()
  return useMutation({
    mutationFn: (body: RefundRequest) => invoiceService.refund(id, body),
    onSuccess: () => invalidate(id),
  })
}

export function useSendReceipt(id: string) {
  return useMutation({
    mutationFn: (email?: string) => invoiceService.sendReceipt(id, email),
  })
}
