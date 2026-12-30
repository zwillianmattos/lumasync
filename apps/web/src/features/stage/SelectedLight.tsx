import { TYPE_NAMES } from '@lumasync/core/light.ts'
import type { Fixture } from '@lumasync/core/types.ts'
import { act } from '../../lib/connection.ts'
import { pad3 } from '../../lib/format.ts'

export function SelectedLight({ fixture: f, index }: { fixture: Fixture; index: number }) {
  const facts = [['Endereço', pad3(f.address)], ['Modo', `${f.channels.length} canais`], ['Saída', f.output ?? '?']]
  return (
    <div className="panel" style={{ background: '#ecffc4', color: '#111418', padding: 22, gap: 18 }}>
      <div className="row" style={{ alignItems: 'baseline', gap: 12 }}>
        <span style={{ fontSize: 56, fontWeight: 300, lineHeight: 1 }}>{String(index + 1).padStart(2, '0')}</span>
        <span style={{ fontSize: 22, fontWeight: 500 }}>{TYPE_NAMES[f.type]}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, fontSize: 13, color: '#4b5563' }}>
        {facts.map(([n, v]) => <span key={n}>{n}<b style={{ display: 'block', fontSize: 17, fontWeight: 500, color: '#111418' }}>{v}</b></span>)}
      </div>
      {f.provisional && <span className="small" style={{ color: '#4b5563' }}>Endereço e modo provisórios. Confira no visor da luz e salve em Editar.</span>}
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <button className="btn" style={{ flex: 1, background: '#111418', color: '#ecffc4' }} onClick={() => act('identify', { id: f.id }, 'A luz pisca por 4 segundos')}>Identificar</button>
        <a className="btn" style={{ flex: 1, borderColor: '#6b8f1f' }} href={`#/palco/${encodeURIComponent(f.id)}`}>Editar</a>
      </div>
    </div>
  )
}
