import { ArrowDown } from 'lucide-react'
import { BeatButton } from './beat-button'

export function Hero({ name, intro }: { name: string; intro: string }) {
  return (
    <section
      id="top"
      data-stage="speaker"
      className="flex min-h-svh flex-col justify-end bg-background px-5 pb-8 pt-24 lg:justify-center lg:px-16 lg:pb-16"
    >
      <h1 className="display relative z-0 text-[clamp(3.4rem,10.2vw,12rem)]">
        {name.split(' ').map((word, index) => (
          <span key={word} className="-mb-[0.16em] block overflow-hidden pb-[0.2em]">
            <span className="animate-rise block" style={{ animationDelay: `${index * 90 + 80}ms` }}>
              {word}
            </span>
          </span>
        ))}
      </h1>
      <p
        className="animate-settle relative z-0 mt-5 max-w-md text-pretty text-lg leading-relaxed lg:mt-8 lg:text-xl lg:leading-relaxed"
        style={{ animationDelay: '420ms' }}
      >
        {intro}
      </p>
      <div
        className="animate-settle relative z-20 mt-6 flex flex-wrap items-center gap-2 sm:gap-3 lg:mt-8"
        style={{ animationDelay: '520ms' }}
      >
        <BeatButton />
        <a
          href="#projects"
          className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-secondary px-4 sm:px-5 font-semibold text-secondary-foreground transition-transform duration-150 active:scale-95"
        >
          See the projects
          <ArrowDown aria-hidden="true" className="size-4" />
        </a>
      </div>
    </section>
  )
}
