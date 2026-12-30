import { BlackoutButton } from '../../components/BlackoutButton.tsx'
import { LookEditor } from '../../components/LookEditor.tsx'
import { Slider } from '../../components/Slider.tsx'
import { act } from '../../lib/connection.ts'
import { useStore } from '../../lib/state.ts'

export function LiveControls() {
  const l = useStore((s) => s.live!)
  return (
    <aside className="side live-side">
      <button className={`auto ${l.auto ? 'on' : ''}`} role="switch" aria-checked={l.auto} onClick={() => act('setAuto', { on: !l.auto })}>
        <span>Automático</span><span className={`switch ${l.auto ? 'on' : ''}`}><i /></span>
      </button>
      {l.testing && <span className="small" style={{ color: '#ffb347' }}>Alguém está testando uma luz no palco. A luz ao vivo volta quando o teste parar.</span>}
      {!l.auto && <span className="small mute">Manual. O automático volta quando você ligar de novo.</span>}
      <LookEditor look={l.look} onChange={(look) => act('setLook', { look })} />
      <div className="card">
        <span style={{ fontSize: 15, fontWeight: 500 }}>Intensidade</span>
        <Slider label="Intensidade" value={l.master} onSend={(value) => act('setMaster', { value })} />
      </div>
      <BlackoutButton />
    </aside>
  )
}
