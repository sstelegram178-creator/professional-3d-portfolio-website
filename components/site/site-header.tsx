import { BeatButton } from './beat-button'

const LINKS = [
  { href: '#projects', label: 'Projects', className: 'hidden sm:inline-flex' },
  { href: '#about', label: 'About', className: 'hidden sm:inline-flex' },
  { href: '#contact', label: 'Contact', className: 'inline-flex' },
]

export function SiteHeader() {
  return (
    <header className="fixed inset-x-3 top-3 z-30 flex items-center justify-between gap-3 rounded-xl bg-card p-1.5 pl-4 text-card-foreground shadow-sm lg:inset-x-6 lg:top-5">
      <a href="#top" className="font-stretch-expanded py-2 text-sm font-extrabold tracking-tight">
        SUDEEPBOTS
      </a>
      <nav aria-label="Main" className="flex items-center gap-1">
        {LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className={`${link.className} h-10 items-center rounded-lg px-3.5 text-sm font-medium transition-colors hover:bg-muted`}
          >
            {link.label}
          </a>
        ))}
        <BeatButton compact className="ml-1" />
      </nav>
    </header>
  )
}
