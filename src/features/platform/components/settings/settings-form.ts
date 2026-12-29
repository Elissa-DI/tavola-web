import type { SettingsView } from '@/features/platform/interfaces/console'
import type { SettingsValues } from '@/features/platform/schemas/console.schema'

/** Only what an admin has set; a default shows as the field's placeholder. */
export function toForm({ values, overridden }: SettingsView): SettingsValues {
  const text = (key: keyof SettingsValues) =>
    overridden.includes(key) ? String(values[key]) : ''
  return {
    brand_name: text('brand_name'),
    brand_tagline: text('brand_tagline'),
    brand_website: text('brand_website'),
    support_email: text('support_email'),
    lockout_threshold: text('lockout_threshold'),
    lockout_minutes: text('lockout_minutes'),
    maintenance_message: text('maintenance_message'),
  }
}

/** The API replaces every setting at once; blank numbers mean the default. */
export const toBody = (values: SettingsValues) => ({
  ...values,
  lockout_threshold: Number(values.lockout_threshold),
  lockout_minutes: Number(values.lockout_minutes),
})
