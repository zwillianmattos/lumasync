import { useEffect } from 'react'
import { colorHex } from '@lumasync/core/light.ts'
import { sameBlocks } from '@lumasync/core/songs.ts'
import { GROUPS, type Cues } from '@lumasync/core/types.ts'

interface Props {
  blocks: string[]
  cues: Cues
  selected: number
  onPick: (i: number) => void
}

export function BlockList({ blocks, cues, selected, onPick }: Props) {
  useEffect(() => { document.querySelector('.block.sel')?.scrollIntoView({ block: 'nearest' }) }, [selected])
  return (
    <div className="blocks">
      {blocks.map((b, i) => {
        const n = sameBlocks(blocks, i).length
        return (
          <button key={i} className={`block ${i === selected ? 'sel' : ''}`} aria-pressed={i === selected} onClick={() => onPick(i)}>
            <small>{String(i + 1).padStart(2, '0')}</small>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span className="row" style={{ minHeight: 22 }}>
                {cues[i] && <span className="dots">{GROUPS.map((g) => <i key={g} style={{ background: colorHex(cues[i][g]) }} />)}</span>}
                {n > 1 && <small style={{ width: 'auto', padding: 0 }}>igual ×{n}</small>}
              </span>
              <p>{b || 'Slide sem texto'}</p>
            </span>
          </button>
        )
      })}
    </div>
  )
}
