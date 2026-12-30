import { useState } from 'react'
import { colorHex } from '@lumasync/core/light.ts'
import { DEFAULT_LOOK } from '@lumasync/core/seed.ts'
import type { Cues, Song } from '@lumasync/core/types.ts'
import { ConfirmButton } from '../../components/ConfirmButton.tsx'
import { Icon } from '../../components/Icon.tsx'
import { useStageTest } from '../../lib/useStageTest.tsx'
import { BlockList } from './BlockList.tsx'
import { BlockPanel } from './BlockPanel.tsx'
import { ColorStrip } from './ColorStrip.tsx'
import { useBlockEditor } from './useBlockEditor.ts'

interface Props {
  song: Song
  cues: Cues
  dirty: boolean
  copySources: { id: string; title: string }[]
  onChange: (c: Cues) => void
  onCopy: (from: string) => void
  onSave: () => void
  onDelete: () => void
}

export function SongEditor({ song, cues, dirty, copySources, onChange, onCopy, onSave, onDelete }: Props) {
  const { blocks } = song
  const editor = useBlockEditor(blocks, cues, onChange)
  const { look, looks, selected, select } = editor
  const [open, setOpen] = useState(false)
  const test = useStageTest(look ?? DEFAULT_LOOK)
  const glow = look && look.par >= 0 ? `${colorHex(look.par)}55` : 'transparent'
  return <>
    <div className="head out">
      <a href="#/musicas" aria-label="Voltar" className="icon"><Icon name="back" /></a>
      <h1>{song.title}</h1>
      <span className="mute small">{blocks.length} blocos · {Object.keys(cues).length} trocas de luz{dirty ? ' · não salvo' : ''}</span>
      <div className="row push">
        <select className="in" style={{ width: 210 }} aria-label="Copiar de outra música" value="" onChange={(e) => onCopy(e.target.value)}>
          <option value="">Copiar de outra música</option>
          {copySources.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
        <ConfirmButton ask="Apagar mesmo?" onYes={onDelete}>Apagar</ConfirmButton>
        {test}
        <button className="btn primary" onClick={onSave}>Salvar</button>
      </div>
    </div>
    {song.changed && <div className="banner">A letra mudou no Holyrics. As luzes foram movidas pelo texto. Confira e salve.</div>}
    {!blocks.length ? <main className="panel">Esta música não tem slides no Holyrics.</main> : (
      <main className="cols">
        <section className="panel main" style={{ gap: 14, background: `linear-gradient(180deg,${glow} 0%,#171b21 75%)`, backgroundColor: '#171b21' }}>
          <ColorStrip looks={looks} cues={cues} />
          <BlockList blocks={blocks} cues={cues} selected={selected} onPick={(i) => { select(i); setOpen(true) }} />
        </section>
        {open && <div className="shade phone" onClick={() => setOpen(false)} />}
        <BlockPanel editor={editor} blockCount={blocks.length} hasOwnCue={!!cues[selected]} open={open} onClose={() => setOpen(false)} />
      </main>
    )}
  </>
}
