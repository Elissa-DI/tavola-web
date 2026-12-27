/**
 * Re-points the sidebar tokens so the console reads as its own place: an
 * emerald frame in light mode and a lifted one in dark. It goes on the layout
 * root and again inside the sidebar, because the mobile sidebar is rendered in
 * a portal outside that root.
 */
export const CONSOLE_SIDEBAR_THEME = [
  '[--sidebar-background:var(--primary)]',
  '[--sidebar-foreground:var(--primary-foreground)]',
  '[--sidebar-accent:var(--champagne)_/_0.16]',
  '[--sidebar-accent-foreground:var(--primary-foreground)]',
  '[--sidebar-border:var(--champagne)_/_0.2]',
  '[--sidebar-ring:var(--champagne)]',
  'dark:[--sidebar-background:var(--muted)]',
  'dark:[--sidebar-foreground:var(--foreground)]',
  'dark:[--sidebar-accent-foreground:var(--foreground)]',
].join(' ')
