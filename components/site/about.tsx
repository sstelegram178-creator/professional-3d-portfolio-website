import Image from 'next/image'
import { Content } from 'v0-cms/react'
import type { Profile } from './types'

export function About({ profile, body }: { profile: Profile; body: string }) {
  const tools = [
    { label: 'Languages', items: profile.languages },
    { label: 'Audio and Telegram', items: profile.audio },
    { label: 'Servers and data', items: profile.infrastructure },
  ]

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative z-20 grid gap-10 bg-background px-5 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:px-16 lg:py-32"
    >
      <Image
        src={profile.photo}
        alt={profile.photoAlt}
        width={460}
        height={460}
        className="aspect-square w-full max-w-[28.75rem] rounded-2xl object-cover"
      />
      <div>
        <h2 id="about-title" className="display text-[clamp(2.25rem,5vw,5rem)]">
          About me
        </h2>
        <Content
          markdown={body}
          className="mt-6 flex max-w-xl flex-col gap-5 text-pretty text-lg leading-relaxed lg:mt-8 lg:text-xl lg:leading-relaxed"
        />
        <dl className="mt-10 max-w-xl border-t lg:mt-14">
          {tools.map((group) => (
            <div key={group.label} className="grid gap-1 border-b py-4 sm:grid-cols-[12rem_1fr]">
              <dt className="text-muted-foreground">{group.label}</dt>
              <dd className="font-medium leading-relaxed">{group.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
