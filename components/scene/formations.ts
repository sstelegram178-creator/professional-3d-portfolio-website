import { Color, Quaternion, Vector3 } from 'three'
import type { Levels } from '@/lib/beat'

export const PIN_COUNT = 2800

export type Shape = 'speaker' | 'memory' | 'helix' | 'lanes' | 'ring' | 'field' | 'plane'

export interface Formation {
  position: Float32Array
  quaternion: Float32Array
  radius: Float32Array
  length: Float32Array
  color: Float32Array
  param: Float32Array
  spin: number
  lift: (index: number, time: number, levels: Levels) => number
}

const INK = new Color('#1b2023')
const GRAPHITE = new Color('#3c4549')
const WHITE = new Color('#f4f6f5')
const YELLOW = new Color('#ffbe00')

const UP = new Vector3(0, 1, 0)
const quaternion = new Quaternion()

interface Pin {
  at: Vector3
  axis: Vector3
  radius: number
  length: number
  color: Color
  param?: number
}

function build(pin: (index: number) => Pin, lift: (f: Formation) => Formation['lift'], spin = 0): Formation {
  const formation: Formation = {
    position: new Float32Array(PIN_COUNT * 3),
    quaternion: new Float32Array(PIN_COUNT * 4),
    radius: new Float32Array(PIN_COUNT),
    length: new Float32Array(PIN_COUNT),
    color: new Float32Array(PIN_COUNT * 3),
    param: new Float32Array(PIN_COUNT),
    spin,
    lift: () => 0,
  }
  for (let i = 0; i < PIN_COUNT; i++) {
    const { at, axis, radius, length, color, param = 0 } = pin(i)
    at.toArray(formation.position, i * 3)
    quaternion.setFromUnitVectors(UP, axis.normalize()).toArray(formation.quaternion, i * 4)
    formation.radius[i] = radius
    formation.length[i] = length
    color.toArray(formation.color, i * 3)
    formation.param[i] = param
  }
  formation.lift = lift(formation)
  return formation
}

function speaker(): Formation {
  const rings = 29
  const outer = 3.1
  const perRing = (PIN_COUNT - 1) / ((rings * (rings + 1)) / 2)
  const pins: { ring: number; angle: number }[] = [{ ring: 0, angle: 0 }]
  for (let ring = 1; ring <= rings; ring++) {
    const last = ring === rings
    const count = last ? PIN_COUNT - pins.length : Math.round(perRing * ring)
    for (let k = 0; k < count; k++) pins.push({ ring, angle: (k / count) * Math.PI * 2 + ring * 0.37 })
  }

  const depth = (u: number) => {
    if (u < 0.25) return -0.72 + 0.42 * Math.sqrt(1 - (u / 0.25) ** 2 * 0.96)
    if (u < 0.78) return -0.78 + 0.8 * Math.pow((u - 0.25) / 0.53, 0.8)
    if (u < 0.93) return 0.02 + 0.3 * Math.sin(((u - 0.78) / 0.15) * Math.PI)
    return 0.06
  }

  return build(
    (i) => {
      const { ring, angle } = pins[i]
      const u = ring / rings
      const color = u < 0.25 ? YELLOW : u < 0.78 ? INK : u < 0.93 ? GRAPHITE : WHITE
      return {
        at: new Vector3(Math.cos(angle) * u * outer, Math.sin(angle) * u * outer, depth(u)),
        axis: new Vector3(0, 0, 1),
        radius: 0.05,
        length: 0.95,
        color,
        param: u,
      }
    },
    ({ param }) =>
      (i, time, { low, mid }) => {
        const u = param[i]
        if (u > 0.93) return 0
        const travel = u < 0.78 ? 1 - u * 0.35 : 0.5
        const idle = Math.sin(u * 13 - time * 2.2) * 0.035
        return idle + (low * 0.62 + Math.sin(u * 26 - time * 11) * mid * 0.16) * travel
      },
  )
}

function memory(): Formation {
  const large = 14 * 14 * 13
  const gap = 0.19
  const floor = -1.35
  return build(
    (i) => {
      const small = i >= large
      const n = small ? i - large : i
      const [w, d, h] = small ? [7, 6, 6] : [14, 13, 14]
      const x = n % w
      const z = Math.floor(n / w) % d
      const y = Math.floor(n / (w * d))
      const offset = small ? 1.75 : -0.85
      return {
        at: new Vector3((x - (w - 1) / 2) * gap + offset, floor + y * gap, (z - (d - 1) / 2) * gap + (small ? 0.7 : 0)),
        axis: new Vector3(0, 1, 0),
        radius: 0.086,
        length: 0.02,
        color: small ? YELLOW : GRAPHITE,
        param: small ? 1 : 0,
      }
    },
    ({ param }) =>
      (i, time, { low }) =>
        param[i] * (Math.pow(Math.abs(Math.sin(time * 1.6)), 0.8) * 0.22 + low * 0.5),
  )
}

function helix(): Formation {
  const perStrand = PIN_COUNT / 2
  const around = 10
  const steps = perStrand / around
  return build(
    (i) => {
      const strand = i < perStrand ? 0 : 1
      const n = i % perStrand
      const s = Math.floor(n / around) / (steps - 1)
      const theta = s * Math.PI * 3.1 + strand * Math.PI
      const phi = ((n % around) / around) * Math.PI * 2 + s * 9
      const radial = new Vector3(Math.cos(theta), 0, Math.sin(theta))
      const axis = radial.clone().multiplyScalar(Math.cos(phi)).addScaledVector(UP, Math.sin(phi))
      return {
        at: radial.multiplyScalar(1.3).setY((s - 0.5) * 6).addScaledVector(axis, 0.36),
        axis,
        radius: 0.064,
        length: 0.3,
        color: strand ? YELLOW : GRAPHITE,
        param: s,
      }
    },
    ({ param }) =>
      (i, time, { low, mid }) =>
        Math.pow(Math.max(0, Math.sin(param[i] * 16 - time * 2.6)), 4) * (0.16 + mid * 0.4) + low * 0.14,
    0.32,
  )
}

