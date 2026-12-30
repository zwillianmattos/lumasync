import { sameBlocks } from './songs.ts'
import type { Look } from './types.ts'

/** Upper hue limit and palette index, in ascending order. */
const HUES = [[15, 0], [70, 6], [165, 5], [200, 4], [250, 3], [295, 2], [350, 1], [360, 0]] as const
const MIN_SATURATION = 0.3
const MIN_VALUE = 0.2
/** Share of the main colour required for a second colour. */
const SECOND_SHARE = 0.25

function toHsv(hex: string): { h: number; s: number; v: number } {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const v = Math.max(r, g, b)
  const d = v - Math.min(r, g, b)
  if (!d) return { h: 0, s: 0, v }
  const sector = v === r ? (g - b) / d : v === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (sector * 60 + 360) % 360, s: d / v, v }
}

/** Look for `#rrggbb` slide colours. Returns null when all are gray, black or white. */
export function lookFromColors(colors: string[]): Look | null {
  const weights = new Map<number, number>()
  for (const hex of colors) {
    const { h, s, v } = toHsv(hex)
    if (s < MIN_SATURATION || v < MIN_VALUE) continue
    const color = HUES.find(([limit]) => h < limit)![1]
    weights.set(color, (weights.get(color) ?? 0) + s * v)
  }
  const [main, second] = [...weights].sort((a, b) => b[1] - a[1])
  if (!main) return null
  return { altar: second && second[1] >= main[1] * SECOND_SHARE ? second[0] : main[0], par: main[0], publico: 6, fx: 0, speed: 40 }
}

const SIMULATED = [['#1d4ed8', '#7c3aed'], ['#b91c1c', '#d97706'], ['#15803d', '#0891b2'], ['#be185d', '#6d28d9'], ['#374151', '#111827']]

/** Slide background colours for the simulator. Repeated blocks share the same colours. */
export function simulatedColors(blocks: string[], i: number): string[] {
  return SIMULATED[sameBlocks(blocks, i)[0] % SIMULATED.length]
}
