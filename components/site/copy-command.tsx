'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const Icon = copied ? Check : Copy

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-12 cursor-pointer items-center gap-3 rounded-lg bg-secondary px-4 font-mono text-sm text-secondary-foreground transition-transform duration-150 active:scale-[0.98]"
    >
      {command}
      <Icon aria-hidden="true" className="size-4 text-primary" />
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied' : 'Copy'}
      </span>
    </button>
  )
}
