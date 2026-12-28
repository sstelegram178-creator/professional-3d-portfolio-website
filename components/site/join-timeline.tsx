'use client'

import { RotateCcw } from 'lucide-react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef, useState } from 'react'

interface Step {
  label: string
  start: number
  end: number
  row: number
  music?: boolean
}

const PLAYBACK_SECONDS = 4

const USUAL: Step[] = [
  { label: 'Find song', start: 0, end: 34, row: 0 },
  { label: 'Join call', start: 34, end: 66, row: 0 },
  { label: 'Load', start: 66, end: 80, row: 0 },
  { label: 'Music', start: 80, end: 100, row: 0, music: true },
]

const EARLY: Step[] = [
  { label: 'Find song', start: 0, end: 34, row: 0 },
  { label: 'Join call', start: 0, end: 32, row: 1 },
  { label: 'Load', start: 34, end: 48, row: 0 },
  { label: 'Music', start: 48, end: 100, row: 0, music: true },
]

function Track({ title, steps, rows, active }: { title: string; steps: Step[]; rows: number; active: boolean }) {
  const reduced = useReducedMotion()
  return (
    <div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <ol className="relative mt-3" style={{ height: `${rows * 3.25 - 0.25}rem` }}>
        {steps.map((step) => (
          <motion.li
            key={step.label}
            className={`absolute flex h-12 items-center overflow-hidden whitespace-nowrap rounded-md px-2.5 text-sm font-semibold sm:px-4 sm:text-base ${
              step.music ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
            }`}
            style={{ left: `${step.start}%`, width: `calc(${step.end - step.start}% - 3px)`, top: `${step.row * 3.25}rem` }}
            initial={false}
            animate={{ clipPath: active || reduced ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
            transition={
              active && !reduced
                ? {
                    delay: (step.start / 100) * PLAYBACK_SECONDS,
                    duration: ((step.end - step.start) / 100) * PLAYBACK_SECONDS,
                    ease: 'linear',
                  }
                : { duration: 0 }
            }
          >
            {step.label}
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

export function JoinTimeline() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.6, once: true })
  const [rewinding, setRewinding] = useState(false)
  const active = inView && !rewinding

  const replay = () => {
    setRewinding(true)
    setTimeout(() => setRewinding(false), 120)
  }

  return (
    <section
      data-tone="ink"
      data-stage="field"
      aria-labelledby="timeline-title"
      className="bg-background px-5 pb-[26svh] pt-24 text-foreground lg:px-16 lg:pb-[40svh] lg:pt-32"
    >
      <div className="relative z-20 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <div>
          <h2 id="timeline-title" className="display text-balance text-[clamp(2.25rem,5vw,5rem)]">
            Why the music starts sooner
          </h2>
          <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-muted-foreground">
            Most music bots find the song, then join the call, then load it. fastvc and pulsevc join while the search is
            still running, so only the loading is left.
          </p>
        </div>
        <div ref={ref} className="flex flex-col gap-10">
          <Track title="A typical music bot" steps={USUAL} rows={1} active={active} />
          <Track title="With fastvc or pulsevc" steps={EARLY} rows={2} active={active} />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-muted-foreground">Shows the order of steps, not measured times.</p>
            <button
              type="button"
              onClick={replay}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-card px-4 font-semibold text-card-foreground transition-transform duration-150 active:scale-95 motion-reduce:hidden"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Replay
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
