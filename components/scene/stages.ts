import type { Shape } from './formations'

export type StageName = Shape | 'rest'

export interface Pose {
  x: number
  y: number
  rx: number
  ry: number
  rz: number
  scale: number
}

export const stageShape = (stage: StageName): Shape => (stage === 'rest' ? 'field' : stage)

const TURN: Record<StageName, [number, number, number]> = {
  speaker: [0.16, -0.52, 0],
  memory: [0.42, -0.5, 0],
  helix: [0.12, 0, -0.42],
  lanes: [0.86, -0.62, 0.12],
  ring: [0.85, 0, -0.42],
  rest: [0.3, 0, 0],
  field: [0.3, 0, 0],
  plane: [0.62, -0.72, 0.3],
}

const FIT: Record<StageName, number> = {
  speaker: 0.92,
  memory: 1.12,
  helix: 0.88,
  lanes: 0.78,
  ring: 0.98,
  rest: 1,
  field: 1,
  plane: 0.96,
}

export function poseFor(stage: StageName, wide: boolean, width: number, height: number): Pose {
  const [rx, ry, rz] = TURN[stage]
  if (stage === 'field' || stage === 'rest') {
    return { x: 0, y: -height * (stage === 'rest' ? 1.4 : wide ? 0.49 : 0.61), rx, ry, rz, scale: 1 }
  }
  const fit = FIT[stage]
  if (wide) {
    const x = width * (stage === 'speaker' ? 0.238 : stage === 'plane' ? 0.205 : 0.225)
    return { x, y: -height * 0.035, rx, ry, rz, scale: fit * Math.min(1.02, width / 12.6) }
  }
  const base = Math.min(0.6, width / 6.4)
  if (stage === 'speaker' || stage === 'plane') {
    return { x: 0, y: height * 0.19, rx, ry, rz, scale: fit * base }
  }
  const lying = stage === 'helix'
  return { x: 0, y: height * 0.25, rx, ry, rz: lying ? -1.2 : rz, scale: fit * base * (lying ? 0.98 : 0.9) }
}

interface Anchor {
  stage: StageName
  center: number
}

const smooth = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

export class StageTrack {
  from: StageName = 'speaker'
  to: StageName = 'speaker'
  blend = 0
  private anchors: Anchor[] = []
  private observer: ResizeObserver | null = null

  private measure = () => {
    this.anchors = Array.from(document.querySelectorAll<HTMLElement>('[data-stage]'), (element) => {
      const rect = element.getBoundingClientRect()
      return {
        stage: element.dataset.stage as StageName,
        center: rect.top + window.scrollY + rect.height / 2,
      }
    })
  }

  connect() {
    this.measure()
    this.observer = new ResizeObserver(this.measure)
    this.observer.observe(document.body)
    return () => this.observer?.disconnect()
  }

  sample() {
    const { anchors } = this
    if (anchors.length === 0) return
    const middle = window.scrollY + window.innerHeight / 2
    let index = 0
    while (index < anchors.length - 1 && anchors[index + 1].center <= middle) index += 1
    const current = anchors[index]
    const next = anchors[index + 1]
    this.from = current.stage
    this.to = next?.stage ?? current.stage
    this.blend = next ? smooth(0.18, 0.86, (middle - current.center) / (next.center - current.center)) : 0
  }
}
