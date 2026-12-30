import type { Cues, Look, Song, SongSummary } from './types.ts'

export const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')

/** Splits lyrics into slides. Blank lines always start a new slide. */
export function splitLyrics(text: string, linesPerSlide: number): string[] {
  const stanzas = text.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map((s) => s.split('\n').map((l) => l.trim()).filter(Boolean))
  return stanzas.flatMap((lines) =>
    Array.from({ length: Math.ceil(lines.length / linesPerSlide) }, (_, i) => lines.slice(i * linesPerSlide, (i + 1) * linesPerSlide).join('\n')))
}

/** Indexes of all blocks with the same text as block `i`. */
export function sameBlocks(blocks: string[], i: number): number[] {
  const key = norm(blocks[i] ?? '')
  if (!key) return [i]
  return blocks.flatMap((b, j) => (norm(b) === key ? [j] : []))
}

/** Effective look of each block. Blocks without a cue inherit the previous one. */
export function effectiveLooks(count: number, cues: Cues): (Look | null)[] {
  let cur: Look | null = null
  return Array.from({ length: count }, (_, i) => (cur = cues[i] ?? cur))
}

/** Block index for a slide. Text match takes precedence over slide number. */
export function findBlock(blocks: string[], slideNumber: number, text: string): number {
  const i = slideNumber - 1
  const key = norm(text)
  if (!key) return i >= 0 && i < blocks.length ? i : -1
  if (norm(blocks[i] ?? '') === key) return i
  const hits = blocks.flatMap((b, j) => (norm(b) === key ? [j] : []))
  if (!hits.length) return -1
  return hits.reduce((best, j) => (Math.abs(j - i) < Math.abs(best - i) ? j : best))
}

/** Remaps cues to new lyrics by text and occurrence. */
export function remapCues(oldBlocks: string[], newBlocks: string[], cues: Cues): Cues {
  const out: Cues = {}
  for (const [key, look] of Object.entries(cues)) {
    const i = Number(key)
    const nth = sameBlocks(oldBlocks, i).indexOf(i)
    const target = norm(oldBlocks[i] ?? '')
    const hits = newBlocks.flatMap((b, j) => (norm(b) === target ? [j] : []))
    const j = hits[Math.min(nth, hits.length - 1)]
    if (j !== undefined) out[j] = look
  }
  if (newBlocks.length && !out[0] && cues[0]) out[0] = cues[0]
  return out
}

const PALETTES = [[3, 4], [2, 1], [6, 7], [1, 3], [5, 4], [2, 3]]

/** Deterministic profile based on block repetition. */
export function generateCues(id: string, blocks: string[]): Cues {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const [calm, strong] = PALETTES[h % PALETTES.length]
  const cues: Cues = {}
  let prev = ''
  blocks.forEach((_, i) => {
    const same = sameBlocks(blocks, i)
    const repeats = same.length > 1
    const last = repeats && same.length > 2 && same.at(-1) === i
    const look: Look = repeats
      ? { altar: strong, par: strong, publico: 6, fx: last ? 2 : 1, speed: 55 }
      : { altar: calm, par: calm, publico: 6, fx: 0, speed: 40 }
    const key = JSON.stringify(look)
    if (key !== prev) cues[i] = look
    prev = key
  })
  return cues
}

export function summarize(s: Song): SongSummary {
  const looks = effectiveLooks(s.blocks.length, s.cues)
  const n = Math.min(6, Math.max(1, looks.length))
  const strip = Array.from({ length: n }, (_, i) => looks[Math.floor((i * looks.length) / n)]?.par ?? -1)
  return {
    id: s.id, title: s.title, artist: s.artist, tag: s.tag, favorite: s.favorite,
    changed: s.changed, blockCount: s.blocks.length, strip,
  }
}
