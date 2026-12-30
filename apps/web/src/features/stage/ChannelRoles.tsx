import { ROLES, type Role } from '@lumasync/core/types.ts'

const ROLE_NAMES: Record<Role, string> = {
  dimmer: 'Intensidade', red: 'Vermelho', green: 'Verde', blue: 'Azul', white: 'Branco', strobe: 'Strobo (fica em 0)',
  pan: 'Pan (fica no centro)', tilt: 'Tilt (fica no centro)', zero: 'Sempre 0', full: 'Sempre 255',
}

export function ChannelRoles({ channels, open, onChange }: { channels: Role[]; open: boolean; onChange: (channels: Role[]) => void }) {
  return (
    <details open={open}>
      <summary style={{ cursor: 'pointer', fontSize: 15 }}>O que cada canal faz</summary>
      <p className="small mute">Copie a ordem do manual da luz. Os modos de 7, 9 e 16 canais já vêm com uma ordem comum, que pode ser diferente da sua.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(230px,1fr))', gap: 8 }}>
        {channels.map((r, i) => (
          <label key={i} className="row small" style={{ flexWrap: 'nowrap' }}>
            <span className="mute" style={{ width: 24 }}>{i + 1}</span>
            <select className="in" style={{ height: 40 }} value={r} onChange={(e) => onChange(channels.map((x, k) => (k === i ? e.target.value as Role : x)))}>
              {ROLES.map((x) => <option key={x} value={x}>{ROLE_NAMES[x]}</option>)}
            </select>
          </label>
        ))}
      </div>
    </details>
  )
}
