import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  title: string
  url: string
  icon?: LucideIcon
  /** Match exactly instead of as a path prefix (for sibling-prefix clashes). */
  exact?: boolean
}

export interface NavGroup {
  title: string
  items: NavItem[]
}
