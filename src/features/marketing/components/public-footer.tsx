import { Link } from '@tanstack/react-router'

import { Logo } from '@/components/brand/logo'
import { FOOTER_LINKS } from '@/features/marketing/content'

/** Public footer: wordmark, one-line positioning, link columns and sign-in. */
export function PublicFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr] md:gap-16">
        <div className="max-w-sm space-y-4">
          <Logo />
          <p className="text-sm leading-relaxed text-muted-foreground">
            One system to run your restaurant or bar — menu, tables, orders,
            stations, invoices and loyalty, modular so you only pay for what you
            switch on.
          </p>
        </div>

        <nav className="flex flex-col gap-3" aria-label="Footer">
          <span className="text-sm font-medium text-foreground">Explore</span>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.to + link.label}>
                <Link
                  to={link.to}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                to="/sign-in"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign in
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-border/70">
        <div className="container flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {year} Tavola. All rights reserved.</p>
          <p>Built for restaurants, bars and everything in between.</p>
        </div>
      </div>
    </footer>
  )
}
