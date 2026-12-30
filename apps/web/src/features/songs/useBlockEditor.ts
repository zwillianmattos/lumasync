import { useEffect, useState } from 'react'
import { effectiveLooks, sameBlocks } from '@lumasync/core/songs.ts'
import type { Cues, Look } from '@lumasync/core/types.ts'

export function useBlockEditor(blocks: string[], cues: Cues, onChange: (c: Cues) => void) {
  const [selected, select] = useState(0)
  const [same, setSame] = useState(true)
  const looks = effectiveLooks(blocks.length, cues)
  const twins = sameBlocks(blocks, selected)
  const targets = same ? twins : [selected]

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (/INPUT|SELECT/.test((e.target as HTMLElement).tagName)) return
      const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
      if (!by) return
      e.preventDefault()
      select((s) => Math.max(0, Math.min(blocks.length - 1, s + by)))
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [blocks.length])

  const write = (next: Look) => { const c = { ...cues }; for (const i of targets) c[i] = next; onChange(c) }
  const follow = () => { const c = { ...cues }; for (const i of targets) delete c[i]; onChange(c) }
  return { selected, select, same, setSame, looks, look: looks[selected] ?? null, twins, write, follow }
}

export type BlockEditor = ReturnType<typeof useBlockEditor>
