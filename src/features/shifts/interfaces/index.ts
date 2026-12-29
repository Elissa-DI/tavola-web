/**
 * Shift contracts, mirrored from the Go backend (tavola-backend
 * internal/domain/shift.go and internal/service/shift_service.go).
 * Dates are venue calendar days (YYYY-MM-DD); weekdays are 1 (Monday) to 7.
 */

export const SHIFT_COLORS = ['emerald', 'sky', 'amber', 'rose', 'violet', 'slate'] as const
export type ShiftColor = (typeof SHIFT_COLORS)[number]

export interface ShiftTemplate {
  id: string
  name: string
  /** Minutes after midnight. An end before the start means the next morning. */
  start_minute: number
  end_minute: number
  color: ShiftColor
  days: number[]
  break_minutes: number
  min_staff: number
  takes_orders: boolean
  created_at: string
}

export interface ShiftAssignment {
  id: string
  user_id: string
  template_id: string
  days: number[]
  start_date: string
  end_date: string | null
}

/** One person working one shift on one day. `date` is the day it starts. */
export interface ShiftOccurrence {
  assignment_id: string
  template_id: string
  shift_name: string
  color: ShiftColor
  user_id: string
  /** Set when somebody else normally works this shift. */
  original_user_id?: string
  exception_id?: string
  date: string
  start_at: string
  end_at: string
  break_minutes: number
  takes_orders: boolean
  one_off: boolean
}

export interface DayOff {
  id: string
  assignment_id: string
  template_id: string
  user_id: string
  date: string
  note: string
}

export interface CoverageGap {
  template_id: string
  date: string
  needed: number
  assigned: number
}

export interface ShiftPerson {
  id: string
  first_name: string
  last_name: string
  email: string
  status: string
  roles: string[]
  takes_orders: boolean
  available: boolean
}

export interface RosterView {
  enabled: boolean
  timezone: string
  now: string
  today: string
  week_start: string
  templates: ShiftTemplate[]
  people: ShiftPerson[]
  assignments: ShiftAssignment[]
  occurrences: ShiftOccurrence[]
  days_off: DayOff[]
  gaps: CoverageGap[]
  on_now: ShiftOccurrence[]
  next_up: ShiftOccurrence[]
}

export interface ShiftAttendance {
  id: string
  user_id: string
  user_name?: string
  template_id: string
  shift_name: string
  date: string
  scheduled_start: string
  scheduled_end: string
  break_minutes: number
  clocked_in_at: string
  clocked_out_at: string | null
  close_reason: '' | 'ended' | 'left_early' | 'removed'
}

export interface PersonShifts {
  enabled: boolean
  timezone: string
  now: string
  today: string
  on_now: ShiftOccurrence | null
  next: ShiftOccurrence | null
  upcoming: ShiftOccurrence[]
  worked: ShiftAttendance[]
}

export interface TemplateRequest {
  name: string
  start_minute: number
  end_minute: number
  color: ShiftColor
  days: number[]
  break_minutes: number
  min_staff: number
  takes_orders: boolean
}

export interface AssignRequest {
  user_ids: string[]
  template_id: string
  /** Either single dates, or weekdays from start_date on. */
  dates?: string[]
  days?: number[]
  start_date?: string
  end_date?: string
}

export interface ShiftDayRef {
  assignment_id: string
  date: string
}

export interface ExceptionRequest extends ShiftDayRef {
  kind: 'off' | 'swap'
  user_id?: string
  note?: string
  in_return?: ShiftDayRef
}

export interface CopyWeekResult {
  created: number
  skipped: { user_id: string; template_id: string; date: string; reason: string }[]
}
