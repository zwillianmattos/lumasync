import { colorHex, evalLook } from '@lumasync/core/light.ts'
import { COLORFUL, type Group, type Look } from '@lumasync/core/types.ts'

export function lookDots(l: Look): string[] {
  const at = (g: Group, i: number) => {
    if (l[g] < COLORFUL) return colorHex(l[g])
    const s = evalLook(g, i, { ...l, fx: 0 }, 0)
    return `rgb(${s.r | 0},${s.g | 0},${s.b | 0})`
  }
  return [at('altar', 0), at('altar', 1), at('par', 0), at('par', 1), at('par', 2), at('par', 3), at('publico', 0), at('publico', 1)]
}
