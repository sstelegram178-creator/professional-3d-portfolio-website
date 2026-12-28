'use client'

import dynamic from 'next/dynamic'
import { Component, type ReactNode, useSyncExternalStore } from 'react'

const SceneCanvas = dynamic(() => import('./scene-canvas'), { ssr: false })

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

let webgl: boolean | null = null

function supportsWebGL() {
  if (webgl === null) {
    const context = document.createElement('canvas').getContext('webgl2')
    webgl = context !== null
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return webgl
}

const noSubscription = () => () => {}

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const hasFinePointer = () => window.matchMedia('(pointer: fine)').matches

export function Scene() {
  const supported = useSyncExternalStore(noSubscription, supportsWebGL, () => false)
  const detailed = useSyncExternalStore(noSubscription, hasFinePointer, () => false)
  const reducedMotion = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => false)

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10">
      {supported && (
        <SceneBoundary>
          <SceneCanvas detailed={detailed} reducedMotion={reducedMotion} />
        </SceneBoundary>
      )}
    </div>
  )
}
