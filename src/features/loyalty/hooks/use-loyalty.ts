import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'
import { loyaltyService } from '@/features/loyalty/api/loyalty.service'
import type {
  GuestPayload,
  LifecycleSettings,
  ProgramPayload,
  PromotionPayload,
} from '@/features/loyalty/interfaces'

// ── programs ──────────────────────────────────────────────────────────────
export function usePrograms(enabled = true) {
  return useQuery({
    queryKey: queryKeys.loyalty.programs,
    queryFn: () => loyaltyService.listPrograms(),
    enabled,
    retry: false,
  })
}

export function useProgram(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: queryKeys.loyalty.program(id ?? 'none'),
    queryFn: () => loyaltyService.getProgram(id as string),
    enabled: enabled && !!id,
  })
}

export function useCreateProgram() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ProgramPayload) => loyaltyService.createProgram(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.loyalty.programs }),
  })
}

export function useUpdateProgram() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ProgramPayload }) =>
      loyaltyService.updateProgram(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.loyalty.programs }),
  })
}

export function useSetProgramActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      loyaltyService.setProgramActive(id, active),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.loyalty.programs }),
  })
}

export function useDeleteProgram() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => loyaltyService.deleteProgram(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.loyalty.programs }),
  })
}

// ── promotions ──────────────────────────────────────────────────────────────
export function usePromotions(enabled = true) {
  return useQuery({
    queryKey: queryKeys.loyalty.promotions,
    queryFn: () => loyaltyService.listPromotions(),
    enabled,
    retry: false,
  })
}

export function useCreatePromotion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: PromotionPayload) => loyaltyService.createPromotion(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.loyalty.promotions }),
  })
}

export function useUpdatePromotion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PromotionPayload }) =>
      loyaltyService.updatePromotion(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.loyalty.promotions }),
  })
}

export function useDeletePromotion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => loyaltyService.deletePromotion(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.loyalty.promotions }),
  })
}

// ── apply discounts to an invoice ───────────────────────────────────────────
function useInvalidateAfterDiscount() {
  const qc = useQueryClient()
  return (invoiceId: string) => {
    qc.invalidateQueries({ queryKey: queryKeys.invoices.all })
    qc.invalidateQueries({ queryKey: queryKeys.invoices.detail(invoiceId) })
    qc.invalidateQueries({ queryKey: queryKeys.loyalty.promotions })
  }
}

export function useApplyPromotion() {
  const invalidate = useInvalidateAfterDiscount()
  return useMutation({
    mutationFn: ({
      invoiceId,
      code,
      guestId,
    }: {
      invoiceId: string
      code: string
      guestId?: string
    }) => loyaltyService.applyPromotion(invoiceId, code, guestId),
    onSuccess: (_d, v) => invalidate(v.invoiceId),
  })
}

export function useAutoDiscount() {
  const invalidate = useInvalidateAfterDiscount()
  return useMutation({
    mutationFn: ({ invoiceId, guestId }: { invoiceId: string; guestId?: string }) =>
      loyaltyService.autoDiscount(invoiceId, guestId),
    onSuccess: (_d, v) => invalidate(v.invoiceId),
  })
}

// ── guests ──────────────────────────────────────────────────────────────────
export function useGuests(stage?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.loyalty.guests({ stage: stage ?? '' }),
    queryFn: () => loyaltyService.listGuests(stage),
    enabled,
    retry: false,
  })
}

export function useGuest(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.loyalty.guest(id ?? 'none'),
    queryFn: () => loyaltyService.getGuest(id as string),
    enabled: !!id,
  })
}

export function useGuestRewards(id: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.loyalty.guest(id ?? 'none'), 'rewards'],
    queryFn: () => loyaltyService.guestRewards(id as string),
    enabled: !!id,
  })
}

function useInvalidateGuests() {
  const qc = useQueryClient()
  return (id?: string) => {
    qc.invalidateQueries({ queryKey: ['loyalty', 'guests'] })
    if (id) qc.invalidateQueries({ queryKey: queryKeys.loyalty.guest(id) })
  }
}

export function useCreateGuest() {
  const invalidate = useInvalidateGuests()
  return useMutation({
    mutationFn: (body: GuestPayload) => loyaltyService.createGuest(body),
    onSuccess: () => invalidate(),
  })
}

export function useUpdateGuest() {
  const invalidate = useInvalidateGuests()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: GuestPayload }) =>
      loyaltyService.updateGuest(id, body),
    onSuccess: (_d, v) => invalidate(v.id),
  })
}

export function useDeleteGuest() {
  const invalidate = useInvalidateGuests()
  return useMutation({
    mutationFn: (id: string) => loyaltyService.deleteGuest(id),
    onSuccess: () => invalidate(),
  })
}

export function useRedeemPoints() {
  const invalidate = useInvalidateGuests()
  return useMutation({
    mutationFn: ({ id, programId }: { id: string; programId: string }) =>
      loyaltyService.redeem(id, programId),
    onSuccess: (_d, v) => invalidate(v.id),
  })
}

// ── settings ──────────────────────────────────────────────────────────────
export function useLoyaltySettings(enabled = true) {
  return useQuery({
    queryKey: queryKeys.loyalty.settings,
    queryFn: () => loyaltyService.getSettings(),
    enabled,
    retry: false,
  })
}

export function useSaveLoyaltySettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: LifecycleSettings) => loyaltyService.saveSettings(body),
    onSuccess: (data) => qc.setQueryData(queryKeys.loyalty.settings, data),
  })
}
