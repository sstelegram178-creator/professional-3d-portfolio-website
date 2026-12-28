import { ArrowUpRight } from 'lucide-react'
import type { Profile } from './types'

export function Contact({ profile }: { profile: Profile }) {
  const links = [
    { href: profile.github, label: 'GitHub' },
    { href: profile.x, label: 'X' },
    { href: profile.channel, label: 'Updates channel' },
    { href: profile.api, label: 'yukiapi.site' },
  ]

  return (
    <section
      id="contact"
      data-tone="signal"
      data-stage="plane"
      aria-labelledby="contact-title"
      className="flex min-h-svh flex-col justify-end bg-background px-5 pb-8 pt-24 text-foreground lg:justify-center lg:px-16"
    >
      <div className="relative z-20 lg:max-w-[52%]">
        <h2 id="contact-title" className="display text-balance text-[clamp(2.75rem,6.6vw,7rem)]">
          Message me on Telegram
        </h2>
        <p className="mt-5 max-w-md text-pretty text-lg leading-relaxed lg:mt-8 lg:text-xl lg:leading-relaxed">
          {profile.contactNote}
        </p>
        <a
          href={profile.telegram}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex h-14 items-center gap-2.5 rounded-lg bg-secondary px-6 text-lg font-semibold text-secondary-foreground transition-transform duration-150 active:scale-95 lg:mt-8"
        >
          Open @SUDEEPBOTS
          <ArrowUpRight aria-hidden="true" className="size-5" />
        </a>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-1 lg:mt-14">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex py-2 font-semibold underline decoration-2 underline-offset-4 hover:decoration-4"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
