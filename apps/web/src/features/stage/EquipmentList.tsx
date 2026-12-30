import { TYPE_NAMES } from '@lumasync/core/light.ts'
import type { Fixture } from '@lumasync/core/types.ts'
import { LightIcon } from '../../components/LightIcon.tsx'
import { LIGHT_TYPES } from './lights.ts'

export function EquipmentList({ fixtures, selected, onSelect }: { fixtures: Fixture[]; selected?: string; onSelect: (id: string) => void }) {
  return (
    <div className="card">
      <h2 style={{ fontSize: 17 }}>Equipamentos</h2>
      {LIGHT_TYPES.map((t) => {
        const ofType = fixtures.filter((x) => x.type === t)
        if (!ofType.length) return null
        const outputs = [...new Set(ofType.map((x) => x.output ?? '?'))].join(', ')
        return (
          <div key={t}>
            <div className="row" style={{ minHeight: 56, gap: 14, flexWrap: 'nowrap' }}>
              <LightIcon type={t} color="#c8ff1e" size={44} />
              <span style={{ fontSize: 15, fontWeight: 500 }}>
                {TYPE_NAMES[t]}<span className="small mute" style={{ display: 'block', fontWeight: 400 }}>{ofType.length} {ofType.length === 1 ? 'luz' : 'luzes'} · saída {outputs}{t === 'par' ? ' · também faz strobo' : ''}</span>
              </span>
            </div>
            <div className="row" role="group" aria-label={TYPE_NAMES[t]}>
              {ofType.map((x) => {
                const number = fixtures.indexOf(x) + 1
                return <button key={x.id} className={`light-number ${x.id === selected ? 'on' : ''}`} aria-label={`${TYPE_NAMES[t]} ${number}`} aria-pressed={x.id === selected} onClick={() => onSelect(x.id)}>{number}</button>
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
