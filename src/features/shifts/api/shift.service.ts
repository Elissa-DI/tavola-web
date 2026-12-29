import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  AssignRequest,
  CopyWeekResult,
  ExceptionRequest,
  PersonShifts,
  RosterView,
  ShiftAttendance,
  ShiftDayRef,
  ShiftTemplate,
  TemplateRequest,
} from '@/features/shifts/interfaces'

const data = <T>(res: { data: ApiEnvelope<T> }): T => res.data.data as T

export const shiftService = {
  roster: async (week?: string) =>
    data(await authorizedAPI.get<ApiEnvelope<RosterView>>('/shifts/roster', { params: { week } })),
  mine: async () => data(await authorizedAPI.get<ApiEnvelope<PersonShifts>>('/me/shifts')),
  person: async (id: string) =>
    data(await authorizedAPI.get<ApiEnvelope<PersonShifts>>(`/shifts/people/${id}`)),
  attendance: async (from?: string) =>
    data(
      await authorizedAPI.get<ApiEnvelope<{ attendance: ShiftAttendance[] }>>(
        '/shifts/attendance',
        { params: { from } },
      ),
    ).attendance,

  createTemplate: async (body: TemplateRequest) =>
    data(await authorizedAPI.post<ApiEnvelope<ShiftTemplate>>('/shifts/templates', body)),
  updateTemplate: async (id: string, body: TemplateRequest) =>
    data(await authorizedAPI.put<ApiEnvelope<ShiftTemplate>>(`/shifts/templates/${id}`, body)),
  deleteTemplate: async (id: string) => {
    await authorizedAPI.delete(`/shifts/templates/${id}`)
  },

  assign: async (body: AssignRequest) => {
    await authorizedAPI.post('/shifts/assignments', body)
  },
  unassign: async ({ assignment_id, date }: ShiftDayRef) => {
    await authorizedAPI.delete(`/shifts/assignments/${assignment_id}`, { params: { from: date } })
  },
  setException: async (body: ExceptionRequest) => {
    await authorizedAPI.put('/shifts/exceptions', body)
  },
  clearException: async ({ assignment_id, date }: ShiftDayRef) => {
    await authorizedAPI.delete(`/shifts/assignments/${assignment_id}/exception`, {
      params: { date },
    })
  },
  copyWeek: async (from_week: string, to_week: string) =>
    data(
      await authorizedAPI.post<ApiEnvelope<CopyWeekResult>>('/shifts/copy-week', {
        from_week,
        to_week,
      }),
    ),
  saveTimezone: async (timezone: string) => {
    await authorizedAPI.put('/shifts/settings', { timezone })
  },
}
