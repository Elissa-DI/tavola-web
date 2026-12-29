/** When guests pay: before it is prepared, at the end, or whenever they like. */
export type PayTiming = 'first' | 'after' | 'any'

/** GET /venue/settings */
export interface VenueSettings {
  pay_timing: PayTiming
}
