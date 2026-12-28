'use client'

import { Play, Square } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { beat } from '@/lib/beat'
import { cn } from '@/lib/utils'

export function BeatButton({ compact = false, className }: { compact?: boolean; className?: string }) {
  const playing = useSyncExternalStore(beat.subscribe, beat.isPlaying, () => false)
  const Icon = playing ? Square : Play
  const label = playing ? 'Stop the beat' : 'Play a beat'

  return (
    <button
      type="button"
      onClick={beat.toggle}
      className={cn(
        'inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-primary font-semibold text-primary-foreground transition-transform duration-150 active:scale-95',
        compact ? 'size-10' : 'min-w-40 px-4 sm:min-w-44 sm:px-5',
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4 fill-current" />
      <span className={compact ? 'sr-only' : undefined}>{label}</span>
    </button>
  )
}
