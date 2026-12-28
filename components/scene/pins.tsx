'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CylinderGeometry, type Group, InstancedBufferAttribute, type InstancedMesh, Matrix4, Ray, SphereGeometry, Vector2 } from 'three'
import { readLevels } from '@/lib/beat'
import { createFormations, PIN_COUNT, type Formation } from './formations'
import { poseFor, stageShape, StageTrack } from './stages'

const INTRO_SECONDS = 2.2
const MAX_SHOCK_AGE = 2.4

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const easeInOut = (t: number) => t * t * (3 - 2 * t)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

interface PinState {
  px: number
  py: number
  pz: number
  qx: number
  qy: number
  qz: number
  qw: number
}

function readPin(f: Formation, i: number, lift: number, cos: number, sin: number, halfCos: number, halfSin: number, out: PinState) {
  const p = i * 3
  const q = i * 4
  const x = f.position[p]
  const y = f.position[p + 1]
  const z = f.position[p + 2]
  const qx = f.quaternion[q]
  const qy = f.quaternion[q + 1]
  const qz = f.quaternion[q + 2]
  const qw = f.quaternion[q + 3]
  out.qx = halfCos * qx + halfSin * qz
  out.qy = halfCos * qy + halfSin * qw
  out.qz = halfCos * qz - halfSin * qx
  out.qw = halfCos * qw - halfSin * qy
  const ax = 2 * (out.qx * out.qy - out.qw * out.qz)
  const ay = 1 - 2 * (out.qx * out.qx + out.qz * out.qz)
  const az = 2 * (out.qy * out.qz + out.qw * out.qx)
  out.px = x * cos + z * sin + ax * lift
  out.py = y + ay * lift
  out.pz = -x * sin + z * cos + az * lift
}

function writeMatrix(target: Float32Array, i: number, s: PinState, x: number, y: number, z: number, width: number, height: number) {
  const o = i * 16
  const { qx, qy, qz, qw } = s
  target[o] = (1 - 2 * (qy * qy + qz * qz)) * width
  target[o + 1] = 2 * (qx * qy + qw * qz) * width
  target[o + 2] = 2 * (qx * qz - qw * qy) * width
  target[o + 3] = 0
  target[o + 4] = 2 * (qx * qy - qw * qz) * height
  target[o + 5] = (1 - 2 * (qx * qx + qz * qz)) * height
  target[o + 6] = 2 * (qy * qz + qw * qx) * height
  target[o + 7] = 0
  target[o + 8] = 2 * (qx * qz + qw * qy) * width
  target[o + 9] = 2 * (qy * qz - qw * qx) * width
  target[o + 10] = (1 - 2 * (qx * qx + qy * qy)) * width
  target[o + 11] = 0
  target[o + 12] = x
  target[o + 13] = y
  target[o + 14] = z
  target[o + 15] = 1
}

function seeded(count: number, seed: number) {
  const values = new Float32Array(count)
  let state = seed
  for (let i = 0; i < count; i++) {
    state = (state * 16807) % 2147483647
    values[i] = state / 2147483647
  }
  return values
}

