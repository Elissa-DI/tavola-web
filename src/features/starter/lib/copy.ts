import type { StarterKind } from '../interfaces'

interface StarterCopy {
  one: string
  many: string
  /** Tooltip: what the button does. */
  does: string
  /** Dialog: what happens after confirming. */
  effects: string[]
  placeholder: string
}

export const STARTER_COPY: Record<StarterKind, StarterCopy> = {
  menu_categories: {
    one: 'category',
    many: 'categories',
    does: 'Adds a set of menu categories that suits your type of venue.',
    effects: [
      'The categories you keep are added to your menu, ready for your dishes.',
      'You can rename, reorder or delete them at any time.',
    ],
    placeholder: 'e.g. Starters',
  },
  stations: {
    one: 'station',
    many: 'stations',
    does: 'Adds a kitchen and a bar, so orders have somewhere to go.',
    effects: [
      'Food tickets go to the kitchen and drink tickets to the bar.',
      'Choose the station of each dish on the Menu page.',
    ],
    placeholder: 'e.g. Main Kitchen',
  },
  tables: {
    one: 'space',
    many: 'spaces',
    does: 'Adds a few tables and a room to start your floor plan.',
    effects: [
      'Each space gets its own QR code for guests to scan.',
      'You can change names, seats and zones at any time.',
    ],
    placeholder: 'e.g. Table 1',
  },
}
