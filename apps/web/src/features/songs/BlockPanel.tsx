import { DEFAULT_LOOK } from '@lumasync/core/seed.ts'
import { Icon } from '../../components/Icon.tsx'
import { LookEditor } from '../../components/LookEditor.tsx'
import { LookStage } from '../../components/LookStage.tsx'
import type { BlockEditor } from './useBlockEditor.ts'

interface Props {
  editor: BlockEditor
  blockCount: number
  hasOwnCue: boolean
  open: boolean
  onClose: () => void
}

export function BlockPanel({ editor, blockCount, hasOwnCue, open, onClose }: Props) {
  const { selected, select, same, setSame, twins, write, follow } = editor
  const look = editor.look ?? { ...DEFAULT_LOOK, altar: -1 }
  return (
    <aside className={`panel side sheet ${open ? 'open' : ''}`} style={{ padding: 20, gap: 12, alignSelf: 'flex-start' }}>
      <div className="row">
        <button className="icon" aria-label="Bloco anterior" disabled={selected === 0} onClick={() => select(selected - 1)}><Icon name="prev" /></button>
        <span style={{ flex: 1, textAlign: 'center', fontSize: 18, fontWeight: 500 }}>Bloco {String(selected + 1).padStart(2, '0')}</span>
        <button className="icon" aria-label="Próximo bloco" disabled={selected === blockCount - 1} onClick={() => select(selected + 1)}><Icon name="next" /></button>
      </div>
      <div className="desk"><LookStage look={look} /></div>
      {twins.length > 1 && (
        <label className="group" style={{ flexDirection: 'row', alignItems: 'center', fontSize: 14 }}>
          <input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} style={{ width: 22, height: 22, accentColor: '#c8ff1e' }} />Aplicar nos {twins.length} blocos iguais
        </label>
      )}
      <LookEditor look={look} onChange={(patch) => write({ ...look, ...patch })} />
      <button className="btn" disabled={!hasOwnCue} onClick={follow}>{selected === 0 ? 'Tirar a luz deste bloco' : 'Seguir o bloco anterior'}</button>
      <button className="btn phone" onClick={onClose}>Fechar</button>
    </aside>
  )
}
