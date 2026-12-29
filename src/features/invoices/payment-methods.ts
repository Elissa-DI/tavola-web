import { Banknote, CreditCard, Landmark, type LucideIcon, Smartphone, Wallet } from 'lucide-react'

import type { PaymentMethod } from '@/features/invoices/interfaces'

export const METHOD_META: Record<PaymentMethod, { label: string; icon: LucideIcon }> = {
  cash: { label: 'Cash', icon: Banknote },
  card: { label: 'Card', icon: CreditCard },
  mobile_money: { label: 'Mobile money', icon: Smartphone },
  bank_transfer: { label: 'Bank transfer', icon: Landmark },
  other: { label: 'Other', icon: Wallet },
}
