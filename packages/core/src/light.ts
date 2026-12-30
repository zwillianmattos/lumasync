import type { Fixture, FixtureType, Group, Look, Role } from './types.ts'
import { COLORFUL, OFF } from './types.ts'

export interface Color { name: string; hex: string; rgb: readonly [number, number, number] }

/** `hex`: screen colour. `rgb`: LED output. */
export const PALETTE: readonly Color[] = [
  { name: 'Vermelho', hex: '#ff3b3b', rgb: [255, 0, 0] },
  { name: 'Magenta', hex: '#ff4f8b', rgb: [255, 0, 110] },
  { name: 'Roxo', hex: '#8b6cff', rgb: [110, 0, 255] },
  { name: 'Azul', hex: '#4f8cff', rgb: [0, 40, 255] },
  { name: 'Ciano', hex: '#8fd3ff', rgb: [0, 200, 255] },
  { name: 'Verde', hex: '#3ee07a', rgb: [0, 255, 0] },
  { name: 'Âmbar', hex: '#ffc65c', rgb: [255, 120, 0] },
  { name: 'Branco', hex: '#f2f2f2', rgb: [255, 255, 255] },
]
/** Secondary colour of the "Alternado" effect, by palette index. */
const PARTNER = [6, 2, 3, 4, 3, 4, 0, 3]
const OFF_HEX = '#3a4350'

export const colorHex = (v: number): string => (v === COLORFUL ? '#c58bff' : (PALETTE[v]?.hex ?? OFF_HEX))

export const TYPE_NAMES: Record<FixtureType, string> = {
  altar: 'Luz do altar', par: 'PAR LED', publico: 'Luz do público', outra: 'Outra',
}
export const GROUP_NAMES: Record<Group, string> = {
  altar: 'Luzes do altar', par: 'PAR LEDs', publico: 'Luzes do público',
}

/** Default channel layouts, by channel count. */
export const MODES: Record<number, Role[]> = {
  7: ['dimmer', 'red', 'green', 'blue', 'strobe', 'zero', 'zero'],
  9: ['dimmer', 'red', 'green', 'blue', 'white', 'strobe', 'zero', 'zero', 'zero'],
  16: ['pan', 'zero', 'tilt', 'zero', 'zero', 'dimmer', 'strobe', 'red', 'green', 'blue', 'white', 'zero', 'zero', 'zero', 'zero', 'zero'],
}

/** `i`: intensity, 0 to 1. */
export interface LightState { r: number; g: number; b: number; i: number }

const lerp = (a: number, b: number, k: number) => a + (b - a) * k

export function mix(a: LightState, b: LightState, k: number): LightState {
  const from = a.i <= 0 ? b : a
  const to = b.i <= 0 ? a : b
  return { r: lerp(from.r, to.r, k), g: lerp(from.g, to.g, k), b: lerp(from.b, to.b, k), i: lerp(a.i, b.i, k) }
}

/** `t` in ms. `index` is the position inside the group. */
export function evalLook(type: FixtureType, index: number, look: Look, t: number): LightState {
  const v = type === 'outra' ? OFF : look[type]
  if (v === OFF) return { r: 0, g: 0, b: 0, i: 0 }
  const period = lerp(2400, 300, look.speed / 100)
  const leads = type === 'par' || look.par === OFF
  let rgb: readonly number[]
  if (v === COLORFUL) {
    const pos = t / (period * 2) + index
    const step = Math.floor(pos)
    const a = PALETTE[step % 7].rgb
    const b = PALETTE[(step + 1) % 7].rgb
    const k = pos - step
    rgb = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]
  } else {
    const swap = look.fx === 1 && leads && (index + Math.floor(t / period)) % 2 === 1
    rgb = PALETTE[swap ? PARTNER[v] : v].rgb
  }
  let i = 1
  if (look.fx === 2) i = 0.675 + 0.325 * Math.cos((2 * Math.PI * t) / (period * 2))
  if (look.fx === 3 && leads) {
    const cycle = 1000 / lerp(2, 8, look.speed / 100)
    i = t % cycle < cycle * 0.4 ? 1 : 0
  }
  return { r: rgb[0], g: rgb[1], b: rgb[2], i }
}

const byte = (n: number) => Math.max(0, Math.min(255, Math.round(n)))

export function encodeFixture(frame: Uint8Array, f: Pick<Fixture, 'address' | 'channels'>, s: LightState): void {
  const scale = f.channels.includes('dimmer') ? 1 : s.i
  f.channels.forEach((role, n) => {
    const ch = f.address - 1 + n
    if (ch < 0 || ch >= 512) return
    switch (role) {
      case 'dimmer': frame[ch] = byte(s.i * 255); break
      case 'red': frame[ch] = byte(s.r * scale); break
      case 'green': frame[ch] = byte(s.g * scale); break
      case 'blue': frame[ch] = byte(s.b * scale); break
      case 'white': frame[ch] = byte(Math.min(s.r, s.g, s.b) * scale); break
      case 'pan': case 'tilt': frame[ch] = 128; break
      case 'full': frame[ch] = 255; break
      default: frame[ch] = 0
    }
  })
}

export function decodeFixture(frame: Uint8Array, f: Pick<Fixture, 'channels'>, address: number): LightState {
  const s = { r: 0, g: 0, b: 0, w: 0, i: 1 }
  f.channels.forEach((role, n) => {
    const v = frame[address - 1 + n] ?? 0
    if (role === 'dimmer') s.i = v / 255
    else if (role === 'red') s.r = v
    else if (role === 'green') s.g = v
    else if (role === 'blue') s.b = v
    else if (role === 'white') s.w = v
  })
  const r = Math.max(s.r, s.w), g = Math.max(s.g, s.w), b = Math.max(s.b, s.w)
  const peak = Math.max(r, g, b)
  if (peak === 0 || s.i === 0) return { r: 0, g: 0, b: 0, i: 0 }
  return { r: (r / peak) * 255, g: (g / peak) * 255, b: (b / peak) * 255, i: s.i * (peak / 255) }
}

export function groupIndexes(fixtures: Fixture[]): Map<string, number> {
  const count: Partial<Record<FixtureType, number>> = {}
  return new Map(fixtures.map((f) => {
    const n = count[f.type] ?? 0
    count[f.type] = n + 1
    return [f.id, n]
  }))
}

/** Partial channel overlaps. Fixtures with identical patches are allowed. */
export function addressProblems(fixtures: Fixture[]): string[] {
  const out: string[] = []
  fixtures.forEach((a, i) => {
    const endA = a.address + a.channels.length - 1
    if (endA > 512) out.push(`Luz ${i + 1} passa do canal 512`)
    fixtures.slice(i + 1).forEach((b, k) => {
      const endB = b.address + b.channels.length - 1
      const twin = a.address === b.address && a.channels.join() === b.channels.join()
      if (!twin && a.address <= endB && b.address <= endA) out.push(`Luz ${i + 1} e luz ${i + k + 2} usam os mesmos canais`)
    })
  })
  return out
}
