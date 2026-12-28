const BPM = 84
const STEP = 60 / BPM / 4
const SWING = STEP * 0.18
const LOOKAHEAD = 0.14

const CHORDS = [
  [146.83, 174.61, 220.0, 261.63, 329.63],
  [146.83, 174.61, 196.0, 246.94, 329.63],
  [130.81, 164.81, 196.0, 246.94, 293.66],
  [130.81, 164.81, 220.0, 246.94, 329.63],
]
const BASS = [73.42, 98.0, 65.41, 55.0]
const KICK = new Set([0, 7, 10])
const SNARE = new Set([4, 12])

interface Engine {
  ctx: AudioContext
  master: GainNode
  analyser: AnalyserNode
  bins: Uint8Array<ArrayBuffer>
  noise: AudioBuffer
}

export interface Levels {
  low: number
  mid: number
  high: number
}

let engine: Engine | null = null
let playing = false
let timer: ReturnType<typeof setInterval> | null = null
let step = 0
let nextTime = 0
const levels: Levels = { low: 0, mid: 0, high: 0 }
const listeners = new Set<() => void>()

function createEngine(): Engine {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0
  const compressor = ctx.createDynamicsCompressor()
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 512
  analyser.smoothingTimeConstant = 0.6
  master.connect(compressor).connect(analyser).connect(ctx.destination)

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const channel = noise.getChannelData(0)
  for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1

  return { ctx, master, analyser, bins: new Uint8Array(analyser.frequencyBinCount), noise }
}

function envelope({ ctx, master }: Engine, at: number, peak: number, length: number, attack = 0.004) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(peak, at + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  gain.connect(master)
  return gain
}

function tone(e: Engine, type: OscillatorType, freq: number, at: number, length: number, out: AudioNode) {
  const osc = e.ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(freq, at)
  osc.connect(out)
  osc.start(at)
  osc.stop(at + length + 0.05)
  return osc
}

function kick(e: Engine, at: number) {
  const osc = tone(e, 'sine', 130, at, 0.34, envelope(e, at, 0.95, 0.34))
  osc.frequency.exponentialRampToValueAtTime(44, at + 0.12)
}

function noiseHit(e: Engine, at: number, filter: BiquadFilterType, freq: number, peak: number, length: number) {
  const source = e.ctx.createBufferSource()
  source.buffer = e.noise
  const biquad = e.ctx.createBiquadFilter()
  biquad.type = filter
  biquad.frequency.value = freq
  source.connect(biquad).connect(envelope(e, at, peak, length))
  source.start(at, Math.random() * 0.5, length + 0.05)
}

function chord(e: Engine, notes: number[], at: number, length: number, peak: number) {
  const filter = e.ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1500, at)
  filter.frequency.exponentialRampToValueAtTime(500, at + length)
  filter.connect(envelope(e, at, peak, length, 0.02))
  notes.forEach((freq, i) => {
    tone(e, 'triangle', freq * 2, at + i * 0.012, length, filter).detune.value = i % 2 ? 5 : -5
  })
}

function scheduleStep(e: Engine, index: number, at: number) {
  const position = index % 16
  const bar = Math.floor(index / 16) % CHORDS.length
  const time = position % 2 ? at + SWING : at

  if (KICK.has(position)) kick(e, time)
  if (SNARE.has(position)) noiseHit(e, time, 'bandpass', 1900, 0.4, 0.17)
  if (position % 2 === 0 || position === 15) {
    noiseHit(e, time, 'highpass', 7800, position % 4 === 2 ? 0.16 : 0.08, 0.05)
  }
  if (position === 0) chord(e, CHORDS[bar], time, STEP * 9, 0.11)
  if (position === 10) chord(e, CHORDS[bar], time, STEP * 5, 0.07)
  if (position === 0 || position === 6 || position === 10) {
    tone(e, 'sine', BASS[bar], time, STEP * 3, envelope(e, time, 0.32, STEP * 3, 0.015))
  }
}

function pump() {
  if (!engine) return
  while (nextTime < engine.ctx.currentTime + LOOKAHEAD) {
    scheduleStep(engine, step, nextTime)
    nextTime += STEP
    step += 1
  }
}

function setPlaying(value: boolean) {
  playing = value
  listeners.forEach((listener) => listener())
}

async function start() {
  engine ??= createEngine()
  const { ctx, master } = engine
  setPlaying(true)
  await ctx.resume()
  if (!playing) return
  step = 0
  nextTime = ctx.currentTime + 0.06
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(0.75, ctx.currentTime, 0.03)
  if (timer) clearInterval(timer)
  timer = setInterval(pump, 30)
}

function stop() {
  if (timer) clearInterval(timer)
  timer = null
  if (engine) engine.master.gain.setTargetAtTime(0, engine.ctx.currentTime, 0.06)
  setPlaying(false)
}

function stopWhenHidden() {
  if (document.hidden && playing) stop()
}

export const beat = {
  subscribe(listener: () => void) {
    if (listeners.size === 0) document.addEventListener('visibilitychange', stopWhenHidden)
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
      if (listeners.size === 0) document.removeEventListener('visibilitychange', stopWhenHidden)
    }
  },
  isPlaying: () => playing,
  toggle: () => (playing ? stop() : void start()),
}

function average(bins: Uint8Array, from: number, to: number) {
  let sum = 0
  for (let i = from; i < to; i++) sum += bins[i]
  return sum / (to - from) / 255
}

function follow(current: number, target: number, delta: number) {
  const rate = target > current ? 30 : 7
  return current + (target - current) * (1 - Math.exp(-rate * delta))
}

export function readLevels(delta: number): Levels {
  let low = 0
  let mid = 0
  let high = 0
  if (playing && engine) {
    engine.analyser.getByteFrequencyData(engine.bins)
    low = Math.max(0, average(engine.bins, 0, 2) - 0.45) / 0.55
    mid = average(engine.bins, 3, 22)
    high = average(engine.bins, 60, 160)
  }
  levels.low = follow(levels.low, low, delta)
  levels.mid = follow(levels.mid, mid, delta)
  levels.high = follow(levels.high, high, delta)
  return levels
}
