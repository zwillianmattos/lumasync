import { TYPE_NAMES } from '@lumasync/core/light.ts'
import type { FixtureType } from '@lumasync/core/types.ts'
import { LightIcon } from '../../components/LightIcon.tsx'
import { LIGHT_TYPES } from './lights.ts'

export function TypePicker({ value, onPick }: { value: FixtureType; onPick: (t: FixtureType) => void }) {
  return (
    <div role="group" aria-label="Tipo" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 8 }}>
      {LIGHT_TYPES.map((t) => (
        <button type="button" key={t} aria-pressed={value === t} onClick={() => onPick(t)}
          style={{ minHeight: 92, borderRadius: 12, border: `2px solid ${value === t ? '#c8ff1e' : 'transparent'}`, background: 'var(--card)', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <LightIcon type={t} color="#c8ff1e" size={40} />{TYPE_NAMES[t]}
        </button>
      ))}
    </div>
  )
}
