/**
 * Shared marketing copy + structured data for the public surface.
 *
 * Kept in one place so the landing teaser and the full /pricing page read from
 * the same tiers, and the modules section and /about stay in step. Icons are
 * referenced by lucide-react component so pages stay declarative.
 */
import {
  ClipboardList,
  Gift,
  QrCode,
  Receipt,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'

export interface MarketingModule {
  key: string
  name: string
  tagline: string
  description: string
  points: string[]
  icon: LucideIcon
  /** The orders engine is the heart of the system — it gets the large tile. */
  featured?: boolean
}

/** The five surfaces a venue runs its floor from (TAVOLA_V1 §6). */
export const MODULES: MarketingModule[] = [
  {
    key: 'orders',
    name: 'Orders, stations & waiter dispatch',
    tagline: 'The heart of the floor',
    description:
      'One order fans out to the right stations: drinks to the bar, food to the kitchen. Each ticket moves from queued to preparing to ready, and the moment it is ready the least-busy waiter on shift is notified to run it.',
    points: [
      'Dine-in and takeaway orders in one queue',
      'Tickets tracked separately for each station',
      'Hold the drinks to go out with the food',
      'Live alerts that open the right order',
    ],
    icon: ClipboardList,
    featured: true,
  },
  {
    key: 'menu',
    name: 'Menu',
    tagline: 'Always up to date',
    description:
      'Categories, variants, modifiers, allergens and dietary tags, with every dish routed to its station. Change a price or mark a dish unavailable and guests see it on their next scan.',
    points: [],
    icon: UtensilsCrossed,
  },
  {
    key: 'tables',
    name: 'Tables & QR',
    tagline: 'Your floor at a glance',
    description:
      'Lay out zones, tables and rooms and follow each one from free to seated to bill requested. Every table has its own QR code: guests read the menu and call a waiter, with nothing to install.',
    points: [],
    icon: QrCode,
  },
  {
    key: 'invoices',
    name: 'Invoices & payments',
    tagline: 'Close the bill cleanly',
    description:
      'Bill an order with tax, tips and discounts, take full or partial payments without double charges, refund when you must, and email a PDF receipt.',
    points: [],
    icon: Receipt,
  },
  {
    key: 'loyalty',
    name: 'Loyalty & guest lifecycle',
    tagline: 'Turn a first visit into a habit',
    description:
      'Run points, punch cards and spending tiers, publish promotions, remember birthdays, and reach out to guests who have not been back in a while. Rewards are earned automatically when a bill is paid.',
    points: [],
    icon: Gift,
  },
]

export interface HowStep {
  title: string
  description: string
}

/** A genuine sequence — so numbered markers are honest here. */
export const HOW_IT_WORKS: HowStep[] = [
  {
    title: 'Set up your floor',
    description:
      'A platform admin creates your venue and owner account. You add your stations, lay out tables, and build the menu — turning on only the modules you need.',
  },
  {
    title: 'Run service',
    description:
      'Guests scan the table to read the menu and call a waiter. Orders fan out to stations, prep is tracked, and ready plates reach a waiter without anyone chasing the pass.',
  },
  {
    title: 'Get paid and bring them back',
    description:
      'Take payment with no double charges and send the receipt. Loyalty rewards the visit and invites the guest back.',
  },
]

export interface PricingTier {
  key: string
  name: string
  blurb: string
  priceLabel: string
  period: string
  cta: string
  features: string[]
  /** In the package, but not built yet. Shown as "Soon", never as available. */
  soon?: string[]
  featured?: boolean
}

/**
 * Mirrors the seeded packages (tavola-backend internal/domain/entitlement.go,
 * DefaultPackages). There is no public packages endpoint, so change both
 * together.
 */
export const PRICING_TIERS: PricingTier[] = [
  {
    key: 'starter',
    name: 'Starter',
    blurb: 'The floor essentials for a single venue.',
    priceLabel: '$49',
    period: 'per venue / month',
    cta: 'Start with Starter',
    features: [
      'Menu, tables, orders and invoices',
      'QR menu and call-a-waiter',
      'Station routing and waiter dispatch',
      'Partial payments and PDF receipts',
      '2 stations and 5 staff accounts',
    ],
    soon: ['Guest reviews'],
  },
  {
    key: 'pro',
    name: 'Pro',
    blurb: 'For growing venues that want guests to come back.',
    priceLabel: '$99',
    period: 'per venue / month',
    cta: 'Choose Pro',
    featured: true,
    features: [
      'Everything in Starter',
      'Points, punch cards and tiers',
      'Promotions and birthday rewards',
      '6 stations and 25 staff accounts',
    ],
    soon: ['Remote ordering', 'Reservations'],
  },
  {
    key: 'ultimate',
    name: 'Ultimate',
    blurb: 'No limits, and an instance of your own.',
    priceLabel: '$199',
    period: 'per venue / month',
    cta: 'Talk to us',
    features: [
      'Everything in Pro',
      'Unlimited stations and staff accounts',
      'Option of a dedicated, isolated instance',
    ],
    soon: ['AI menu assistant'],
  },
]

export interface Faq {
  question: string
  answer: string
}

export const FAQS: Faq[] = [
  {
    question: 'How do we get started?',
    answer:
      'Venues are set up by our team: we create your venue and email you a link to set your password. You sign in and build your stations, tables and menu from there.',
  },
  {
    question: 'Do we have to use every module?',
    answer:
      'No. Menu, tables, orders and invoices are always on because they run the floor. Everything else in your plan is a switch you turn on or off for your venue whenever you like.',
  },
  {
    question: 'Do guests need to install an app?',
    answer:
      'Never. Guests scan the QR on their table and the live menu opens in their browser. They can call a waiter from the same page.',
  },
  {
    question: 'Is there an AI assistant?',
    answer:
      'It is in development for the Ultimate plan. It will answer guests from your own menu, and everything else in Tavola works without it.',
  },
  {
    question: 'Can we run our own isolated instance?',
    answer:
      'Yes. Most venues run on the shared pool for instant onboarding, but on Ultimate you can run a dedicated, isolated deployment with its own database. It is the same platform, just yours alone.',
  },
  {
    question: 'How does billing work?',
    answer:
      'Billing is per venue on a monthly or annual cycle, arranged with our team. You can see your plan and toggle entitled features from your owner dashboard once you are set up.',
  },
]

/** The product principles, used on the landing page and /about. */
export const PRINCIPLES = [
  {
    title: 'Modular by default',
    description:
      'Core modules are always on; everything else in your plan is a switch you control.',
  },
  {
    title: 'A venue is not always a restaurant',
    description:
      'Bars, cafés and hybrids run on the same floor model, with multiple service stations behind the pass.',
  },
  {
    title: 'AI assists, never gatekeeps',
    description:
      'The assistant we are building answers from your real menu. Nothing on the floor will ever depend on it.',
  },
  {
    title: 'Permission-driven',
    description:
      'Granular roles decide who can touch what, enforced on the server — the floor stays yours to control.',
  },
]

/** Public routes the marketing surface links to (all real routes). */
export type PublicLinkTo =
  | '/'
  | '/about'
  | '/pricing'
  | '/contact'
  | '/privacy'
  | '/terms'
  | '/help'

export interface PublicLink {
  label: string
  to: PublicLinkTo
}

export const FOOTER_LINKS: PublicLink[] = [
  { label: 'About', to: '/about' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Contact', to: '/contact' },
  { label: 'Help', to: '/help' },
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
]

export const NAV_LINKS: PublicLink[] = [
  { label: 'Product', to: '/' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'About', to: '/about' },
  { label: 'Help', to: '/help' },
]
