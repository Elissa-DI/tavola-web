import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { statusOf } from '@/lib/api-error'
import { queryKeys } from '@/lib/query-keys'
import { shiftService } from '@/features/shifts/api/shift.service'
import type { TemplateRequest } from '@/features/shifts/interfaces'

/** Shifts start and end on the minute, so what is shown follows along. */
const EVERY_MINUTE = 60_000

/** 402 and 403 are answers, not failures worth repeating. */
const retry = (count: number, error: unknown) =>
  ![402, 403, 404].includes(statusOf(error) ?? 0) && count < 2

export function useRoster(week?: string) {
  return useQuery({
    queryKey: queryKeys.shifts.roster(week),
    queryFn: () => shiftService.roster(week),
    refetchInterval: EVERY_MINUTE,
    placeholderData: keepPreviousData,
    retry,
  })
}

export function useMyShifts() {
  return useQuery({
    queryKey: queryKeys.shifts.mine,
    queryFn: shiftService.mine,
    refetchInterval: EVERY_MINUTE,
  })
}

/** Whether this venue uses shifts at all. Read once, for the navigation. */
export function useShiftsEnabled(enabled: boolean): boolean {
  const { data } = useQuery({
    queryKey: queryKeys.shifts.mine,
    queryFn: shiftService.mine,
    select: (mine) => mine.enabled,
    staleTime: 5 * EVERY_MINUTE,
    enabled,
    retry,
  })
  return data ?? false
}

export function usePersonShifts(id: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.shifts.person(id),
    queryFn: () => shiftService.person(id),
    enabled,
    retry,
  })
}

export function useAttendance(from: string) {
  return useQuery({
    queryKey: [...queryKeys.shifts.attendance, from],
    queryFn: () => shiftService.attendance(from),
  })
}

/** Every edit can change the roster, who is on shift and the staff list. */
function useShiftMutation<V, R>(mutationFn: (v: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.shifts.all })
      void qc.invalidateQueries({ queryKey: queryKeys.staff.everyone })
      void qc.invalidateQueries({ queryKey: queryKeys.orders.availability })
    },
  })
}

export const useSaveTemplate = () =>
  useShiftMutation(({ id, body }: { id?: string; body: TemplateRequest }) =>
    id ? shiftService.updateTemplate(id, body) : shiftService.createTemplate(body),
  )
export const useDeleteTemplate = () => useShiftMutation(shiftService.deleteTemplate)
export const useAssign = () => useShiftMutation(shiftService.assign)
export const useUnassign = () => useShiftMutation(shiftService.unassign)
export const useSetException = () => useShiftMutation(shiftService.setException)
export const useClearException = () => useShiftMutation(shiftService.clearException)
export const useCopyWeek = () =>
  useShiftMutation(({ from, to }: { from: string; to: string }) => shiftService.copyWeek(from, to))
export const useSaveTimezone = () => useShiftMutation(shiftService.saveTimezone)