export function Pins({ detailed, reducedMotion }: { detailed: boolean; reducedMotion: boolean }) {
  const group = useRef<Group>(null)
  const heads = useRef<InstancedMesh>(null)
  const shafts = useRef<InstancedMesh>(null)
  const { camera } = useThree()

  const formations = useMemo(createFormations, [])
  const random = useMemo(() => seeded(PIN_COUNT * 4, 4177), [])
  const track = useMemo(() => new StageTrack(), [])
  const headGeometry = useMemo(() => new SphereGeometry(1, detailed ? 12 : 8, detailed ? 9 : 6), [detailed])
  const shaftGeometry = useMemo(() => new CylinderGeometry(1, 1, 1, 6, 1, true).translate(0, -0.5, 0), [])

  const live = useRef({
    pointer: new Vector2(),
    target: new Vector2(),
    presence: 0,
    present: false,
    shockAge: MAX_SHOCK_AGE,
    shockRay: new Ray(),
    pendingShock: false,
    ray: new Ray(),
    inverse: new Matrix4(),
    intro: reducedMotion ? 1 : 0,
    time: 0,
    painted: '',
    paintedOn: null as InstancedBufferAttribute | null,
    a: { px: 0, py: 0, pz: 0, qx: 0, qy: 0, qz: 0, qw: 1 } as PinState,
    b: { px: 0, py: 0, pz: 0, qx: 0, qy: 0, qz: 0, qw: 1 } as PinState,
  })

  useEffect(() => track.connect(), [track])

  useEffect(() => {
    const state = live.current
    const locate = (event: PointerEvent) => {
      state.target.set((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2)
      if (!state.present) state.pointer.copy(state.target)
      state.present = true
    }
    const leave = () => {
      state.present = false
    }
    const press = (event: PointerEvent) => {
      locate(event)
      const onControl = event.target instanceof Element && event.target.closest('a, button')
      if (!onControl && !reducedMotion) state.pendingShock = true
    }
    const release = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') leave()
    }
    window.addEventListener('pointermove', locate, { passive: true })
    window.addEventListener('pointerdown', press, { passive: true })
    window.addEventListener('pointerup', release, { passive: true })
    window.addEventListener('pointercancel', leave, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', locate)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', leave)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [reducedMotion])

  useFrame(({ size, viewport }, rawDelta) => {
    const root = group.current
    const headMesh = heads.current
    const shaftMesh = shafts.current
    if (!root || !headMesh || !shaftMesh) return
    headMesh.instanceColor ??= new InstancedBufferAttribute(new Float32Array(PIN_COUNT * 3), 3)

    const state = live.current
    const delta = Math.min(rawDelta, 0.05)
    if (!reducedMotion) state.time += delta
    state.intro = Math.min(1, state.intro + delta / INTRO_SECONDS)
    state.pointer.lerp(state.target, 1 - Math.exp(-9 * delta))
    state.presence = mix(state.presence, state.present ? 1 : 0, 1 - Math.exp(-6 * delta))
    state.shockAge = Math.min(MAX_SHOCK_AGE, state.shockAge + delta)

    const { time } = state
    const levels = readLevels(delta)
    track.sample()
    const from = formations[stageShape(track.from)]
    const to = formations[stageShape(track.to)]
    const { blend } = track

    const wide = size.width >= 1024
    const poseA = poseFor(track.from, wide, viewport.width, viewport.height)
    const poseB = poseFor(track.to, wide, viewport.width, viewport.height)
    const sway = reducedMotion ? 0 : 1
    root.position.set(mix(poseA.x, poseB.x, blend), mix(poseA.y, poseB.y, blend) + Math.sin(time * 0.8) * 0.07 * sway, 0)
    root.rotation.set(
      mix(poseA.rx, poseB.rx, blend) - state.pointer.y * 0.1 * state.presence * sway + Math.sin(time * 0.5) * 0.03,
      mix(poseA.ry, poseB.ry, blend) + state.pointer.x * 0.2 * state.presence * sway + Math.sin(time * 0.37) * 0.05,
      mix(poseA.rz, poseB.rz, blend) + Math.sin(time * 0.6) * 0.03,
    )
    root.scale.setScalar(mix(poseA.scale, poseB.scale, blend))
    root.updateMatrixWorld()

    state.inverse.copy(root.matrixWorld).invert()
    state.ray.origin.setFromMatrixPosition(camera.matrixWorld)
    state.ray.direction.set(state.pointer.x, state.pointer.y, 0.5).unproject(camera).sub(state.ray.origin).normalize()
    state.ray.applyMatrix4(state.inverse)
    state.ray.direction.normalize()
    if (state.pendingShock) {
      state.pendingShock = false
      state.shockAge = 0
      state.shockRay.copy(state.ray)
    }

    const { origin: ro, direction: rd } = state.ray
    const { origin: so, direction: sd } = state.shockRay
    const shocking = state.shockAge < MAX_SHOCK_AGE
    const shockFade = Math.exp(-state.shockAge * 1.7) * 0.5
    const shockFront = state.shockAge * 4.6
    const touch = state.presence * (reducedMotion ? 0 : 0.42)

    const angleA = time * from.spin
    const angleB = time * to.spin
    const cosA = Math.cos(angleA)
    const sinA = Math.sin(angleA)
    const cosA2 = Math.cos(angleA / 2)
    const sinA2 = Math.sin(angleA / 2)
    const cosB = Math.cos(angleB)
    const sinB = Math.sin(angleB)
    const cosB2 = Math.cos(angleB / 2)
    const sinB2 = Math.sin(angleB / 2)

    const paintKey = `${track.from}:${track.to}:${blend.toFixed(4)}`
    const repaint = paintKey !== state.painted || headMesh.instanceColor !== state.paintedOn
    state.painted = paintKey
    state.paintedOn = headMesh.instanceColor

    const headMatrices = headMesh.instanceMatrix.array as Float32Array
    const shaftMatrices = shaftMesh.instanceMatrix.array as Float32Array
    const colors = headMesh.instanceColor.array as Float32Array
    const { a, b } = state

    for (let i = 0; i < PIN_COUNT; i++) {
      const r0 = random[i]
      const t = blend === 0 ? 0 : easeInOut(clamp01((blend - r0 * 0.4) / 0.6))

      if (t < 1) readPin(from, i, from.lift(i, time, levels), cosA, sinA, cosA2, sinA2, a)
      if (t > 0) readPin(to, i, to.lift(i, time, levels), cosB, sinB, cosB2, sinB2, b)

      let pin = a
      let radius = from.radius[i]
      let length = from.length[i]
      if (t === 1) {
        pin = b
        radius = to.radius[i]
        length = to.length[i]
      } else if (t > 0) {
        const arc = Math.sin(t * Math.PI)
        const sign = a.qx * b.qx + a.qy * b.qy + a.qz * b.qz + a.qw * b.qw < 0 ? -1 : 1
        a.px = mix(a.px, b.px, t) + (random[i + PIN_COUNT] - 0.5) * arc * 2.4
        a.py = mix(a.py, b.py, t) + (random[i + PIN_COUNT * 2] - 0.5) * arc * 2.4
        a.pz = mix(a.pz, b.pz, t) + (random[i + PIN_COUNT * 3] - 0.35) * arc * 2.8
        a.qx = mix(a.qx, b.qx * sign, t)
        a.qy = mix(a.qy, b.qy * sign, t)
        a.qz = mix(a.qz, b.qz * sign, t)
        a.qw = mix(a.qw, b.qw * sign, t)
        const inverseLength = 1 / (Math.hypot(a.qx, a.qy, a.qz, a.qw) || 1)
        a.qx *= inverseLength
        a.qy *= inverseLength
        a.qz *= inverseLength
        a.qw *= inverseLength
        radius = mix(radius, to.radius[i], t)
        length = mix(length, to.length[i], t)
      }

      let { px, py, pz } = pin
      let push = 0
      if (touch > 0.004) {
        const dx = px - ro.x
        const dy = py - ro.y
        const dz = pz - ro.z
        const along = dx * rd.x + dy * rd.y + dz * rd.z
        const distance = dx * dx + dy * dy + dz * dz - along * along
        if (distance < 1.6) push += Math.exp(-distance * 3.4) * touch
      }
      if (shocking) {
        const dx = px - so.x
        const dy = py - so.y
        const dz = pz - so.z
        const along = dx * sd.x + dy * sd.y + dz * sd.z
        const distance = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along))
        const offset = distance - shockFront
        if (offset > -1.6 && offset < 0.8) push += Math.exp(-offset * offset * 5) * shockFade
      }
      if (push > 0.0005) {
        px += 2 * (pin.qx * pin.qy - pin.qw * pin.qz) * push
        py += (1 - 2 * (pin.qx * pin.qx + pin.qz * pin.qz)) * push
        pz += 2 * (pin.qy * pin.qz + pin.qw * pin.qx) * push
      }

      if (state.intro < 1) {
        const k = easeOut(clamp01(state.intro * 1.7 - r0 * 0.7))
        px = mix(px + (random[i + PIN_COUNT] - 0.5) * 9, px, k)
        py = mix(py + (random[i + PIN_COUNT * 2] - 0.5) * 9, py, k)
        pz = mix(pz + 3 + random[i + PIN_COUNT * 3] * 6, pz, k)
        radius *= k
        length *= k
      }

      writeMatrix(headMatrices, i, pin, px, py, pz, radius, radius)
      writeMatrix(shaftMatrices, i, pin, px, py, pz, radius * 0.62, length)

      if (repaint) {
        const c = i * 3
        colors[c] = mix(from.color[c], to.color[c], t)
        colors[c + 1] = mix(from.color[c + 1], to.color[c + 1], t)
        colors[c + 2] = mix(from.color[c + 2], to.color[c + 2], t)
      }
    }

    headMesh.instanceMatrix.needsUpdate = true
    shaftMesh.instanceMatrix.needsUpdate = true
    if (repaint) headMesh.instanceColor.needsUpdate = true
  })

  return (
    <group ref={group}>
      <instancedMesh
        ref={heads}
        args={[headGeometry, undefined, PIN_COUNT]}
        frustumCulled={false}
        castShadow={detailed}
        receiveShadow={detailed}
      >
        <meshStandardMaterial roughness={0.36} metalness={0.05} envMapIntensity={0.9} />
      </instancedMesh>
      <instancedMesh ref={shafts} args={[shaftGeometry, undefined, PIN_COUNT]} frustumCulled={false} receiveShadow={detailed}>
        <meshStandardMaterial color="#8f999c" roughness={0.32} metalness={0.85} />
      </instancedMesh>
    </group>
  )
}
