import { useFeatureSwitch } from '@/features/subscription/hooks/use-feature-switch'

export const useShiftManagement = () =>
  useFeatureSwitch({
    feature: 'shifts',
    name: 'shift management',
    on: 'You can plan the week, and people on the roster go on and off shift by themselves. Any roster you made before starts working again.',
    off: 'Nobody goes on or off shift by themselves any more. Anyone on shift now stays on until they use their own on shift switch. Your shifts and roster are kept for when you turn it back on.',
  })
