import { useFeatureSwitch } from '@/features/subscription/hooks/use-feature-switch'

export const useLoyaltySwitch = () =>
  useFeatureSwitch({
    feature: 'loyalty',
    name: 'loyalty',
    on: 'Guests earn points when they pay, and your active promotions count again. Anything you set up before is still here.',
    off: 'Guests stop earning points, and points and promotions cannot be used. Your programs, promotions, guests and their points are kept for when you turn it back on.',
  })