function lanes(): Formation {
  const across = 5
  const layers = 2
  const slice = across * layers
  const headSlices = 22
  const tailSlices = 43
  const headCount = headSlices * slice
  const gap = 0.132
  const laneWidth = 0.86
  return build(
    (i) => {
      const head = i < headCount
      const n = head ? i : (i - headCount) % (tailSlices * slice)
      const tail = Math.floor((i - headCount) / (tailSlices * slice))
      const lane = head ? 0 : tail < 3 ? tail - 3 : tail - 2
      const along = Math.floor(n / slice)
      const x = lane * laneWidth + ((n % across) - 2) * gap
      const y = Math.floor((n % slice) / across) * gap
      return {
        at: new Vector3(x, y, (tailSlices / 2 - along) * gap),
        axis: new Vector3(0, 1, 0),
        radius: 0.06,
        length: 0.24,
        color: head ? YELLOW : lane % 2 ? GRAPHITE : WHITE,
        param: lane,
      }
    },
    ({ param, position }) =>
      (i, time, { low, mid }) => {
        const lane = param[i]
        const speed = 2.6 + ((lane * 7 + 21) % 5) * 0.42
        const wave = Math.max(0, Math.sin(position[i * 3 + 2] * 1.5 + time * speed + lane * 1.9))
        return Math.pow(wave, 5) * (0.42 + mid * 0.7) + low * 0.12
      },
  )
}

function ring(): Formation {
  const around = 20
  const steps = PIN_COUNT / around
  return build(
    (i) => {
      const step = Math.floor(i / around)
      const theta = (step / steps) * Math.PI * 2
      const phi = ((i % around) / around) * Math.PI * 2 + step * 0.157
      const radial = new Vector3(Math.cos(theta), 0, Math.sin(theta))
      const axis = radial.clone().multiplyScalar(Math.cos(phi)).addScaledVector(UP, Math.sin(phi))
      return {
        at: radial.multiplyScalar(2.15).addScaledVector(axis, 0.56),
        axis,
        radius: 0.058,
        length: 0.42,
        color: step / steps < 0.16 ? YELLOW : step % 14 < 2 ? WHITE : INK,
        param: theta,
      }
    },
    ({ param }) =>
      (i, time, { low, high }) =>
        (param[i] < Math.PI * 0.32 ? 0.14 : 0) +
        Math.sin(param[i] * 9 + time * 2.4) * (0.03 + high * 0.3) +
        low * 0.2,
    -0.6,
  )
}

function field(): Formation {
  const columns = 80
  const rows = PIN_COUNT / columns
  const gap = 0.3
  return build(
    (i) => ({
      at: new Vector3(((i % columns) - (columns - 1) / 2) * gap, 0, (Math.floor(i / columns) - (rows - 1) / 2) * gap),
      axis: new Vector3(0, 1, 0),
      radius: 0.075,
      length: 0.9,
      color: Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1 < 0.045 ? YELLOW : WHITE,
    }),
    ({ position }) =>
      (i, time, { low, mid }) => {
        const x = position[i * 3]
        const z = position[i * 3 + 2]
        return (
          Math.sin(x * 0.62 + time * 0.9) * 0.34 +
          Math.sin(z * 0.8 - time * 0.7 + x * 0.25) * 0.26 +
          Math.sin(x * 1.7 - time * 5) * low * 0.4 +
          Math.sin(z * 3 + time * 7) * mid * 0.16
        )
      },
  )
}

function plane(): Formation {
  const nose = new Vector3(0, 0.02, 2.9)
  const keel = new Vector3(0, -1.02, -1.75)
  const wing = (side: number) => [nose, new Vector3(side * 2.35, 0.42, -2.2), new Vector3(side * 0.26, 0.16, -2.05)]
  const foldNose = new Vector3(0, -0.13, 2.7)
  const fold = (side: number) => [foldNose, new Vector3(side * 0.2, 0.01, -2.0), keel]
  const wingRows = 42
  const foldRows = 31
  const faces = [
    { points: wing(-1), rows: wingRows, color: WHITE },
    { points: wing(1), rows: wingRows, color: WHITE },
    { points: fold(-1), rows: foldRows, color: INK },
    { points: fold(1), rows: foldRows, color: INK },
  ]

  const pins: Pin[] = []
  for (const { points, rows, color } of faces) {
    const [a, b, c] = points
    const normal = new Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize()
    if (normal.y < 0) normal.negate()
    for (let row = 0; row < rows; row++) {
      for (let k = 0; k <= row; k++) {
        const v = row / (rows - 1)
        const w = row ? (k / row) * v : 0
        pins.push({
          at: a.clone().multiplyScalar(1 - v).addScaledVector(b, v - w).addScaledVector(c, w),
          axis: normal.clone(),
          radius: 0.066,
          length: 0.04,
          color,
        })
      }
    }
  }
  while (pins.length < PIN_COUNT) pins.push({ ...pins[0], at: nose.clone(), axis: UP.clone() })
  return build((i) => pins[i], () => () => 0)
}

export function createFormations(): Record<Shape, Formation> {
  return {
    speaker: speaker(),
    memory: memory(),
    helix: helix(),
    lanes: lanes(),
    ring: ring(),
    field: field(),
    plane: plane(),
  }
}
