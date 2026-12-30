import type { Fixture, Group, Look } from './types.ts'
import { encodeFixture, evalLook, groupIndexes, mix, type LightState } from './light.ts'

export interface RenderInput {
  fixtures: Fixture[]
  /** 0 to 100. */
  master: number
  levels: Record<Group, number>
  maxIntensity: number
  blackout: boolean
  overrides: Record<number, number>
  identify: string | null
}

export class Engine {
  private look: Look
  private from = new Map<string, LightState>()
  private last = new Map<string, LightState>()
  private fadeStart = 0
  private fadeMs = 0

  constructor(look: Look) { this.look = look }

  setLook(look: Look, fadeMs: number, now: number): void {
    this.look = look
    this.from = new Map(this.last)
    this.fadeStart = now
    this.fadeMs = fadeMs
  }

  render(input: RenderInput, now: number): Uint8Array {
    const frame = new Uint8Array(512)
    const index = groupIndexes(input.fixtures)
    const k = this.fadeMs > 0 ? Math.max(0, Math.min(1, (now - this.fadeStart) / this.fadeMs)) : 1
    for (const f of input.fixtures) {
      let s = evalLook(f.type, index.get(f.id)!, this.look, now)
      const from = this.from.get(f.id)
      if (k < 1 && from) s = mix(from, s, k)
      this.last.set(f.id, s)
      const level = f.type === 'outra' ? 100 : input.levels[f.type]
      let out: LightState = { ...s, i: s.i * (input.master / 100) * (level / 100) * (input.maxIntensity / 100) }
      if (input.identify === f.id) out = { r: 255, g: 255, b: 255, i: now % 600 < 300 ? 1 : 0 }
      if (input.blackout) out = { r: 0, g: 0, b: 0, i: 0 }
      encodeFixture(frame, f, out)
    }
    for (const [ch, v] of Object.entries(input.overrides)) frame[Number(ch) - 1] = v
    if (input.blackout) {
      // Pan and tilt survive a blackout.
      const keep = new Set<number>()
      for (const f of input.fixtures) f.channels.forEach((r, n) => { if (r === 'pan' || r === 'tilt') keep.add(f.address - 1 + n) })
      for (let ch = 0; ch < 512; ch++) if (!keep.has(ch)) frame[ch] = 0
    }
    return frame
  }
}
